import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createDepartment,
  fetchDepartment,
  updateDepartment,
  type DepartmentInput,
} from '../api/departments';
import { fetchDivisions } from '../api/divisions';
import { getErrorMessage } from '../lib/errors';
import { slugify } from '../lib/slugify';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input, Label } from '../components/ui/Field';
import { MultiSelect } from '../components/ui/MultiSelect';

const emptyForm: DepartmentInput = { name: '', slug: '', divisions: [] };

export function DepartmentFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEditing = !!id;
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [form, setForm] = useState<DepartmentInput>(emptyForm);
  const [error, setError] = useState('');

  const { data: divisions } = useQuery({ queryKey: ['divisions'], queryFn: fetchDivisions });
  const { data: existingDepartment } = useQuery({
    queryKey: ['department', id],
    queryFn: () => fetchDepartment(id!),
    enabled: isEditing,
  });

  useEffect(() => {
    if (existingDepartment) {
      setForm({
        name: existingDepartment.name,
        slug: existingDepartment.slug,
        divisions: existingDepartment.divisions.map((d) => (typeof d === 'string' ? d : d._id)),
        isActive: existingDepartment.isActive,
      });
    }
  }, [existingDepartment]);

  const saveMutation = useMutation({
    mutationFn: () => (isEditing ? updateDepartment(id!, form) : createDepartment(form)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departments'] });
      navigate('/departments');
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
      <PageHeader title={isEditing ? 'Edit department' : 'New department'} />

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
              <Label>Divisions (select one or more)</Label>
              <MultiSelect
                placeholder="Select divisions..."
                options={(divisions ?? []).map((d) => ({ value: d._id, label: d.name }))}
                value={form.divisions ?? []}
                onChange={(next) => setForm((f) => ({ ...f, divisions: next }))}
              />
            </div>

            {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

            <div className="flex gap-2 pt-2">
              <Button type="submit" disabled={saveMutation.isPending}>
                {saveMutation.isPending ? 'Saving...' : 'Save department'}
              </Button>
              <Button type="button" variant="secondary" onClick={() => navigate('/departments')}>
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
