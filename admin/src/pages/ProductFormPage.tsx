import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchCategories } from '../api/categories';
import {
  createProduct,
  fetchProduct,
  updateProduct,
  type ProductInput,
} from '../api/products';
import { getErrorMessage } from '../lib/errors';
import { slugify } from '../lib/slugify';
import type { ProductSpecification } from '../types';

const emptyForm: ProductInput = {
  name: '',
  slug: '',
  description: '',
  price: 0,
  discountPrice: undefined,
  sku: '',
  styleCode: '',
  colorFamily: '',
  category: '',
  brand: '',
  images: [],
  stock: 0,
  isActive: true,
  specifications: [],
};

export function ProductFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEditing = !!id;
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [form, setForm] = useState<ProductInput>(emptyForm);
  const [imagesText, setImagesText] = useState('');
  const [error, setError] = useState('');

  const { data: categories } = useQuery({ queryKey: ['categories'], queryFn: fetchCategories });
  const { data: existingProduct } = useQuery({
    queryKey: ['product', id],
    queryFn: () => fetchProduct(id!),
    enabled: isEditing,
  });

  useEffect(() => {
    if (existingProduct) {
      setForm({
        name: existingProduct.name,
        slug: existingProduct.slug,
        description: existingProduct.description ?? '',
        price: existingProduct.price,
        discountPrice: existingProduct.discountPrice,
        sku: existingProduct.sku,
        styleCode: existingProduct.styleCode ?? '',
        colorFamily: existingProduct.colorFamily ?? '',
        category:
          typeof existingProduct.category === 'string'
            ? existingProduct.category
            : existingProduct.category._id,
        brand: existingProduct.brand ?? '',
        images: existingProduct.images,
        stock: existingProduct.stock,
        isActive: existingProduct.isActive,
        specifications: existingProduct.specifications,
      });
      setImagesText(existingProduct.images.join('\n'));
    }
  }, [existingProduct]);

  const saveMutation = useMutation({
    mutationFn: () => {
      const payload: ProductInput = {
        ...form,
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

  return (
    <div>
      <h1 className="mb-6 text-xl font-semibold text-gray-900">
        {isEditing ? 'Edit product' : 'New product'}
      </h1>

      <form onSubmit={handleSubmit} className="max-w-2xl space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Name</label>
            <input
              required
              value={form.name}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  name: e.target.value,
                  slug: isEditing ? f.slug : slugify(e.target.value),
                }))
              }
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Slug</label>
            <input
              required
              value={form.slug}
              onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Description</label>
          <textarea
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            rows={3}
          />
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Price</label>
            <input
              required
              type="number"
              min={0}
              value={form.price}
              onChange={(e) => setForm((f) => ({ ...f, price: Number(e.target.value) }))}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Discount price
            </label>
            <input
              type="number"
              min={0}
              value={form.discountPrice ?? ''}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  discountPrice: e.target.value ? Number(e.target.value) : undefined,
                }))
              }
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Stock</label>
            <input
              required
              type="number"
              min={0}
              value={form.stock}
              onChange={(e) => setForm((f) => ({ ...f, stock: Number(e.target.value) }))}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">SKU</label>
            <input
              required
              value={form.sku}
              onChange={(e) => setForm((f) => ({ ...f, sku: e.target.value }))}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Style code</label>
            <input
              value={form.styleCode}
              onChange={(e) => setForm((f) => ({ ...f, styleCode: e.target.value }))}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Color family
            </label>
            <input
              value={form.colorFamily}
              onChange={(e) => setForm((f) => ({ ...f, colorFamily: e.target.value }))}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Category</label>
            <select
              required
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            >
              <option value="">Select category</option>
              {categories?.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Brand</label>
            <input
              value={form.brand}
              onChange={(e) => setForm((f) => ({ ...f, brand: e.target.value }))}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Image URLs (one per line)
          </label>
          <textarea
            value={imagesText}
            onChange={(e) => setImagesText(e.target.value)}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            rows={3}
          />
        </div>

        <label className="flex items-center gap-2 text-sm text-gray-700">
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
          />
          Active (visible on storefront)
        </label>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <label className="text-sm font-medium text-gray-700">
              Product details / specifications
            </label>
            <button
              type="button"
              onClick={addSpec}
              className="text-sm text-gray-600 underline hover:text-gray-900"
            >
              + Add row
            </button>
          </div>
          <div className="space-y-2">
            {(form.specifications ?? []).map((spec, i) => (
              <div key={i} className="flex gap-2">
                <input
                  placeholder="Label (e.g. Fabrics)"
                  value={spec.label}
                  onChange={(e) => updateSpec(i, 'label', e.target.value)}
                  className="w-1/3 rounded-md border border-gray-300 px-3 py-2 text-sm"
                />
                <input
                  placeholder="Value (e.g. 60% Cotton, 40% Polyester)"
                  value={spec.value}
                  onChange={(e) => updateSpec(i, 'value', e.target.value)}
                  className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={() => removeSpec(i)}
                  className="text-sm text-red-600 underline hover:text-red-800"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={saveMutation.isPending}
            className="rounded-md bg-gray-900 px-5 py-2 text-sm font-medium text-white hover:bg-gray-700 disabled:opacity-50"
          >
            {saveMutation.isPending ? 'Saving...' : 'Save product'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/products')}
            className="rounded-md border border-gray-300 px-5 py-2 text-sm text-gray-700"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
