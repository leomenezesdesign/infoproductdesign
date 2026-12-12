// Returns the visitor's country from Vercel's edge headers. Used by /bio to pick the regional set of links.
export const config = { runtime: 'edge' };

export default function handler(request) {
  const country = request.headers.get('x-vercel-ip-country') || '';
  return new Response(JSON.stringify({ country: country }), {
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' }
  });
}
