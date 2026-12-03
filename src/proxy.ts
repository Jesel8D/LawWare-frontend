import { NextResponse, type NextRequest } from 'next/server';
export async function proxy(request: NextRequest) {
  if ((request.nextUrl.pathname === '/demo' || request.nextUrl.pathname.startsWith('/demo/')) && (process.env.NODE_ENV !== 'development' || process.env.LAWWARE_DEMO !== '1')) return new NextResponse('No disponible', { status: 404 });
  return NextResponse.next();
}
export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)'] };
