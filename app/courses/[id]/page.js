'use client';
import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '@/components/AuthProvider';
import Reviews from '@/components/Reviews';
import { ErrorMessage, Loading } from '@/components/States';
import { api } from '@/lib/api';
import { useFetch } from '@/lib/useFetch';

export default function CoursePage() {
  const { id } = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const course = useFetch(`/courses/${id}`);
  const mine = useFetch(user?.role === 'student' ? '/enrollments' : null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (course.error) return <ErrorMessage message={course.error} onRetry={course.reload} />;
  if (!course.data) return <Loading />;

  const c = course.data.course;
  const enrollment = mine.data?.enrollments.find((e) => e.course === id && e.status !== 'Cancelled');
  const isFull = c.seatsTaken >= c.seats;

  // "Book" then "pay": create (or reuse) a Pending enrollment, then go to the gateway.
  async function enroll() {
    if (!user) return router.push(`/login?next=/courses/${id}`);
    setBusy(true);
    setError('');
    try {
      const pending =
        enrollment ?? (await api('/enrollments', { method: 'POST', body: { courseId: id } })).enrollment;
      const { url } = await api(`/enrollments/${pending._id}/pay`, { method: 'POST' });
      window.location.href = url;
    } catch (err) {
      setError(err.message);
      setBusy(false);
      mine.reload();
    }
  }

  const canPay = !enrollment || enrollment.status === 'Pending';

  return (
    <>
      <div className="card">
        <span className="badge">{c.category}</span>
        <h1>{c.title}</h1>
        <p>by {c.instructor?.name}</p>
        <p>{c.description}</p>
        <p>
          <strong>{c.price} BDT</strong> · {c.seats - c.seatsTaken} of {c.seats} seats left
        </p>
        {(!user || user.role === 'student') &&
          (canPay ? (
            <button onClick={enroll} disabled={busy || isFull || authLoading || mine.loading}>
              {isFull ? 'Course full' : busy ? 'Redirecting…' : 'Enroll and pay'}
            </button>
          ) : (
            <p>
              Your enrollment: <span className="badge">{enrollment.status}</span>
            </p>
          ))}
        <ErrorMessage message={error} />
      </div>
      <Reviews courseId={id} canReview={['Approved', 'Completed'].includes(enrollment?.status)} />
    </>
  );
}
