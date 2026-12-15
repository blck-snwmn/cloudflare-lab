import { HANDLED_BY_HEADER, HANDLED_BY_WORKER } from "../shared/api";
import { ITEMS } from "./items";

function json(body: unknown, init?: ResponseInit): Response {
  const response = Response.json(body, init);
  response.headers.set(HANDLED_BY_HEADER, HANDLED_BY_WORKER);
  return response;
}

function handleApi(request: Request, url: URL): Response {
  if (request.method !== "GET") {
    return json({ error: "method not allowed" }, { status: 405, headers: { allow: "GET" } });
  }

  switch (url.pathname) {
    case "/api/hello": {
      const name = url.searchParams.get("name") ?? "world";
      return json({ message: `Hello, ${name}!` });
    }
    case "/api/items":
      return json({ items: ITEMS });
    default:
      return json({ error: "not found" }, { status: 404 });
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api" || url.pathname.startsWith("/api/")) {
      return handleApi(request, url);
    }

    // Anything else that reaches the Worker belongs to the SPA. Hand it back
    // to the asset layer, which serves index.html for client routes.
    const asset = await env.ASSETS.fetch(request);
    const response = new Response(asset.body, asset);
    response.headers.set(HANDLED_BY_HEADER, HANDLED_BY_WORKER);
    return response;
  },
} satisfies ExportedHandler<Cloudflare.Env>;
