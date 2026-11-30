import { RealNotice } from '@/features/privacy/real-notice';
import { demoEnabled } from '@/lib/demo';
export default function NoticePage() { return <RealNotice demo={demoEnabled()}/>; }
