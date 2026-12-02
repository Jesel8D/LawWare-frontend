import { AuthScreen } from '@/features/auth/auth-screen';
import { demoEnabled } from '@/lib/demo';

export const dynamic = 'force-dynamic';

export default function RegistrationPage() {
  return <AuthScreen mode="register" demo={demoEnabled()} />;
}
