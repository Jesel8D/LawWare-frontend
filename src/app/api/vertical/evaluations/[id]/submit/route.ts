import { NextResponse } from 'next/server';
import { z } from 'zod';
import { submitEvaluation } from '@/lib/api/backend';
import { accessToken, apiError, validOrigin } from '@/lib/api/vertical';

const uuid=z.string().uuid();
const answer=z.union([
  z.object({id_pregunta:uuid,id_opcion_pregunta:uuid}).strict(),
  z.object({id_pregunta:uuid,respuesta_texto:z.string().trim().min(1).max(2000)}).strict(),
]);
export async function POST(request:Request,{params}:{params:Promise<{id:string}>}) {
  if(!validOrigin(request))return NextResponse.json({error:'FORBIDDEN'},{status:403});
  if(request.headers.get('content-type')?.split(';',1)[0].trim().toLowerCase()!=='application/json')return NextResponse.json({error:'INVALID_INPUT'},{status:415});
  let body:unknown;try{body=await request.json();}catch{return NextResponse.json({error:'INVALID_INPUT'},{status:400});}
  const parsed=z.object({respuestas:z.array(answer).min(1).max(100)}).strict().safeParse(body);
  if(!parsed.success)return NextResponse.json({error:'INVALID_INPUT'},{status:400});
  try{const {id}=await params;return NextResponse.json(await submitEvaluation(await accessToken(),id,parsed.data.respuestas),{headers:{'Cache-Control':'no-store'}});}
  catch(error){return apiError(error);}
}
