'use client';
import { useState } from 'react';
import { api } from '@/lib/api';
import { useFetch } from '@/lib/useFetch';
import { useAuth } from './AuthProvider';
import { Empty, ErrorMessage, Loading } from './States';

export default function Reviews({ courseId, canReview }) {
  const { user } = useAuth();
  const { data, error, loading, reload } = useFetch(`/courses/${courseId}/reviews`);
  const [actionError, setActionError] = useState('');

  const reviews = data?.reviews ?? [];
  const myReview = reviews.find((r) => r.student?._id === user?.id);

  async function run(path, options) {
    setActionError('');
    try {
      await api(path, options);
      reload();
    } catch (err) {
      setActionError(err.message);
    }
  }

  function save(event) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.target));
    if (myReview) run(`/reviews/${myReview._id}`, { method: 'PATCH', body });
    else run(`/courses/${courseId}/reviews`, { method: 'POST', body });
  }

  return (
    <section>
      <h2>Reviews</h2>
      <ErrorMessage message={error || actionError} />
      {loading && !data && <Loading />}
      {data && reviews.length === 0 && <Empty>No reviews yet.</Empty>}
      {reviews.map((r) => (
        <div className="card" key={r._id}>
          <strong>{r.student?.name}</strong> · {r.rating}/5
          <p>{r.comment}</p>
          {r === myReview && (
            <button className="danger" onClick={() => run(`/reviews/${r._id}`, { method: 'DELETE' })}>
              Delete my review
            </button>
          )}
        </div>
      ))}
      {(canReview || myReview) && (
        // The key refills the form when your review appears or disappears.
        <form className="card" onSubmit={save} key={myReview?._id ?? 'new'}>
          <h3>{myReview ? 'Edit your review' : 'Write a review'}</h3>
          <label>
            Rating (1 to 5)
            <input name="rating" type="number" min={1} max={5} required defaultValue={myReview?.rating ?? 5} />
          </label>
          <label>
            Comment
            <textarea name="comment" required minLength={3} maxLength={500} defaultValue={myReview?.comment} />
          </label>
          <button>Save review</button>
        </form>
      )}
    </section>
  );
}
