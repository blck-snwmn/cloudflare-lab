import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";

// "/items" is a client route: the asset layer answers it with index.html.
const path = location.pathname === "/items" ? "/api/items" : "/api/hello";

function App() {
  const [body, setBody] = useState("Loading...");

  useEffect(() => {
    fetch(path)
      .then((res) => res.text())
      .then(setBody, (error: unknown) => setBody(String(error)));
  }, []);

  return (
    <>
      <nav>
        <a href="/">Home</a> | <a href="/items">Items</a>
      </nav>
      <pre>{body}</pre>
    </>
  );
}

const root = document.getElementById("root");
if (root === null) {
  throw new Error("#root not found");
}
createRoot(root).render(<App />);
