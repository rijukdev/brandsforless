import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createCategory,
  deleteCategory,
  fetchCategories,
  updateCategory,
  type CategoryInput,
} from '../api/categories';
import { getErrorMessage } from '../lib/errors';
import { slugify } from '../lib/slugify';
import type { Category } from '../types';

const emptyForm: CategoryInput = { name: '', slug: '', description: '', parent: '' };

export function CategoriesPage() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState<CategoryInput>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const { data: categories, isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories,
  });

  function invalidate() {
    queryClient.invalidateQueries({ queryKey: ['categories'] });
  }

  const saveMutation = useMutation({
    mutationFn: () => {
      const payload = { ...form, parent: form.parent || undefined };
      return editingId ? updateCategory(editingId, payload) : createCategory(payload);
    },
    onSuccess: () => {
      invalidate();
      setForm(emptyForm);
      setEditingId(null);
    },
    onError: (err) => setError(getErrorMessage(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteCategory(id),
    onSuccess: invalidate,
    onError: (err) => setError(getErrorMessage(err)),
  });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    saveMutation.mutate();
  }

  function startEdit(category: Category) {
    setEditingId(category._id);
    setForm({
      name: category.name,
      slug: category.slug,
      description: category.description ?? '',
      parent: typeof category.parent === 'string' ? category.parent : category.parent?._id ?? '',
      isActive: category.isActive,
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
  }

  return (
    <div>
      <h1 className="mb-6 text-xl font-semibold text-gray-900">Categories</h1>

      <form
        onSubmit={handleSubmit}
        className="mb-8 max-w-xl space-y-3 rounded-lg border border-gray-200 bg-white p-5"
      >
        <h2 className="text-sm font-semibold text-gray-900">
          {editingId ? 'Edit category' : 'New category'}
        </h2>
        <input
          required
          placeholder="Name"
          value={form.name}
          onChange={(e) =>
            setForm((f) => ({
              ...f,
              name: e.target.value,
              slug: editingId ? f.slug : slugify(e.target.value),
            }))
          }
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
        />
        <input
          required
          placeholder="Slug"
          value={form.slug}
          onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
        />
        <input
          placeholder="Description (optional)"
          value={form.description}
          onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
        />
        <select
          value={form.parent}
          onChange={(e) => setForm((f) => ({ ...f, parent: e.target.value }))}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="">No parent (top-level)</option>
          {categories
            ?.filter((c) => c._id !== editingId)
            .map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
        </select>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={saveMutation.isPending}
            className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700 disabled:opacity-50"
          >
            {editingId ? 'Save changes' : 'Create category'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={cancelEdit}
              className="rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-700"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {isLoading && <p className="text-gray-500">Loading categories...</p>}

      <table className="w-full max-w-3xl border-collapse overflow-hidden rounded-lg border border-gray-200 bg-white text-sm">
        <thead className="bg-gray-50 text-left text-gray-500">
          <tr>
            <th className="px-4 py-2">Name</th>
            <th className="px-4 py-2">Slug</th>
            <th className="px-4 py-2">Parent</th>
            <th className="px-4 py-2"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {categories?.map((category) => (
            <tr key={category._id}>
              <td className="px-4 py-2 text-gray-900">{category.name}</td>
              <td className="px-4 py-2 text-gray-500">{category.slug}</td>
              <td className="px-4 py-2 text-gray-500">
                {typeof category.parent === 'object' && category.parent
                  ? category.parent.name
                  : '—'}
              </td>
              <td className="px-4 py-2 text-right">
                <button
                  onClick={() => startEdit(category)}
                  className="mr-3 text-gray-600 underline hover:text-gray-900"
                >
                  Edit
                </button>
                <button
                  onClick={() => {
                    if (confirm(`Delete category "${category.name}"?`)) {
                      deleteMutation.mutate(category._id);
                    }
                  }}
                  className="text-red-600 underline hover:text-red-800"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
