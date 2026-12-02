import { Footer, SiteHeader } from '@/components/layout/site-header';
import { RealNotice } from '@/features/privacy/real-notice';
import { demoEnabled } from '@/lib/demo';
export const dynamic = 'force-dynamic';
export default function Notice() {
  return (
    <div className="legal-page">
      <SiteHeader />
      <RealNotice type="INTEGRAL" demo={demoEnabled()} />
      <Footer />
    </div>
  );
}
