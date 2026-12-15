import { useJson } from "../useJson";

export function HomePage() {
  const hello = useJson<{ message: string }>("/api/hello");

  return (
    <section>
      <h1>Home</h1>
      {hello.status === "loading" && <p>Loading…</p>}
      {hello.status === "error" && <p role="alert">{hello.error}</p>}
      {hello.status === "ok" && <p>{hello.data.message}</p>}
    </section>
  );
}
