import { createServerFn } from "@tanstack/react-start";
import { readAgentRoom } from "@/lib/oasis.server";

// Public on purpose: the demo screen shows the M&T back-office room. The Oasis key
// never leaves the server; only the shaped room is returned.
export const getAgentRoom = createServerFn({ method: "GET" }).handler(() => readAgentRoom());
