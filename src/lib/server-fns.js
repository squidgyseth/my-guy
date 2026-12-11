import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { slugify } from "@/lib/signup";
import { startPipelineInBackground } from "@/lib/scan.server";
import { buildOwnerBoard } from "@/lib/board.server";

const SignupInput = z.object({
  owner_name: z.string().trim().min(1).max(120),
  business_name: z.string().trim().min(1).max(160),
  trade: z.enum(["plumber", "electrician", "roofer", "hvac", "general_contractor", "painter", "locksmith", "other"]),
  neighborhood: z.string().trim().min(1).max(120),
  city: z.string().trim().min(1).max(120),
  phone: z.string().trim().min(7).max(32),
  website: z.string().trim().max(300).optional(),
  preferred_channel: z.enum(["sms", "voice", "whatsapp"]),
  // A2P: optional, and the form submits without it.
  sms_consent: z.boolean().optional(),
});

// Deliberately public: the sign-up form is the front door, so the server picks
// every field it can (status, slug, status token) and only the form's own values
// are accepted.
export const createBusiness = createServerFn({ method: "POST" })
  .validator(SignupInput)
  .handler(async ({ data, context }) => {
    const statusToken = crypto.randomUUID();
    const created = await context.getBase44().asServiceRole.entities.Business.create({
      owner_name: data.owner_name,
      business_name: data.business_name,
      trade: data.trade,
      neighborhood: data.neighborhood,
      city: data.city,
      phone: data.phone,
      website: data.website || "",
      preferred_channel: data.preferred_channel,
      status: "new",
      slug: slugify(data.business_name),
      status_token: statusToken,
      consent_to_publish: false,
      sms_consent: data.sms_consent === true,
      sms_consent_at: data.sms_consent === true ? new Date().toISOString() : "",
    });
    // Scan + baseline run after this response, so the form never waits on them.
    startPipelineInBackground(context.getBase44().asServiceRole, created.id);

    return { id: created.id, status_token: statusToken };
  });

const StatusInput = z.object({
  id: z.string().min(1).max(64),
  key: z.string().min(16).max(80),
});

// The status token is the only credential a signed-out visitor holds, so it is
// the check itself. Only the fields the status page renders come back.
export const getPublicStatus = createServerFn({ method: "GET" })
  .validator(StatusInput)
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44().asServiceRole;

    let business;
    try {
      business = await base44.entities.Business.get(data.id);
    } catch (error) {
      if (error.status === 404) return null;
      throw error;
    }

    if (!business?.status_token || business.status_token !== data.key) return null;

    const page = await base44.entities.ContentPiece.filter(
      { business_id: business.id, status: "published" },
      { limit: 20 }
    );
    const pages = (Array.isArray(page) ? page : page.items || [])
      .filter((piece) => piece.public_url)
      .map((piece) => ({ title: piece.title || piece.question, public_url: piece.public_url }));

    return {
      business_name: business.business_name,
      owner_name: business.owner_name,
      neighborhood: business.neighborhood,
      city: business.city,
      trade: business.trade,
      preferred_channel: business.preferred_channel,
      status: business.status,
      pages,
    };
  });
// The owner board: same token check as the status page, then one bundle with
// everything the board shows. Built server-side so the browser never reads
// entities (they are admin-only by RLS).
export const getOwnerBoard = createServerFn({ method: "GET" })
  .validator(StatusInput)
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44().asServiceRole;

    let business;
    try {
      business = await base44.entities.Business.get(data.id);
    } catch (error) {
      if (error.status === 404) return null;
      throw error;
    }

    if (!business?.status_token || business.status_token !== data.key) return null;

    return buildOwnerBoard(base44, business);
  });
