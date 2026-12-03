import { AuthScreen } from '@/features/auth/auth-screen';
import { LabRegistration } from '@/features/privacy/lab-registration';
import { Footer, SiteHeader } from '@/components/layout/site-header';
import { demoEnabled } from '@/lib/demo';

export const dynamic = 'force-dynamic';

export default function RegistrationPage() {
  const localRegistrationEnabled = process.env.NODE_ENV === 'development'
    && process.env.LAWWARE_PRIVACY_LAB === '1'
    && process.env.LAWWARE_OPEN_ACADEMIC_REGISTRATION === '1'
    && process.env.LAWWARE_LAB_ENV === 'integrado';

  if (localRegistrationEnabled) return <><SiteHeader /><LabRegistration /><Footer /></>;
  return <AuthScreen mode="register" demo={demoEnabled()} />;
}
