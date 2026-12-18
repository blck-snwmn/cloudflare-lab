// Requests reach this Worker only when they match `runWorkerFirst` in
// cloudflare.config.ts ("/api/*"). Every other path is served from the static
// assets, with unknown paths falling back to index.html.
export default {
  fetch(request) {
    const { pathname } = new URL(request.url);

    if (request.method === "GET" && pathname === "/api/hello") {
      return Response.json({ message: "Hello from the Worker" });
    }

    return Response.json({ error: "Not Found" }, { status: 404 });
  },
} satisfies ExportedHandler;
