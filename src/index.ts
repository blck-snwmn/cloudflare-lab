// Throwaway probe: checks run_worker_first routing with a real browser.
export default {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === "/api/hello") {
      return Response.json({ message: "hello from the worker" });
    }
    if (url.pathname.startsWith("/api/")) {
      return Response.json({ error: "not found" }, { status: 404 });
    }
    // Anything else that reaches the Worker. Lets the tests tell
    // asset-served responses apart from Worker-served ones.
    return new Response("WORKER FALLBACK", {
      headers: { "content-type": "text/plain" },
    });
  },
} satisfies ExportedHandler;
