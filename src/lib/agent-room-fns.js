import { createServerFn } from "@tanstack/react-start";
import { readAgentRoom } from "@/lib/oasis.server";

// Public on purpose: the demo screen shows the M&T crew's room. Only the shaped
// room leaves the server.
export const getAgentRoom = createServerFn({ method: "GET" }).handler(({ context }) =>
  readAgentRoom(context.getBase44().asServiceRole),
);