'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { Empty, ErrorMessage, Loading } from '@/components/States';
import { api, CATEGORIES } from '@/lib/api';
import { useFetch } from '@/lib/useFetch';

export default function ManageCourses() {
  const { user } = useAuth();
  const { data, error, reload } = useFetch('/courses/mine');
  const [editing, setEditing] = useState(null);
  const [actionError, setActionError] = useState('');

  async function save(event) {
    event.preventDefault();
    const form = event.target;
    const body = Object.fromEntries(new FormData(form));
    setActionError('');
    try {
      await api(editing ? `/courses/${editing._id}` : '/courses', {
        method: editing ? 'PATCH' : 'POST',
        body,
      });
      form.reset();
      setEditing(null);
      reload();
    } catch (err) {
      setActionError(err.message);
    }
  }

  async function remove(course) {
    if (!window.confirm(`Delete "${course.title}"?`)) return;
    setActionError('');
    try {
      await api(`/courses/${course._id}`, { method: 'DELETE' });
      setEditing(null);
      reload();
    } catch (err) {
      setActionError(err.message);
    }
  }

  if (error) return <ErrorMessage message={error} onRetry={reload} />;
  if (!data) return <Loading />;

  return (
    <>
      <h1>Courses</h1>
      <ErrorMessage message={actionError} />
      {user.role === 'instructor' && (
        <form className="card" onSubmit={save} key={editing?._id ?? 'new'}>
          <h3>{editing ? 'Edit course' : 'Add a course'}</h3>
          <label>
            Title
            <input name="title" required minLength={5} maxLength={100} defaultValue={editing?.title} />
          </label>
          <label>
            Description
            <textarea name="description" required minLength={20} maxLength={2000} defaultValue={editing?.description} />
          </label>
          <label>
            Category
            <select name="category" defaultValue={editing?.category}>
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label>
            Price (BDT)
            <input name="price" type="number" required min={10} max={100000} defaultValue={editing?.price} />
          </label>
          <label>
            Seats
            <input name="seats" type="number" required min={1} max={1000} defaultValue={editing?.seats} />
          </label>
          <div className="row">
            <button>{editing ? 'Update' : 'Create'}</button>
            {editing && (
              <button type="button" className="secondary" onClick={() => setEditing(null)}>
                Cancel
              </button>
            )}
          </div>
        </form>
      )}

      {data.courses.length === 0 && <Empty>No courses yet.</Empty>}
      {data.courses.map((course) => (
        <div className="card" key={course._id}>
          <h3>
            <Link href={`/courses/${course._id}`}>{course.title}</Link>
          </h3>
          <p>
            {course.instructor?.name} · {course.price} BDT · {course.seatsTaken}/{course.seats} seats taken
          </p>
          <div className="row">
            {user.role === 'instructor' && (
              <button className="secondary" onClick={() => setEditing(course)}>
                Edit
              </button>
            )}
            <button className="danger" onClick={() => remove(course)}>
              Delete
            </button>
          </div>
        </div>
      ))}
    </>
  );
}
