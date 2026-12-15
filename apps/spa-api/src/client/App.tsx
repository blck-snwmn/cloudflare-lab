import type { MouseEvent, ReactNode } from "react";
import { HomePage } from "./pages/HomePage";
import { ItemsPage } from "./pages/ItemsPage";
import { navigate, usePathname } from "./router";

function Link({ to, children }: { to: string; children: ReactNode }) {
  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    navigate(to);
  };
  return (
    <a href={to} onClick={onClick}>
      {children}
    </a>
  );
}

export function App() {
  const pathname = usePathname();

  return (
    <>
      <nav>
        <Link to="/">Home</Link> | <Link to="/items">Items</Link>
      </nav>
      <main>{pathname === "/items" ? <ItemsPage /> : <HomePage />}</main>
    </>
  );
}
