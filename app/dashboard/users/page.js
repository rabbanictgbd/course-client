'use client';
import { useState } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { ErrorMessage, Loading } from '@/components/States';
import { api } from '@/lib/api';
import { useFetch } from '@/lib/useFetch';

export default function Users() {
  const { user: me } = useAuth();
  const { data, error, reload } = useFetch('/users');
  const [actionError, setActionError] = useState('');

  async function update(id, body) {
    setActionError('');
    try {
      await api(`/users/${id}`, { method: 'PATCH', body });
      reload();
    } catch (err) {
      setActionError(err.message);
    }
  }

  if (error) return <ErrorMessage message={error} onRetry={reload} />;
  if (!data) return <Loading />;

  return (
    <>
      <h1>Users</h1>
      <ErrorMessage message={actionError} />
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Access</th>
            </tr>
          </thead>
          <tbody>
            {data.users.map((u) => (
              <tr key={u._id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>
                  <select
                    value={u.role}
                    disabled={u._id === me.id}
                    onChange={(e) => update(u._id, { role: e.target.value })}
                    aria-label={`Role of ${u.name}`}
                  >
                    <option value="student">student</option>
                    <option value="instructor">instructor</option>
                    <option value="admin">admin</option>
                  </select>
                </td>
                <td>
                  <button
                    className={u.isBlocked ? 'secondary' : 'danger'}
                    disabled={u._id === me.id}
                    onClick={() => update(u._id, { isBlocked: !u.isBlocked })}
                  >
                    {u.isBlocked ? 'Unblock' : 'Block'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
