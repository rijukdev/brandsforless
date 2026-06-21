import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Tags } from 'lucide-react';
import { deleteClass, fetchClasses } from '../api/classes';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { buttonClasses } from '../components/ui/buttonStyles';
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
import type { Class } from '../types';

export function ClassesPage() {
  const queryClient = useQueryClient();
  const [pendingDelete, setPendingDelete] = useState<Class | null>(null);

  const { data: classes, isLoading } = useQuery({
    queryKey: ['classes'],
    queryFn: fetchClasses,
  });

  const sorted = (classes ?? []).slice().sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteClass(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['classes'] });
      setPendingDelete(null);
    },
  });

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col">
      <PageHeader
        title="Class"
        description="The top-level departments shown in the main navigation menu (New Arrivals, Beauty, Men, etc.). Stored separately from the nested product Sub Classes. Order controls left-to-right position."
        action={
          <Link to="/classes/new" className={buttonClasses('primary')}>
            <Plus size={16} />
            New class
          </Link>
        }
      />

      {isLoading && <Spinner label="Loading classes..." />}
      {!isLoading && sorted.length === 0 && (
        <EmptyState icon={Tags} title="No classes yet" description="Create your first class to get started." />
      )}

      {sorted.length > 0 && (
        <div className={`min-h-0 flex-1 ${tableScrollWrapperClass}`}>
          <table className={tableClass}>
            <thead className={theadStickyClass}>
              <tr>
                <th className={thClass}>Order</th>
                <th className={thClass}>Name</th>
                <th className={thClass}>Slug</th>
                <th className={thClass}></th>
              </tr>
            </thead>
            <tbody className={tbodyClass}>
              {sorted.map((klass) => (
                <tr key={klass._id} className={trClass}>
                  <td className={tdClass}>{klass.order ?? 0}</td>
                  <td className={tdPrimaryClass}>{klass.name}</td>
                  <td className={tdClass}>{klass.slug}</td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      to={`/classes/${klass._id}/edit`}
                      className={`${buttonClasses('ghost', 'sm')} mr-1`}
                    >
                      Edit
                    </Link>
                    <Button variant="ghost-danger" size="sm" onClick={() => setPendingDelete(klass)}>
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
        title={`Delete class "${pendingDelete?.name}"?`}
        description="This cannot be undone."
        isLoading={deleteMutation.isPending}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => pendingDelete && deleteMutation.mutate(pendingDelete._id)}
      />
    </div>
  );
}
