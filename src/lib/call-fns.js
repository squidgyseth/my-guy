import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { saveTranscript, startCall } from "@/lib/call.server";

function serviceRole(context) {
  if (context.user?.role !== "admin") {
    throw Object.assign(new Error("Forbidden"), { status: 403 });
  }
  return context.getBase44().asServiceRole;
}

export const startCallNow = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1).max(64), mode: z.enum(["interview", "checkin"]).optional() }))
  .handler(({ data, context }) => startCall(serviceRole(context), data.id, data.mode || "interview"));

export const saveTranscriptManual = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1).max(64), transcript: z.string().min(1).max(20000) }))
  .handler(({ data, context }) => saveTranscript(serviceRole(context), data.id, data.transcript));