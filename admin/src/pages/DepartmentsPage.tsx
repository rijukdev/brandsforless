import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, Layers } from 'lucide-react';
import { deleteDepartment, fetchDepartments } from '../api/departments';
import { fetchDivisions } from '../api/divisions';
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
import type { Department } from '../types';

export function DepartmentsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('');
  const [divisionFilter, setDivisionFilter] = useState('');
  const [pendingDelete, setPendingDelete] = useState<Department | null>(null);

  const { data: departments, isLoading } = useQuery({
    queryKey: ['departments'],
    queryFn: fetchDepartments,
  });
  const { data: divisions } = useQuery({ queryKey: ['divisions'], queryFn: fetchDivisions });
  const { data: classes } = useQuery({ queryKey: ['classes'], queryFn: fetchClasses });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteDepartment(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departments'] });
      setPendingDelete(null);
    },
  });

  const divisionOptions = classFilter
    ? divisions?.filter((d) => d.classes.some((c) => (typeof c === 'string' ? c : c._id) === classFilter))
    : divisions;

  const filteredDepartments = departments?.filter((department) => {
    const matchesSearch = department.name.toLowerCase().includes(search.toLowerCase());
    const matchesClass =
      !classFilter ||
      department.divisions.some((d) => {
        if (typeof d === 'string') return false;
        return d.classes.some((c) => (typeof c === 'string' ? c : c._id) === classFilter);
      });
    const matchesDivision =
      !divisionFilter ||
      department.divisions.some((d) => (typeof d === 'string' ? d : d._id) === divisionFilter);
    return matchesSearch && matchesClass && matchesDivision;
  });

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col">
      <PageHeader
        title="Department"
        description="Groups multiple divisions together (e.g. for a curated menu section)."
        action={
          <Link to="/departments/new" className={buttonClasses('primary')}>
            <Plus size={16} />
            New department
          </Link>
        }
      />

      <div className="mb-4 flex shrink-0 flex-wrap items-center gap-3">
        <div className="relative w-full max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            type="search"
            placeholder="Search departments..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select
          value={classFilter}
          onChange={(e) => {
            setClassFilter(e.target.value);
            setDivisionFilter('');
          }}
          className="w-auto"
        >
          <option value="">All classes</option>
          {classes?.map((klass) => (
            <option key={klass._id} value={klass._id}>
              {klass.name}
            </option>
          ))}
        </Select>
        <Select value={divisionFilter} onChange={(e) => setDivisionFilter(e.target.value)} className="w-auto">
          <option value="">All divisions</option>
          {divisionOptions?.map((division) => (
            <option key={division._id} value={division._id}>
              {division.name}
            </option>
          ))}
        </Select>
      </div>

      {isLoading && <Spinner label="Loading departments..." />}
      {!isLoading && filteredDepartments && filteredDepartments.length === 0 && (
        <EmptyState icon={Layers} title="No departments found" description="Try a different search or filter." />
      )}

      {filteredDepartments && filteredDepartments.length > 0 && (
        <div className={`min-h-0 flex-1 ${tableScrollWrapperClass}`}>
          <table className={tableClass}>
            <thead className={theadStickyClass}>
              <tr>
                <th className={thClass}>Name</th>
                <th className={thClass}>Slug</th>
                <th className={thClass}>Divisions</th>
                <th className={thClass}></th>
              </tr>
            </thead>
            <tbody className={tbodyClass}>
              {filteredDepartments.map((department) => (
                <tr key={department._id} className={trClass}>
                  <td className={tdPrimaryClass}>{department.name}</td>
                  <td className={tdClass}>{department.slug}</td>
                  <td className={tdClass}>
                    {department.divisions.length
                      ? department.divisions.map((d) => (typeof d === 'object' ? d.name : d)).join(', ')
                      : '—'}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      to={`/departments/${department._id}/edit`}
                      className={`${buttonClasses('ghost', 'sm')} mr-1`}
                    >
                      Edit
                    </Link>
                    <Button
                      variant="ghost-danger"
                      size="sm"
                      onClick={() => setPendingDelete(department)}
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
        title={`Delete department "${pendingDelete?.name}"?`}
        description="This cannot be undone."
        isLoading={deleteMutation.isPending}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => pendingDelete && deleteMutation.mutate(pendingDelete._id)}
      />
    </div>
  );
}
