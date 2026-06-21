import { useQuery } from '@tanstack/react-query';
import { Users as UsersIcon } from 'lucide-react';
import { fetchUsers } from '../api/users';
import { PageHeader } from '../components/ui/PageHeader';
import { Badge } from '../components/ui/Badge';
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

export function UsersPage() {
  const { data: users, isLoading } = useQuery({ queryKey: ['users'], queryFn: fetchUsers });

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col">
      <PageHeader title="Users" />

      {isLoading && <Spinner label="Loading users..." />}
      {!isLoading && users?.length === 0 && <EmptyState icon={UsersIcon} title="No users yet" />}

      {users && users.length > 0 && (
        <div className={`min-h-0 flex-1 ${tableScrollWrapperClass}`}>
          <table className={tableClass}>
            <thead className={theadStickyClass}>
              <tr>
                <th className={thClass}>Name</th>
                <th className={thClass}>Email</th>
                <th className={thClass}>Role</th>
                <th className={thClass}>Joined</th>
              </tr>
            </thead>
            <tbody className={tbodyClass}>
              {users.map((user) => (
                <tr key={user._id} className={trClass}>
                  <td className={tdPrimaryClass}>{user.name}</td>
                  <td className={tdClass}>{user.email}</td>
                  <td className={tdClass}>
                    <Badge variant={user.role === 'admin' ? 'brand' : 'neutral'}>{user.role}</Badge>
                  </td>
                  <td className={tdClass}>{new Date(user.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
