import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, X } from 'lucide-react';
import { fetchDivisions } from '../api/divisions';
import { fetchDepartments } from '../api/departments';
import { fetchClasses } from '../api/classes';
import { fetchBrands } from '../api/brands';
import {
  createProduct,
  fetchProduct,
  updateProduct,
  type ProductInput,
} from '../api/products';
import { getErrorMessage } from '../lib/errors';
import { slugify } from '../lib/slugify';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Checkbox, Input, Label, Select, Textarea } from '../components/ui/Field';
import { Combobox } from '../components/ui/Combobox';
import type { ProductSpecification, ProductVariant } from '../types';

const emptyForm: ProductInput = {
  name: '',
  slug: '',
  description: '',
  price: 0,
  discountPrice: undefined,
  sku: '',
  styleCode: '',
  colorFamily: '',
  dimension: '',
  division: '',
  department: '',
  brand: '',
  images: [],
  stock: 0,
  variants: [],
  isActive: true,
  specifications: [],
};

function SectionTitle({ children }: { children: string }) {
  return <h2 className="mb-4 text-sm font-semibold text-slate-900">{children}</h2>;
}

export function ProductFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEditing = !!id;
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [form, setForm] = useState<ProductInput>(emptyForm);
  const [imagesText, setImagesText] = useState('');
  const [error, setError] = useState('');
  const [classId, setClassId] = useState('');

  const { data: classes } = useQuery({ queryKey: ['classes'], queryFn: fetchClasses });
  const { data: divisions } = useQuery({ queryKey: ['divisions'], queryFn: fetchDivisions });
  const { data: departments } = useQuery({ queryKey: ['departments'], queryFn: fetchDepartments });
  const { data: brands } = useQuery({ queryKey: ['brands'], queryFn: fetchBrands });
  const { data: existingProduct } = useQuery({
    queryKey: ['product', id],
    queryFn: () => fetchProduct(id!),
    enabled: isEditing,
  });

  useEffect(() => {
    if (existingProduct) {
      const divisionId =
        !existingProduct.division || typeof existingProduct.division === 'string'
          ? (existingProduct.division as string | undefined) ?? ''
          : existingProduct.division._id;

      setForm({
        name: existingProduct.name,
        slug: existingProduct.slug,
        description: existingProduct.description ?? '',
        price: existingProduct.price,
        discountPrice: existingProduct.discountPrice,
        sku: existingProduct.sku,
        styleCode: existingProduct.styleCode ?? '',
        colorFamily: existingProduct.colorFamily ?? '',
        dimension: existingProduct.dimension ?? '',
        division: divisionId,
        department:
          !existingProduct.department || typeof existingProduct.department === 'string'
            ? (existingProduct.department as string | undefined) ?? ''
            : existingProduct.department._id,
        brand:
          !existingProduct.brand || typeof existingProduct.brand === 'string'
            ? (existingProduct.brand as string | undefined) ?? ''
            : existingProduct.brand._id,
        images: existingProduct.images,
        stock: existingProduct.stock,
        variants: existingProduct.variants,
        isActive: existingProduct.isActive,
        specifications: existingProduct.specifications,
      });
      setImagesText(existingProduct.images.join('\n'));

      if (typeof existingProduct.division === 'object' && existingProduct.division) {
        const firstClass = existingProduct.division.classes[0];
        setClassId(firstClass ? (typeof firstClass === 'string' ? firstClass : firstClass._id) : '');
      }
    }
  }, [existingProduct]);

  const divisionOptions = (classId
    ? divisions?.filter((d) => d.classes.some((c) => (typeof c === 'string' ? c : c._id) === classId))
    : divisions
  )?.map((d) => ({ value: d._id, label: d.name })) ?? [];

  const departmentOptions =
    departments
      ?.filter((dep) => dep.divisions.some((d) => (typeof d === 'string' ? d : d._id) === form.division))
      .map((dep) => ({ value: dep._id, label: dep.name })) ?? [];

  const saveMutation = useMutation({
    mutationFn: () => {
      const payload: ProductInput = {
        ...form,
        department: form.department || undefined,
        brand: form.brand || undefined,
        images: imagesText.split('\n').map((s) => s.trim()).filter(Boolean),
      };
      return isEditing ? updateProduct(id!, payload) : createProduct(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      navigate('/products');
    },
    onError: (err) => setError(getErrorMessage(err)),
  });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (!form.division) {
      setError('Division is required.');
      return;
    }
    saveMutation.mutate();
  }

  function updateSpec(index: number, field: keyof ProductSpecification, value: string) {
    setForm((f) => {
      const specifications = [...(f.specifications ?? [])];
      specifications[index] = { ...specifications[index], [field]: value };
      return { ...f, specifications };
    });
  }

  function addSpec() {
    setForm((f) => ({
      ...f,
      specifications: [...(f.specifications ?? []), { label: '', value: '' }],
    }));
  }

  function removeSpec(index: number) {
    setForm((f) => ({
      ...f,
      specifications: (f.specifications ?? []).filter((_, i) => i !== index),
    }));
  }

  function updateVariant(index: number, field: keyof ProductVariant, value: string) {
    setForm((f) => {
      const variants = [...(f.variants ?? [])];
      variants[index] = {
        ...variants[index],
        [field]: field === 'stock' ? Number(value) : value,
      };
      return { ...f, variants };
    });
  }

  function addVariant() {
    setForm((f) => ({
      ...f,
      variants: [...(f.variants ?? []), { size: '', sku: '', stock: 0 }],
    }));
  }

  function removeVariant(index: number) {
    setForm((f) => ({
      ...f,
      variants: (f.variants ?? []).filter((_, i) => i !== index),
    }));
  }

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col">
      <PageHeader title={isEditing ? 'Edit product' : 'New product'} />

      <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="max-w-3xl space-y-6 pb-1">
        <Card className="p-6">
          <SectionTitle>Basic info</SectionTitle>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Name</Label>
                <Input
                  required
                  value={form.name}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      name: e.target.value,
                      slug: isEditing ? f.slug : slugify(e.target.value),
                    }))
                  }
                />
              </div>
              <div>
                <Label>Slug</Label>
                <Input
                  required
                  value={form.slug}
                  onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                />
              </div>
            </div>
            <div>
              <Label>Description</Label>
              <Textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <SectionTitle>Pricing & inventory</SectionTitle>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label>Price</Label>
              <Input
                required
                type="number"
                min={0}
                value={form.price}
                onChange={(e) => setForm((f) => ({ ...f, price: Number(e.target.value) }))}
              />
            </div>
            <div>
              <Label>Discount price</Label>
              <Input
                type="number"
                min={0}
                value={form.discountPrice ?? ''}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    discountPrice: e.target.value ? Number(e.target.value) : undefined,
                  }))
                }
              />
            </div>
            <div>
              <Label>Stock</Label>
              <Input
                required
                type="number"
                min={0}
                value={form.stock}
                onChange={(e) => setForm((f) => ({ ...f, stock: Number(e.target.value) }))}
              />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <SectionTitle>Identifiers & taxonomy</SectionTitle>
          <div className="space-y-4">
            <div className="grid grid-cols-4 gap-4">
              <div>
                <Label>SKU</Label>
                <Input
                  required
                  value={form.sku}
                  onChange={(e) => setForm((f) => ({ ...f, sku: e.target.value }))}
                />
              </div>
              <div>
                <Label>Style code</Label>
                <Input
                  value={form.styleCode}
                  onChange={(e) => setForm((f) => ({ ...f, styleCode: e.target.value }))}
                />
              </div>
              <div>
                <Label>Color family</Label>
                <Input
                  value={form.colorFamily}
                  onChange={(e) => setForm((f) => ({ ...f, colorFamily: e.target.value }))}
                />
              </div>
              <div>
                <Label>Dimension</Label>
                <Input
                  placeholder="e.g. 30 x 20 x 10 cm"
                  value={form.dimension}
                  onChange={(e) => setForm((f) => ({ ...f, dimension: e.target.value }))}
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label>Class</Label>
                <Combobox
                  placeholder="All classes"
                  emptyLabel="All classes"
                  options={(classes ?? []).map((c) => ({ value: c._id, label: c.name }))}
                  value={classId}
                  onChange={(next) => {
                    setClassId(next);
                    setForm((f) => ({ ...f, division: '', department: '' }));
                  }}
                />
              </div>
              <div>
                <Label>Division</Label>
                <Combobox
                  placeholder={classId ? 'Select division' : 'Select class first'}
                  disabled={!classId}
                  options={divisionOptions}
                  value={form.division}
                  onChange={(next) => setForm((f) => ({ ...f, division: next, department: '' }))}
                />
              </div>
              <div>
                <Label>Department</Label>
                <Combobox
                  placeholder={form.division ? 'Select department' : 'Select division first'}
                  emptyLabel="No department"
                  disabled={!form.division}
                  options={departmentOptions}
                  value={form.department ?? ''}
                  onChange={(next) => setForm((f) => ({ ...f, department: next }))}
                />
              </div>
            </div>
            <div className="max-w-xs">
              <Label>Brand</Label>
              <Select
                value={form.brand}
                onChange={(e) => setForm((f) => ({ ...f, brand: e.target.value }))}
              >
                <option value="">No brand</option>
                {brands?.map((b) => (
                  <option key={b._id} value={b._id}>
                    {b.name}
                  </option>
                ))}
              </Select>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <SectionTitle>Media & visibility</SectionTitle>
          <div className="space-y-4">
            <div>
              <Label>Image URLs (one per line)</Label>
              <Textarea
                rows={3}
                value={imagesText}
                onChange={(e) => setImagesText(e.target.value)}
              />
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <Checkbox
                checked={form.isActive}
                onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
              />
              Active (visible on storefront)
            </label>
          </div>
        </Card>

        <Card className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <SectionTitle>Size variants (optional)</SectionTitle>
            <Button type="button" variant="ghost" size="sm" onClick={addVariant}>
              <Plus size={14} />
              Add size
            </Button>
          </div>
          <div className="space-y-2">
            {(form.variants ?? []).map((variant, i) => (
              <div key={i} className="flex gap-2">
                <Input
                  placeholder="Size (e.g. M)"
                  className="w-24"
                  value={variant.size}
                  onChange={(e) => updateVariant(i, 'size', e.target.value)}
                />
                <Input
                  placeholder="Variant SKU"
                  className="flex-1"
                  value={variant.sku}
                  onChange={(e) => updateVariant(i, 'sku', e.target.value)}
                />
                <Input
                  type="number"
                  min={0}
                  placeholder="Stock"
                  className="w-24"
                  value={variant.stock}
                  onChange={(e) => updateVariant(i, 'stock', e.target.value)}
                />
                <Button
                  type="button"
                  variant="ghost-danger"
                  size="sm"
                  onClick={() => removeVariant(i)}
                >
                  <X size={14} />
                </Button>
              </div>
            ))}
            {(form.variants ?? []).length === 0 && (
              <p className="text-sm text-slate-400">No size variants added.</p>
            )}
          </div>
        </Card>

        <Card className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <SectionTitle>Product details / specifications</SectionTitle>
            <Button type="button" variant="ghost" size="sm" onClick={addSpec}>
              <Plus size={14} />
              Add row
            </Button>
          </div>
          <div className="space-y-2">
            {(form.specifications ?? []).map((spec, i) => (
              <div key={i} className="flex gap-2">
                <Input
                  placeholder="Label (e.g. Fabrics)"
                  className="w-1/3"
                  value={spec.label}
                  onChange={(e) => updateSpec(i, 'label', e.target.value)}
                />
                <Input
                  placeholder="Value (e.g. 60% Cotton, 40% Polyester)"
                  className="flex-1"
                  value={spec.value}
                  onChange={(e) => updateSpec(i, 'value', e.target.value)}
                />
                <Button
                  type="button"
                  variant="ghost-danger"
                  size="sm"
                  onClick={() => removeSpec(i)}
                >
                  <X size={14} />
                </Button>
              </div>
            ))}
            {(form.specifications ?? []).length === 0 && (
              <p className="text-sm text-slate-400">No specifications added.</p>
            )}
          </div>
        </Card>
      </div>
      </div>

      <div className="max-w-3xl shrink-0 space-y-2 border-t border-slate-200 pt-4">
        {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        <div className="flex gap-2">
          <Button type="submit" disabled={saveMutation.isPending}>
            {saveMutation.isPending ? 'Saving...' : 'Save product'}
          </Button>
          <Button type="button" variant="secondary" onClick={() => navigate('/products')}>
            Cancel
          </Button>
        </div>
      </div>
      </form>
    </div>
  );
}
