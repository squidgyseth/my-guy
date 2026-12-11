import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "My Guy — Team" }] }),
  beforeLoad: () => {
    throw redirect({ to: "/admin" });
  },
});