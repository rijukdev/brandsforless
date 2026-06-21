import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createSubClass,
  fetchSubClass,
  fetchSubClasses,
  updateSubClass,
  type SubClassInput,
} from '../api/subClasses';
import { fetchClasses } from '../api/classes';
import { getErrorMessage } from '../lib/errors';
import { slugify } from '../lib/slugify';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Checkbox, Input, Label, Select, Textarea } from '../components/ui/Field';

const emptyForm: SubClassInput = { name: '', slug: '', description: '', classes: [], parent: '' };

export function SubClassFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEditing = !!id;
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [form, setForm] = useState<SubClassInput>(emptyForm);
  const [error, setError] = useState('');

  const { data: classes } = useQuery({ queryKey: ['classes'], queryFn: fetchClasses });
  const { data: subClasses } = useQuery({ queryKey: ['subclasses'], queryFn: fetchSubClasses });
  const { data: existingSubClass } = useQuery({
    queryKey: ['subclass', id],
    queryFn: () => fetchSubClass(id!),
    enabled: isEditing,
  });

  useEffect(() => {
    if (existingSubClass) {
      setForm({
        name: existingSubClass.name,
        slug: existingSubClass.slug,
        description: existingSubClass.description ?? '',
        classes: existingSubClass.classes.map((c) => (typeof c === 'string' ? c : c._id)),
        parent:
          typeof existingSubClass.parent === 'string'
            ? existingSubClass.parent
            : existingSubClass.parent?._id ?? '',
        isActive: existingSubClass.isActive,
      });
    }
  }, [existingSubClass]);

  const saveMutation = useMutation({
    mutationFn: () => {
      const payload = { ...form, parent: form.parent || undefined };
      return isEditing ? updateSubClass(id!, payload) : createSubClass(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subclasses'] });
      navigate('/subclasses');
    },
    onError: (err) => setError(getErrorMessage(err)),
  });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    saveMutation.mutate();
  }

  function toggleClass(classId: string) {
    setForm((f) => {
      const current = f.classes ?? [];
      const next = current.includes(classId)
        ? current.filter((c) => c !== classId)
        : [...current, classId];
      return { ...f, classes: next };
    });
  }

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col">
      <PageHeader title={isEditing ? 'Edit sub class' : 'New sub class'} />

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
              <div className="flex flex-wrap gap-3 rounded-lg border border-slate-300 p-3">
                {classes?.length ? (
                  classes.map((klass) => (
                    <label key={klass._id} className="flex items-center gap-1.5 text-sm text-slate-700">
                      <Checkbox
                        checked={(form.classes ?? []).includes(klass._id)}
                        onChange={() => toggleClass(klass._id)}
                      />
                      {klass.name}
                    </label>
                  ))
                ) : (
                  <span className="text-sm text-slate-400">No classes yet</span>
                )}
              </div>
            </div>

            <div>
              <Label>Parent sub class (optional, for nesting e.g. Casual Shoes under Shoes)</Label>
              <Select
                value={form.parent}
                onChange={(e) => setForm((f) => ({ ...f, parent: e.target.value }))}
              >
                <option value="">No parent (top-level sub class)</option>
                {subClasses
                  ?.filter((sc) => sc._id !== id)
                  .map((sc) => (
                    <option key={sc._id} value={sc._id}>
                      {sc.name}
                    </option>
                  ))}
              </Select>
            </div>

            {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

            <div className="flex gap-2 pt-2">
              <Button type="submit" disabled={saveMutation.isPending}>
                {saveMutation.isPending ? 'Saving...' : 'Save sub class'}
              </Button>
              <Button type="button" variant="secondary" onClick={() => navigate('/subclasses')}>
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
