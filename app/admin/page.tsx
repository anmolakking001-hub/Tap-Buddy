import type { Metadata } from 'next';
import AuthGate from '@/components/AuthGate';
import AdminPanel from './AdminPanel';

export const metadata: Metadata = { title: 'Super Admin · Algo Buddy', robots: { index: false } };

export default function Page() {
  return (
    <AuthGate title="Super Admin" adminOnly>
      <AdminPanel />
    </AuthGate>
  );
}
