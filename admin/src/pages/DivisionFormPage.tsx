import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createDivision,
  fetchDivision,
  updateDivision,
  type DivisionInput,
} from '../api/divisions';
import { fetchClasses } from '../api/classes';
import { getErrorMessage } from '../lib/errors';
import { slugify } from '../lib/slugify';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input, Label, Textarea } from '../components/ui/Field';
import { MultiSelect } from '../components/ui/MultiSelect';

const emptyForm: DivisionInput = { name: '', slug: '', description: '', classes: [] };

export function DivisionFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEditing = !!id;
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [form, setForm] = useState<DivisionInput>(emptyForm);
  const [error, setError] = useState('');

  const { data: classes } = useQuery({ queryKey: ['classes'], queryFn: fetchClasses });
  const { data: existingDivision } = useQuery({
    queryKey: ['division', id],
    queryFn: () => fetchDivision(id!),
    enabled: isEditing,
  });

  useEffect(() => {
    if (existingDivision) {
      setForm({
        name: existingDivision.name,
        slug: existingDivision.slug,
        description: existingDivision.description ?? '',
        classes: existingDivision.classes.map((c) => (typeof c === 'string' ? c : c._id)),
        isActive: existingDivision.isActive,
      });
    }
  }, [existingDivision]);

  const saveMutation = useMutation({
    mutationFn: () => (isEditing ? updateDivision(id!, form) : createDivision(form)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['divisions'] });
      navigate('/divisions');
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
      <PageHeader title={isEditing ? 'Edit division' : 'New division'} />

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
              <Label>Description (optional)</Label>
              <Textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              />
            </div>

            <div>
              <Label>Classes (select one or more)</Label>
              <MultiSelect
                placeholder="Select classes..."
                options={(classes ?? []).map((klass) => ({ value: klass._id, label: klass.name }))}
                value={form.classes ?? []}
                onChange={(next) => setForm((f) => ({ ...f, classes: next }))}
              />
            </div>

            {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

            <div className="flex gap-2 pt-2">
              <Button type="submit" disabled={saveMutation.isPending}>
                {saveMutation.isPending ? 'Saving...' : 'Save division'}
              </Button>
              <Button type="button" variant="secondary" onClick={() => navigate('/divisions')}>
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
