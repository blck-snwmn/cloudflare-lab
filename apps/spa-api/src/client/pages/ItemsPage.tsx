import type { Item } from "../../shared/api";
import { useJson } from "../useJson";

export function ItemsPage() {
  const items = useJson<{ items: Item[] }>("/api/items");

  return (
    <section>
      <h1>Items</h1>
      {items.status === "loading" && <p>Loading…</p>}
      {items.status === "error" && <p role="alert">{items.error}</p>}
      {items.status === "ok" && (
        <ul>
          {items.data.items.map((item) => (
            <li key={item.id}>{item.name}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
