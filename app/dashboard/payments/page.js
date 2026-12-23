'use client';
import { useAuth } from '@/components/AuthProvider';
import { Empty, ErrorMessage, Loading } from '@/components/States';
import { useFetch } from '@/lib/useFetch';

export default function Payments() {
  const { user } = useAuth();
  const { data, error, reload } = useFetch('/payments');
  if (error) return <ErrorMessage message={error} onRetry={reload} />;
  if (!data) return <Loading />;

  return (
    <>
      <h1>Payments</h1>
      {data.payments.length === 0 ? (
        <Empty>No payments yet.</Empty>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                {user.role === 'admin' && <th>Student</th>}
                <th>Course</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Transaction ID</th>
              </tr>
            </thead>
            <tbody>
              {data.payments.map((p) => (
                <tr key={p._id}>
                  <td>{new Date(p.createdAt).toLocaleDateString()}</td>
                  {user.role === 'admin' && <td>{p.student?.email}</td>}
                  <td>{p.courseTitle}</td>
                  <td>{p.amount} BDT</td>
                  <td>
                    <span className="badge">{p.status}</span>
                  </td>
                  <td>{p.tranId}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
