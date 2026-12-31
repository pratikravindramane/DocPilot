// Cloudflare Pages Function: forwards /api/* to the backend, so cookies stay same-site
export async function onRequest({ request, env }) {
  const url = new URL(request.url);
  const target = env.BACKEND_URL.replace(/\/$/, "") + url.pathname.replace(/^\/api/, "") + url.search;
  return fetch(new Request(target, request));
}
