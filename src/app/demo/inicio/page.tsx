import { notFound } from 'next/navigation';
import { demoEnabled } from '@/lib/demo';
import { HomeView } from '../../home-view';

export const dynamic = 'force-dynamic';

export default function DemoHome() {
  if (!demoEnabled()) notFound();
  return <HomeView demo student />;
}
