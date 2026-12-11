// The old owner board. /owner is the owner board now, so this route only sends
// visitors there (query string kept) — nobody sees the earlier recorded page.
import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/board")({
  ssr: false,
  beforeLoad: () => {
    throw redirect({ to: "/owner", search: true, replace: true });
  },
  component: () => null,
});