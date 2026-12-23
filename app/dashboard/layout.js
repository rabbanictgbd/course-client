'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { Empty, Loading } from '@/components/States';

const MENUS = {
  student: [
    ['/dashboard', 'Overview'],
    ['/dashboard/enrollments', 'My enrollments'],
    ['/dashboard/payments', 'Payment history'],
  ],
  instructor: [
    ['/dashboard', 'Overview'],
    ['/dashboard/courses', 'My courses'],
    ['/dashboard/enrollments', 'Enrolled students'],
  ],
  admin: [
    ['/dashboard', 'Overview'],
    ['/dashboard/users', 'Users'],
    ['/dashboard/courses', 'All courses'],
    ['/dashboard/enrollments', 'All enrollments'],
    ['/dashboard/payments', 'All payments'],
  ],
};

// The private route guard. It improves the experience; the real security is on the server.
export default function DashboardLayout({ children }) {
  const { user, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [loading, user, pathname, router]);

  if (loading || !user) return <Loading />;
  const menu = MENUS[user.role];
  const allowed = menu.some(([href]) => href === pathname);

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <strong>
          {user.name} <span className="badge">{user.role}</span>
        </strong>
        {menu.map(([href, label]) => (
          <Link key={href} href={href} className={href === pathname ? 'active' : ''}>
            {label}
          </Link>
        ))}
      </aside>
      <div>{allowed ? children : <Empty>Your role cannot open this page.</Empty>}</div>
    </div>
  );
}
