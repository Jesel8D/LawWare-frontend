import { NextResponse } from 'next/server';
import { dilemmaRequest } from '@/lib/api/backend';
import { accessToken,apiError,validOrigin } from '@/lib/api/vertical';
type Context={params:Promise<{segments?:string[]}>};
async function handle(req:Request,ctx:Context,method:'GET'|'POST'){
  try{if(method==='POST'&&!validOrigin(req))return NextResponse.json({error:'FORBIDDEN'},{status:403});const {segments}=await ctx.params;let body:unknown;
    if(method==='POST'){const reader=req.body?.getReader();if(!reader)return NextResponse.json({error:'INVALID_INPUT'},{status:400});let text='';let bytes=0;const decoder=new TextDecoder();for(;;){const {done,value}=await reader.read();if(done)break;bytes+=value.length;if(bytes>4096){await reader.cancel();return NextResponse.json({error:'PAYLOAD_TOO_LARGE'},{status:413});}text+=decoder.decode(value,{stream:true});}text+=decoder.decode();try{body=JSON.parse(text);}catch{return NextResponse.json({error:'INVALID_INPUT'},{status:400});}}
    return NextResponse.json(await dilemmaRequest((segments??[]).join('/'),method,await accessToken(),body),{headers:{'Cache-Control':'no-store'}});
  }catch(e){return apiError(e);}
}
export async function GET(req:Request,ctx:Context){return handle(req,ctx,'GET');}
export async function POST(req:Request,ctx:Context){return handle(req,ctx,'POST');}
