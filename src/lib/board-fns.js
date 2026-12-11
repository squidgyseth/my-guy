import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { readBoardData } from "@/lib/board.server";
import { publishContent } from "@/lib/content.server";

// Public on purpose: the owner board is the demo screen. Read-only, no writes.
export const getBoardData = createServerFn({ method: "GET" }).handler(({ context }) =>
  readBoardData(context.getBase44().asServiceRole),
);

// "Publish it" on a draft tile. No login on the board, so the business's own
// status token is the credential — the same publish path the admin Pages tab
// uses, and only for that business's pages.
export const publishBoardPage = createServerFn({ method: "POST" })
  .validator(
    z.object({
      id: z.string().min(1).max(64),
      key: z.string().min(16).max(80),
      page_id: z.string().min(1).max(64),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44().asServiceRole;

    let business;
    try {
      business = await base44.entities.Business.get(data.id);
    } catch (error) {
      if (error.status === 404) return { ok: false, error: "That business isn't here." };
      throw error;
    }

    if (!business?.status_token || business.status_token !== data.key) {
      return { ok: false, error: "Only the owner can publish this page." };
    }

    return publishContent(base44, business.id, data.page_id);
  });