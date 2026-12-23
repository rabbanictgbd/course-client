'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { Empty, ErrorMessage, Loading } from '@/components/States';
import { api } from '@/lib/api';
import { useFetch } from '@/lib/useFetch';

// Buttons shown for each role and current status (the server enforces the same rules).
const ACTIONS = {
  student: { Pending: [['Cancelled', 'Cancel']] },
  instructor: {
    Paid: [['Approved', 'Approve'], ['Cancelled', 'Reject']],
    Approved: [['Completed', 'Mark completed']],
  },
};

export default function Enrollments() {
  const { user } = useAuth();
  const { data, error, reload } = useFetch('/enrollments');
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(false);

  async function run(task) {
    setBusy(true);
    setActionError('');
    try {
      await task();
    } catch (err) {
      setActionError(err.message);
    }
    setBusy(false);
  }

  const changeStatus = (id, status) =>
    run(async () => {
      await api(`/enrollments/${id}/status`, { method: 'PATCH', body: { status } });
      reload();
    });

  const pay = (id) =>
    run(async () => {
      const { url } = await api(`/enrollments/${id}/pay`, { method: 'POST' });
      window.location.href = url;
    });

  if (error) return <ErrorMessage message={error} onRetry={reload} />;
  if (!data) return <Loading />;

  return (
    <>
      <h1>Enrollments</h1>
      <ErrorMessage message={actionError} />
      {data.enrollments.length === 0 ? (
        <Empty>No enrollments yet.</Empty>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Course</th>
                {user.role !== 'student' && <th>Student</th>}
                <th>Price</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.enrollments.map((e) => (
                <tr key={e._id}>
                  <td>
                    <Link href={`/courses/${e.course}`}>{e.courseTitle}</Link>
                  </td>
                  {user.role !== 'student' && (
                    <td>
                      {e.student?.name} ({e.student?.email})
                    </td>
                  )}
                  <td>{e.price} BDT</td>
                  <td>
                    <span className="badge">{e.status}</span>
                  </td>
                  <td className="row">
                    {user.role === 'student' && e.status === 'Pending' && (
                      <button disabled={busy} onClick={() => pay(e._id)}>
                        Pay
                      </button>
                    )}
                    {ACTIONS[user.role]?.[e.status]?.map(([status, label]) => (
                      <button
                        key={status}
                        className={status === 'Cancelled' ? 'danger' : ''}
                        disabled={busy}
                        onClick={() => changeStatus(e._id, status)}
                      >
                        {label}
                      </button>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
