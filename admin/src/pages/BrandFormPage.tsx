import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createBrand, fetchBrand, updateBrand, type BrandInput } from '../api/brands';
import { getErrorMessage } from '../lib/errors';
import { slugify } from '../lib/slugify';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Checkbox, Input, Label } from '../components/ui/Field';

const emptyForm: BrandInput = { name: '', slug: '', logo: '', description: '', isFeatured: false };

export function BrandFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEditing = !!id;
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [form, setForm] = useState<BrandInput>(emptyForm);
  const [error, setError] = useState('');

  const { data: existingBrand } = useQuery({
    queryKey: ['brand', id],
    queryFn: () => fetchBrand(id!),
    enabled: isEditing,
  });

  useEffect(() => {
    if (existingBrand) {
      setForm({
        name: existingBrand.name,
        slug: existingBrand.slug,
        logo: existingBrand.logo ?? '',
        description: existingBrand.description ?? '',
        isFeatured: existingBrand.isFeatured,
        isActive: existingBrand.isActive,
      });
    }
  }, [existingBrand]);

  const saveMutation = useMutation({
    mutationFn: () => (isEditing ? updateBrand(id!, form) : createBrand(form)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['brands'] });
      navigate('/brands');
    },
    onError: (err) => setError(getErrorMessage(err)),
  });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    saveMutation.mutate();
  }

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col">
      <PageHeader title={isEditing ? 'Edit brand' : 'New brand'} />

      <div className="min-h-0 flex-1 overflow-y-auto">
        <Card className="max-w-xl p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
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
            <div>
              <Label>Logo URL (optional)</Label>
              <Input
                value={form.logo}
                onChange={(e) => setForm((f) => ({ ...f, logo: e.target.value }))}
              />
            </div>
            <div>
              <Label>Description (optional)</Label>
              <Input
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              />
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <Checkbox
                checked={form.isFeatured ?? false}
                onChange={(e) => setForm((f) => ({ ...f, isFeatured: e.target.checked }))}
              />
              Featured (shown in the homepage brand strip)
            </label>

            {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

            <div className="flex gap-2 pt-2">
              <Button type="submit" disabled={saveMutation.isPending}>
                {saveMutation.isPending ? 'Saving...' : isEditing ? 'Save changes' : 'Create brand'}
              </Button>
              <Button type="button" variant="secondary" onClick={() => navigate('/brands')}>
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
