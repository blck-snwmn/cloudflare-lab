import { expect, it, vi } from "vitest";
import { page } from "vitest/browser";

// Runs the real client entry in Chromium. The Cloudflare Vite plugin serves
// /api from the Worker, so a React, Vite or Worker update that breaks the
// page fails here even when the build and the type check pass.
it("renders the app with the /api/hello response", async () => {
  const consoleError = vi.spyOn(console, "error");
  document.body.innerHTML = '<div id="root"></div>';

  await import("../../src/client/main");

  await expect
    .element(page.getByText(JSON.stringify({ message: "Hello, world!" })))
    .toBeInTheDocument();
  expect(consoleError).not.toHaveBeenCalled();
});
