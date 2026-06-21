// Populates sample data through the real REST API (not direct DB writes).
// Safe to re-run: each create is wrapped so a "already exists" duplicate-key
// error just gets skipped rather than aborting the whole run.
//
// Usage: node scripts/seed.js
// Requires the backend to be running and an existing admin account.

const API_URL = process.env.API_URL || 'http://localhost:5000/api';
const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL || 'riju@bflgroup.ae';
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || 'Admin123!';

function placeholderImage(text, bg = 'e5e7eb', fg = '111827') {
  return `https://placehold.co/600x600/${bg}/${fg}?text=${encodeURIComponent(text)}`;
}

let token;

async function api(method, path, body) {
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => undefined);
  if (!res.ok) {
    const message = Array.isArray(data?.message) ? data.message.join(', ') : data?.message;
    throw new Error(message || `${method} ${path} failed (${res.status})`);
  }
  return data;
}

async function createIfMissing(label, fn) {
  try {
    const result = await fn();
    console.log(`  + created ${label}`);
    return result;
  } catch (err) {
    if (/duplicate|already exists|already registered|E11000/i.test(err.message)) {
      console.log(`  - skipped ${label} (already exists)`);
      return null;
    }
    console.error(`  ! failed ${label}: ${err.message}`);
    return null;
  }
}

async function login() {
  const res = await api('POST', '/auth/login', { email: ADMIN_EMAIL, password: ADMIN_PASSWORD });
  if (res.user.role !== 'admin') {
    throw new Error(`${ADMIN_EMAIL} is not an admin account`);
  }
  token = res.accessToken;
  console.log(`Logged in as ${res.user.name} (${res.user.email})`);
}

async function findExisting(path, predicate) {
  const list = await api('GET', path);
  return list.find(predicate);
}

async function seedSubClasses() {
  console.log('\nSub classes');
  // Department names map to existing Class documents (top-level nav, seeded
  // separately / created via the admin UI) — looked up by name, not created here.
  const departments = {
    Beauty: {
      'Bath & Body': ['Accessories', 'Moisturizers'],
      'Make Up': ['Lips', 'Eyes'],
    },
    Men: { Tops: [], Shoes: [] },
    Women: { Dresses: [], Shoes: [] },
    Sportswear: {},
  };

  const ids = {};
  const classes = await api('GET', '/classes');

  for (const [dept, groups] of Object.entries(departments)) {
    const deptClass = classes.find((c) => c.name === dept);
    if (!deptClass) {
      console.log(`  ! skipped ${dept} (no matching Class found — create it in admin first)`);
      continue;
    }

    const deptSlug = `sc-${dept.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    let deptSub = await findExisting('/subclasses', (c) => c.slug === deptSlug);
    if (!deptSub) {
      deptSub = await createIfMissing(dept, () =>
        api('POST', '/subclasses', { name: dept, slug: deptSlug, classes: [deptClass._id], order: 1 }),
      );
    }
    if (!deptSub) continue;
    ids[dept] = deptSub._id;

    for (const [group, subs] of Object.entries(groups)) {
      const groupSlug = `${deptSlug}-${group.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
      let groupSub = await findExisting('/subclasses', (c) => c.slug === groupSlug);
      if (!groupSub) {
        groupSub = await createIfMissing(`${dept} > ${group}`, () =>
          api('POST', '/subclasses', { name: group, slug: groupSlug, parent: deptSub._id, order: 1 }),
        );
      }
      if (!groupSub) continue;
      ids[`${dept}>${group}`] = groupSub._id;

      for (const sub of subs) {
        const subSlug = `${groupSlug}-${sub.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
        let subSub = await findExisting('/subclasses', (c) => c.slug === subSlug);
        if (!subSub) {
          subSub = await createIfMissing(`${dept} > ${group} > ${sub}`, () =>
            api('POST', '/subclasses', { name: sub, slug: subSlug, parent: groupSub._id, order: 1 }),
          );
        }
        if (subSub) ids[`${dept}>${group}>${sub}`] = subSub._id;
      }
    }
  }

  return ids;
}

async function seedBrands() {
  console.log('\nBrands');
  const brandNames = [
    ['New Balance', true],
    ['Puma', true],
    ['Nike', true],
    ['Adidas', false],
    ['Tommy Hilfiger', false],
    ['Michael Kors', false],
    ['Calvin Klein', false],
    ['Lacoste', false],
  ];

  const ids = {};
  for (const [name, isFeatured] of brandNames) {
    const slug = `brand-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    let brand = await findExisting('/brands', (b) => b.slug === slug);
    if (!brand) {
      brand = await createIfMissing(name, () =>
        api('POST', '/brands', {
          name,
          slug,
          logo: placeholderImage(name, '111827', 'ffffff'),
          isFeatured,
        }),
      );
    }
    if (brand) ids[name] = brand._id;
  }
  return ids;
}

async function seedProducts(subClassIds, brandIds) {
  console.log('\nProducts');

  const products = [
    {
      name: 'Running Shoe',
      price: 299,
      discountPrice: 199,
      subClass: subClassIds.Sportswear,
      brand: brandIds['New Balance'],
      stock: 60,
      variants: [
        { size: 'S', sku: 'NB-RUN-S', stock: 15 },
        { size: 'M', sku: 'NB-RUN-M', stock: 25 },
        { size: 'L', sku: 'NB-RUN-L', stock: 20 },
      ],
      specifications: [
        { label: 'Upper material', value: 'Mesh' },
        { label: 'Sole', value: 'Rubber' },
      ],
    },
    {
      name: 'Classic Polo Shirt',
      price: 199,
      subClass: subClassIds['Men>Tops'],
      brand: brandIds['Tommy Hilfiger'],
      stock: 80,
      variants: [
        { size: 'S', sku: 'TH-POLO-S', stock: 20 },
        { size: 'M', sku: 'TH-POLO-M', stock: 30 },
        { size: 'L', sku: 'TH-POLO-L', stock: 20 },
        { size: 'XL', sku: 'TH-POLO-XL', stock: 10 },
      ],
      specifications: [
        { label: 'Fabrics', value: '100% Cotton' },
        { label: 'Fit', value: 'Regular Fit' },
      ],
    },
    {
      name: 'Crew Neck T-Shirt',
      price: 89,
      discountPrice: 49,
      subClass: subClassIds['Men>Tops'],
      brand: brandIds.Puma,
      stock: 100,
      colorFamily: 'Navy Blue',
      specifications: [{ label: 'Sleeve Length', value: 'Short Sleeve' }],
    },
    {
      name: 'Summer Floral Dress',
      price: 159,
      subClass: subClassIds['Women>Dresses'],
      brand: brandIds['Calvin Klein'],
      stock: 45,
      variants: [
        { size: 'XS', sku: 'CK-DRESS-XS', stock: 10 },
        { size: 'S', sku: 'CK-DRESS-S', stock: 15 },
        { size: 'M', sku: 'CK-DRESS-M', stock: 20 },
      ],
    },
    {
      name: "Women's Sneakers",
      price: 349,
      discountPrice: 279,
      subClass: subClassIds['Women>Shoes'],
      brand: brandIds.Nike,
      stock: 50,
      variants: [
        { size: '37', sku: 'NK-SNK-37', stock: 10 },
        { size: '38', sku: 'NK-SNK-38', stock: 20 },
        { size: '39', sku: 'NK-SNK-39', stock: 20 },
      ],
    },
    {
      name: 'Moisturizing Body Cream',
      price: 79,
      subClass: subClassIds['Beauty>Bath & Body>Moisturizers'],
      stock: 120,
      specifications: [
        { label: 'Skin type', value: 'All skin types' },
        { label: 'Size', value: '250ml' },
      ],
    },
    {
      name: 'Hair Accessories Set',
      price: 39,
      subClass: subClassIds['Beauty>Bath & Body>Accessories'],
      stock: 90,
    },
    {
      name: 'Matte Lipstick',
      price: 59,
      discountPrice: 39,
      subClass: subClassIds['Beauty>Make Up>Lips'],
      stock: 150,
      colorFamily: 'Red',
    },
    {
      name: 'Eyeshadow Palette',
      price: 99,
      subClass: subClassIds['Beauty>Make Up>Eyes'],
      stock: 70,
    },
    {
      name: 'Leather Handbag',
      price: 599,
      subClass: subClassIds.Women,
      brand: brandIds['Michael Kors'],
      stock: 25,
      specifications: [{ label: 'Material', value: 'Genuine leather' }],
    },
    {
      name: "Men's Pique Polo",
      price: 249,
      subClass: subClassIds['Men>Tops'],
      brand: brandIds.Lacoste,
      stock: 65,
      variants: [
        { size: 'M', sku: 'LC-POLO-M', stock: 30 },
        { size: 'L', sku: 'LC-POLO-L', stock: 35 },
      ],
    },
    {
      name: 'Track Pants',
      price: 159,
      subClass: subClassIds.Sportswear,
      brand: brandIds.Adidas,
      stock: 75,
    },
  ];

  for (const [i, p] of products.entries()) {
    if (!p.subClass) {
      console.log(`  ! skipped ${p.name} (missing sub class, dependency failed earlier)`);
      continue;
    }
    const slug = `prod-${p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    const existingProduct = await api('GET', `/products?search=${encodeURIComponent(p.name)}`)
      .then((r) => r.items.find((item) => item.slug === slug))
      .catch(() => null);
    if (existingProduct) {
      console.log(`  - skipped ${p.name} (already exists)`);
      continue;
    }

    await createIfMissing(p.name, () =>
      api('POST', '/products', {
        name: p.name,
        slug,
        sku: `SKU-${1000 + i}`,
        price: p.price,
        discountPrice: p.discountPrice,
        subClass: p.subClass,
        brand: p.brand,
        colorFamily: p.colorFamily,
        stock: p.stock,
        variants: p.variants,
        specifications: p.specifications,
        images: [placeholderImage(p.name)],
      }),
    );
  }
}

async function seedCustomer() {
  console.log('\nSample customer account');
  const email = 'customer@brandsforless.test';
  const password = 'Customer123!';
  try {
    await api('POST', '/auth/register', { name: 'Sample Customer', email, password });
    console.log(`  + created ${email} / ${password}`);
  } catch (err) {
    if (/duplicate|already exists|already registered|E11000/i.test(err.message)) {
      console.log(`  - skipped ${email} (already exists)`);
    } else {
      console.error(`  ! failed to create sample customer: ${err.message}`);
    }
  }
}

async function main() {
  console.log(`Seeding ${API_URL} ...`);
  await login();
  const subClassIds = await seedSubClasses();
  const brandIds = await seedBrands();
  await seedProducts(subClassIds, brandIds);
  await seedCustomer();
  console.log('\nDone.');
}

main().catch((err) => {
  console.error('\nSeed failed:', err.message);
  process.exit(1);
});
