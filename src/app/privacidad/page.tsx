import { Footer, SiteHeader } from '@/components/layout/site-header';
import { RealNotice } from '@/features/privacy/real-notice';
export const dynamic = 'force-dynamic';
export default function PrivacyPage() { return <div className="legal-page"><SiteHeader/><RealNotice type="INTEGRAL"/><Footer/></div>; }
