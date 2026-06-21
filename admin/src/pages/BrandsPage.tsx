import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Award } from 'lucide-react';
import { deleteBrand, fetchBrands } from '../api/brands';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { buttonClasses } from '../components/ui/buttonStyles';
import { Badge } from '../components/ui/Badge';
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
import type { Brand } from '../types';

export function BrandsPage() {
  const queryClient = useQueryClient();
  const [pendingDelete, setPendingDelete] = useState<Brand | null>(null);

  const { data: brands, isLoading } = useQuery({
    queryKey: ['brands'],
    queryFn: fetchBrands,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteBrand(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['brands'] });
      setPendingDelete(null);
    },
  });

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col">
      <PageHeader
        title="Brands"
        action={
          <Link to="/brands/new" className={buttonClasses('primary')}>
            <Plus size={16} />
            New brand
          </Link>
        }
      />

      {isLoading && <Spinner label="Loading brands..." />}
      {!isLoading && brands?.length === 0 && (
        <EmptyState icon={Award} title="No brands yet" description="Create your first brand to get started." />
      )}

      {brands && brands.length > 0 && (
        <div className={`min-h-0 flex-1 ${tableScrollWrapperClass}`}>
          <table className={tableClass}>
            <thead className={theadStickyClass}>
              <tr>
                <th className={thClass}>Name</th>
                <th className={thClass}>Slug</th>
                <th className={thClass}>Featured</th>
                <th className={thClass}></th>
              </tr>
            </thead>
            <tbody className={tbodyClass}>
              {brands.map((brand) => (
                <tr key={brand._id} className={trClass}>
                  <td className={tdPrimaryClass}>{brand.name}</td>
                  <td className={tdClass}>{brand.slug}</td>
                  <td className={tdClass}>
                    {brand.isFeatured ? <Badge variant="brand">Featured</Badge> : '—'}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      to={`/brands/${brand._id}/edit`}
                      className={`${buttonClasses('ghost', 'sm')} mr-1`}
                    >
                      Edit
                    </Link>
                    <Button variant="ghost-danger" size="sm" onClick={() => setPendingDelete(brand)}>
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
        title={`Delete brand "${pendingDelete?.name}"?`}
        description="This cannot be undone."
        isLoading={deleteMutation.isPending}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => pendingDelete && deleteMutation.mutate(pendingDelete._id)}
      />
    </div>
  );
}
