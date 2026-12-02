import { notFound } from 'next/navigation';
import { SiteHeader } from '@/components/layout/site-header';
import { DemoBanner } from '@/components/feedback/demo-banner';
import { RegistrationFlow } from '@/features/privacy/registration-flow';
import { demoEnabled, registrationSteps } from '@/lib/demo';
export const dynamic = 'force-dynamic';
export default async function DemoRegistration({ params }: { params: Promise<{ step: string }> }) {
  const { step } = await params;
  const initial = registrationSteps.find(item => item.id === step);
  if (!demoEnabled() || !initial) notFound();
  return <><DemoBanner/><SiteHeader/><RegistrationFlow initial={initial.id}/></>;
}
