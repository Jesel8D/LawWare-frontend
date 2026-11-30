import { NextResponse } from 'next/server';
import { adminRequest } from '@/lib/api/backend';
import { accessToken, apiError, validOrigin } from '@/lib/api/vertical';

type Context={params:Promise<{segments:string[]}>};
async function handle(request:Request,context:Context,method:'GET'|'POST'|'PATCH') {
  try {
    if(method!=='GET'&&!validOrigin(request))return NextResponse.json({error:'FORBIDDEN'},{status:403});
    const {segments}=await context.params;
    let body:unknown;
    if(method!=='GET') {
      const reader=request.body?.getReader();if(!reader)return NextResponse.json({error:'INVALID_INPUT'},{status:400});
      const chunks:Uint8Array[]=[];let size=0;
      for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>32768){await reader.cancel();return NextResponse.json({error:'PAYLOAD_TOO_LARGE'},{status:413});}chunks.push(value);}
      const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length;}
      try{body=JSON.parse(new TextDecoder().decode(bytes));}catch{return NextResponse.json({error:'INVALID_INPUT'},{status:400});}
    }
    const query=new URL(request.url).search;
    return NextResponse.json(await adminRequest(segments.join('/'),method,await accessToken(),body,query),{headers:{'Cache-Control':'no-store'}});
  } catch(error) {return apiError(error);}
}
export async function GET(request:Request,context:Context){return handle(request,context,'GET');}
export async function POST(request:Request,context:Context){return handle(request,context,'POST');}
export async function PATCH(request:Request,context:Context){return handle(request,context,'PATCH');}
