import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, FolderTree } from 'lucide-react';
import { deleteDivision, fetchDivisions } from '../api/divisions';
import { fetchClasses } from '../api/classes';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { buttonClasses } from '../components/ui/buttonStyles';
import { Input, Select } from '../components/ui/Field';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { Spinner } from '../components/ui/Spinner';
import {
  tableScrollWrapperClass,
  tableClass,
  theadStickyClass,
  thClass,
  tbodyClass,
  trClass,
  tdClass,
  tdPrimaryClass,
} from '../components/ui/table';
import type { Division } from '../types';

export function DivisionsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('');
  const [pendingDelete, setPendingDelete] = useState<Division | null>(null);

  const { data: divisions, isLoading } = useQuery({
    queryKey: ['divisions'],
    queryFn: fetchDivisions,
  });
  const { data: classes } = useQuery({ queryKey: ['classes'], queryFn: fetchClasses });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteDivision(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['divisions'] });
      setPendingDelete(null);
    },
  });

  const filteredDivisions = divisions?.filter((division) => {
    const matchesSearch = division.name.toLowerCase().includes(search.toLowerCase());
    const matchesClass =
      !classFilter ||
      division.classes.some((c) => (typeof c === 'string' ? c : c._id) === classFilter);
    return matchesSearch && matchesClass;
  });

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col">
      <PageHeader
        title="Division"
        description="The product taxonomy (Shoes, Bath & Body, etc.). A division can belong to multiple Classes (e.g. Shoes under both Men and Women)."
        action={
          <Link to="/divisions/new" className={buttonClasses('primary')}>
            <Plus size={16} />
            New division
          </Link>
        }
      />

      <div className="mb-4 flex shrink-0 flex-wrap items-center gap-3">
        <div className="relative w-full max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            type="search"
            placeholder="Search divisions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={classFilter} onChange={(e) => setClassFilter(e.target.value)} className="w-auto">
          <option value="">All classes</option>
          {classes?.map((klass) => (
            <option key={klass._id} value={klass._id}>
              {klass.name}
            </option>
          ))}
        </Select>
      </div>

      {isLoading && <Spinner label="Loading divisions..." />}
      {!isLoading && filteredDivisions && filteredDivisions.length === 0 && (
        <EmptyState icon={FolderTree} title="No divisions found" description="Try a different search or filter." />
      )}

      {filteredDivisions && filteredDivisions.length > 0 && (
        <div className={`min-h-0 flex-1 ${tableScrollWrapperClass}`}>
          <table className={tableClass}>
            <thead className={theadStickyClass}>
              <tr>
                <th className={thClass}>Name</th>
                <th className={thClass}>Slug</th>
                <th className={thClass}>Classes</th>
                <th className={thClass}></th>
              </tr>
            </thead>
            <tbody className={tbodyClass}>
              {filteredDivisions.map((division) => (
                <tr key={division._id} className={trClass}>
                  <td className={tdPrimaryClass}>{division.name}</td>
                  <td className={tdClass}>{division.slug}</td>
                  <td className={tdClass}>
                    {division.classes.length
                      ? division.classes.map((c) => (typeof c === 'object' ? c.name : c)).join(', ')
                      : '—'}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      to={`/divisions/${division._id}/edit`}
                      className={`${buttonClasses('ghost', 'sm')} mr-1`}
                    >
                      Edit
                    </Link>
                    <Button
                      variant="ghost-danger"
                      size="sm"
                      onClick={() => setPendingDelete(division)}
                    >
                      Delete
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={!!pendingDelete}
        title={`Delete division "${pendingDelete?.name}"?`}
        description="This cannot be undone."
        isLoading={deleteMutation.isPending}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => pendingDelete && deleteMutation.mutate(pendingDelete._id)}
      />
    </div>
  );
}
