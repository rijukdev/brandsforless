import { useQuery } from '@tanstack/react-query';
import { fetchUsers } from '../api/users';

export function UsersPage() {
  const { data: users, isLoading } = useQuery({ queryKey: ['users'], queryFn: fetchUsers });

  return (
    <div>
      <h1 className="mb-6 text-xl font-semibold text-gray-900">Users</h1>

      {isLoading && <p className="text-gray-500">Loading users...</p>}

      <table className="w-full max-w-3xl border-collapse overflow-hidden rounded-lg border border-gray-200 bg-white text-sm">
        <thead className="bg-gray-50 text-left text-gray-500">
          <tr>
            <th className="px-4 py-2">Name</th>
            <th className="px-4 py-2">Email</th>
            <th className="px-4 py-2">Role</th>
            <th className="px-4 py-2">Joined</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {users?.map((user) => (
            <tr key={user._id}>
              <td className="px-4 py-2 text-gray-900">{user.name}</td>
              <td className="px-4 py-2 text-gray-500">{user.email}</td>
              <td className="px-4 py-2 capitalize text-gray-500">{user.role}</td>
              <td className="px-4 py-2 text-gray-500">
                {new Date(user.createdAt).toLocaleDateString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
