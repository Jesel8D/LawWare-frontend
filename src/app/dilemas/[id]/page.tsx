import { DilemmasWorkspace } from '@/features/dilemmas/dilemmas-workspace';
export default async function DilemmaPage({params}:{params:Promise<{id:string}>}){const {id}=await params;return <DilemmasWorkspace initialId={id}/>;}
