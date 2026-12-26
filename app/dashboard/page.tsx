import type { Metadata } from 'next';
import AuthGate from '@/components/AuthGate';
import Dashboard from './Dashboard';

export const metadata: Metadata = { title: 'Dashboard · Algo Buddy', robots: { index: false } };

export default function Page() {
  return (
    <AuthGate title="Dashboard">
      <Dashboard />
    </AuthGate>
  );
}
