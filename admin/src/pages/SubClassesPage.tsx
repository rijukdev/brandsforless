import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, FolderTree } from 'lucide-react';
import { deleteSubClass, fetchSubClasses } from '../api/subClasses';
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
import type { SubClass } from '../types';

export function SubClassesPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('');
  const [pendingDelete, setPendingDelete] = useState<SubClass | null>(null);

  const { data: subClasses, isLoading } = useQuery({
    queryKey: ['subclasses'],
    queryFn: fetchSubClasses,
  });
  const { data: classes } = useQuery({ queryKey: ['classes'], queryFn: fetchClasses });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteSubClass(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subclasses'] });
      setPendingDelete(null);
    },
  });

  // Leaves don't carry their own `classes` — only their top-level ancestor
  // does — so filtering by Class needs to walk each sub class's parent
  // chain and union in everything it inherits, not just its own field.
  const inheritedClassIds = useMemo(() => {
    const byId = new Map((subClasses ?? []).map((sc) => [sc._id, sc]));
    const cache = new Map<string, Set<string>>();

    function resolve(subClass: SubClass): Set<string> {
      const cached = cache.get(subClass._id);
      if (cached) return cached;
      const ids = new Set(
        subClass.classes.map((c) => (typeof c === 'string' ? c : c._id)),
      );
      const parentId =
        typeof subClass.parent === 'string' ? subClass.parent : subClass.parent?._id;
      const parent = parentId ? byId.get(parentId) : undefined;
      if (parent) {
        for (const id of resolve(parent)) ids.add(id);
      }
      cache.set(subClass._id, ids);
      return ids;
    }

    for (const sc of subClasses ?? []) resolve(sc);
    return cache;
  }, [subClasses]);

  const filteredSubClasses = subClasses?.filter((subClass) => {
    const matchesSearch = subClass.name.toLowerCase().includes(search.toLowerCase());
    const matchesClass =
      !classFilter || (inheritedClassIds.get(subClass._id)?.has(classFilter) ?? false);
    return matchesSearch && matchesClass;
  });

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col">
      <PageHeader
        title="Sub Class"
        description="The nested product taxonomy (Shoes, Casual Shoes, Bath & Body, etc.). A sub class can belong to multiple Classes (e.g. Shoes under both Men and Women), and can optionally nest under another sub class for deeper levels (e.g. Casual Shoes under Shoes)."
        action={
          <Link to="/subclasses/new" className={buttonClasses('primary')}>
            <Plus size={16} />
            New sub class
          </Link>
        }
      />

      <div className="mb-4 flex shrink-0 flex-wrap items-center gap-3">
        <div className="relative w-full max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            type="search"
            placeholder="Search sub classes..."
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

      {isLoading && <Spinner label="Loading sub classes..." />}
      {!isLoading && filteredSubClasses && filteredSubClasses.length === 0 && (
        <EmptyState icon={FolderTree} title="No sub classes found" description="Try a different search or filter." />
      )}

      {filteredSubClasses && filteredSubClasses.length > 0 && (
        <div className={`min-h-0 flex-1 ${tableScrollWrapperClass}`}>
          <table className={tableClass}>
            <thead className={theadStickyClass}>
              <tr>
                <th className={thClass}>Name</th>
                <th className={thClass}>Slug</th>
                <th className={thClass}>Classes</th>
                <th className={thClass}>Parent sub class</th>
                <th className={thClass}></th>
              </tr>
            </thead>
            <tbody className={tbodyClass}>
              {filteredSubClasses.map((subClass) => (
                <tr key={subClass._id} className={trClass}>
                  <td className={tdPrimaryClass}>{subClass.name}</td>
                  <td className={tdClass}>{subClass.slug}</td>
                  <td className={tdClass}>
                    {subClass.classes.length
                      ? subClass.classes.map((c) => (typeof c === 'object' ? c.name : c)).join(', ')
                      : '—'}
                  </td>
                  <td className={tdClass}>
                    {typeof subClass.parent === 'object' && subClass.parent
                      ? subClass.parent.name
                      : '—'}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      to={`/subclasses/${subClass._id}/edit`}
                      className={`${buttonClasses('ghost', 'sm')} mr-1`}
                    >
                      Edit
                    </Link>
                    <Button
                      variant="ghost-danger"
                      size="sm"
                      onClick={() => setPendingDelete(subClass)}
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
        title={`Delete sub class "${pendingDelete?.name}"?`}
        description="This cannot be undone."
        isLoading={deleteMutation.isPending}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => pendingDelete && deleteMutation.mutate(pendingDelete._id)}
      />
    </div>
  );
}
