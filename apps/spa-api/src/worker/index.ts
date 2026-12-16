import { ITEMS } from "./items";

// runWorkerFirst sends /api/* (except /api/docs/*) here. Everything else is
// served by the static assets, so this Worker only answers the API.
export default {
  fetch(request) {
    const url = new URL(request.url);

    if (request.method !== "GET") {
      return Response.json(
        { error: "method not allowed" },
        { status: 405, headers: { allow: "GET" } },
      );
    }

    switch (url.pathname) {
      case "/api/hello": {
        const name = url.searchParams.get("name") ?? "world";
        return Response.json({ message: `Hello, ${name}!` });
      }
      case "/api/items":
        return Response.json({ items: ITEMS });
      default:
        return Response.json({ error: "not found" }, { status: 404 });
    }
  },
} satisfies ExportedHandler<Cloudflare.Env>;
