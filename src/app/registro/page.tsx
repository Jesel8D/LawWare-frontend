import { LabRegistration } from '@/features/privacy/lab-registration';
import { Footer, SiteHeader } from '@/components/layout/site-header';

export const dynamic = 'force-dynamic';

export default function RegistrationPage() {
  return <><SiteHeader /><LabRegistration /><Footer /></>;
}
