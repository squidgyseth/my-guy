import { Link } from "@tanstack/react-router";
import "./site-nav.css";

// One nav for every demo screen: the five destinations as text links, plus the
// orange sign-up pill. On a phone the links fold into a small menu.
const LINKS = [
  { label: "M&T example", to: "/mt" },
  { label: "The crew", to: "/team" },
  { label: "Agent room", to: "/room" },
  { label: "Owner board", to: "/board" },
  { label: "Workspace", to: "/workspace" },
];

function Links({ crewHref }) {
  return LINKS.map((item) =>
    item.label === "The crew" && crewHref ? (
      <li key={item.label}>
        <a href={crewHref}>The crew</a>
      </li>
    ) : (
      <li key={item.label}>
        <Link to={item.to}>{item.label}</Link>
      </li>
    ),
  );
}

export function SiteNav({ crewHref }) {
  return (
    <nav className="sn" aria-label="My Guy">
      <ul className="sn-links">
        <Links crewHref={crewHref} />
      </ul>
      <Link to="/signup" className="sn-cta">
        Get my guy ↗
      </Link>
      <details className="sn-more">
        <summary>Menu</summary>
        <ul className="sn-sheet">
          <Links crewHref={crewHref} />
          <li>
            <Link to="/signup">Get my guy ↗</Link>
          </li>
        </ul>
      </details>
    </nav>
  );
}