export default {
  fetch(request) {
    const { pathname } = new URL(request.url);
    switch (pathname) {
      case "/api/hello":
        return Response.json({ message: "Hello, world!" });
      case "/api/items":
        return Response.json({ items: ["Workers", "Static Assets", "run_worker_first"] });
      default:
        return Response.json({ error: "not found" }, { status: 404 });
    }
  },
} satisfies ExportedHandler;
