import { demoEnabled } from '@/lib/demo';
import { HomeView } from './home-view';

export const dynamic = 'force-dynamic';

export default function Home() {
  return <HomeView demo={demoEnabled()} />;
}
