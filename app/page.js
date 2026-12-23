'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Empty, ErrorMessage, Loading } from '@/components/States';
import { CATEGORIES } from '@/lib/api';
import { useFetch } from '@/lib/useFetch';

export default function HomePage() {
  const [query, setQuery] = useState({ search: '', category: '', sort: 'newest', page: 1 });
  const { data, error, loading, reload } = useFetch(`/courses?${new URLSearchParams(query)}`);

  // Changing a filter goes back to page 1.
  const update = (changes) => setQuery({ ...query, page: 1, ...changes });

  function handleSearch(event) {
    event.preventDefault();
    update({ search: new FormData(event.target).get('search') });
  }

  return (
    <>
      <h1>Find your next course</h1>
      <form className="filters" onSubmit={handleSearch}>
        <input name="search" placeholder="Search by title" maxLength={50} aria-label="Search" />
        <button>Search</button>
        <select value={query.category} onChange={(e) => update({ category: e.target.value })} aria-label="Category">
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select value={query.sort} onChange={(e) => update({ sort: e.target.value })} aria-label="Sort">
          <option value="newest">Newest</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
        </select>
      </form>

      <ErrorMessage message={error} onRetry={reload} />
      {loading && <Loading />}
      {!loading && data?.courses.length === 0 && <Empty>No courses match your search.</Empty>}
      {!loading && data?.courses.length > 0 && (
        <>
          <div className="grid">
            {data.courses.map((course) => (
              <article className="card" key={course._id}>
                <span className="badge">{course.category}</span>
                <h3>{course.title}</h3>
                <p>by {course.instructor?.name}</p>
                <p>
                  <strong>{course.price} BDT</strong> · {course.seats - course.seatsTaken} seats left
                </p>
                <Link href={`/courses/${course._id}`}>View details →</Link>
              </article>
            ))}
          </div>
          <p className="row">
            <button className="secondary" disabled={query.page <= 1} onClick={() => update({ page: query.page - 1 })}>
              Previous
            </button>
            Page {data.page} of {data.pages}
            <button className="secondary" disabled={query.page >= data.pages} onClick={() => update({ page: query.page + 1 })}>
              Next
            </button>
          </p>
        </>
      )}
    </>
  );
}
