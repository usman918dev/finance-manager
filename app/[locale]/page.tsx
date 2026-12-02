import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth/jwt';

export const dynamic = 'force-dynamic';

export default async function LocaleRootPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const session = await getSession();

  if (session) {
    const role = session.role === 'admin' ? 'admin' : session.role === 'munshi' ? 'munshi' : 'salesman';
    redirect(`/${locale}/${role}/dashboard`);
  }

  redirect(`/${locale}/login`);
}
