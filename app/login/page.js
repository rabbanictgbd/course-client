import { Suspense } from 'react';
import AuthForm from '@/components/AuthForm';

// useSearchParams() inside AuthForm needs a Suspense boundary.
export default function LoginPage() {
  return (
    <Suspense>
      <AuthForm mode="login" />
    </Suspense>
  );
}
