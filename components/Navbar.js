'use client';
import Link from 'next/link';
import { useAuth } from './AuthProvider';

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  return (
    <nav className="navbar">
      <Link href="/" className="brand">
        CourseHub
      </Link>
      <div className="row">
        <Link href="/">Courses</Link>
        {!loading && user && (
          <>
            <Link href="/dashboard">Dashboard</Link>
            <button className="secondary" onClick={logout}>
              Log out
            </button>
          </>
        )}
        {!loading && !user && (
          <>
            <Link href="/login">Log in</Link>
            <Link href="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}
