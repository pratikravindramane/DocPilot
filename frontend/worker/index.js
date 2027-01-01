export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(request);
    const target = env.BACKEND_URL.replace(/\/$/, "") + url.pathname.slice(4) + url.search;
    return fetch(new Request(target, request));
  },
};