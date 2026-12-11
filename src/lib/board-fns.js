import { createServerFn } from "@tanstack/react-start";
import { readBoardData } from "@/lib/board.server";

// Public on purpose: the owner board is the demo screen. Read-only, no writes.
export const getBoardData = createServerFn({ method: "GET" }).handler(({ context }) =>
  readBoardData(context.getBase44().asServiceRole),
);