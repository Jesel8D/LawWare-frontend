import { NextResponse } from 'next/server';
import { getLabAccount } from '@/lib/api/backend';
import { accessToken,apiError } from '@/lib/api/vertical';
export async function GET(){
  if(process.env.NODE_ENV!=='development'||process.env.LAWWARE_PRIVACY_LAB!=='1')return NextResponse.json({error:'SERVICE_UNAVAILABLE'},{status:503});
  try{return NextResponse.json(await getLabAccount(await accessToken()),{headers:{'Cache-Control':'no-store'}});}catch(error){return apiError(error);}
}
