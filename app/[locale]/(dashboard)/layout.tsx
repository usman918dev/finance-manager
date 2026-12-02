import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth/jwt';
import { DashboardShell } from '@/components/layout/DashboardShell';

export const dynamic = 'force-dynamic';

export default async function DashboardLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const session = await getSession();

  if (!session) {
    redirect(`/${locale}/login`);
  }

  return (
    <DashboardShell user={session} locale={locale as 'en' | 'ur'}>
      {children}
    </DashboardShell>
  );
}
