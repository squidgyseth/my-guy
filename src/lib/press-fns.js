import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { sendPitch } from "@/lib/press.server";

// Owner-approved send of one press pitch. press.server.js holds the locks: without the
// owner's full approval nothing is built, and without PRESS_SENDING_ENABLED nothing leaves.
export const sendPressPitch = createServerFn({ method: "POST" })
  .validator(
    z.object({
      pitchId: z.string().min(1).max(64),
      approval: z.object({
        confirms: z.record(z.string(), z.boolean()),
        final_copy: z.boolean(),
        recipient: z.boolean(),
        sender_name: z.string().max(120),
        reply_to: z.string().max(200),
      }),
    })
  )
  .handler(({ data, context }) => sendPitch(context, data));
