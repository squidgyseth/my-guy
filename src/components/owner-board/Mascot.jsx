import { Image } from "@/components/ui/image";
import { cn } from "@/lib/utils";

/**
 * The plush crew. Transparent PNG/WebP, shown sitting on the page with no
 * circle, frame or background — the characters are the only illustration.
 */
export const PLUSH = {
  guy: "https://media.base44.com/images/public/6b1c4346ea4a877a5ff9c91c/db4480e56ce23a05acd1f856531aa46f_mascot.webp",
  intake:
    "https://media.base44.com/images/public/6b1c4346ea4a877a5ff9c91c/0fe76ac1ad0898ce80741be52a37fa84_intake.webp",
  auditor:
    "https://media.base44.com/images/public/6b1c4346ea4a877a5ff9c91c/3a09863fc2f18c6257993fb40262b10e_auditor.webp",
  strategist:
    "https://media.base44.com/images/public/6b1c4346ea4a877a5ff9c91c/dc8da529b18e3bedf8c491068e29e68b_strategist.webp",
  copywriter:
    "https://media.base44.com/images/public/6b1c4346ea4a877a5ff9c91c/23a9fef0df04e655b55f2595c07dcfc4_copywriter.webp",
  critic:
    "https://media.base44.com/images/public/6b1c4346ea4a877a5ff9c91c/2025735e85b2fee506a02814bf308ae8_critic.webp",
};

export const PLUSH_LABEL = {
  guy: "Your guy",
  intake: "Intake",
  auditor: "Auditor",
  strategist: "Strategist",
  copywriter: "Copywriter",
  critic: "Critic",
};

/** Maps a crew member's name or role onto their plush. */
export function plushFor(name = "", role = "") {
  const text = `${name} ${role}`.toLowerCase();
  if (text.includes("critic") || text.includes("review")) return "critic";
  if (text.includes("audit") || text.includes("visibility") || text.includes("monitor")) return "auditor";
  if (text.includes("copy") || text.includes("writ") || text.includes("page") || text.includes("content"))
    return "copywriter";
  if (text.includes("strateg") || text.includes("question") || text.includes("plan")) return "strategist";
  if (text.includes("intake") || text.includes("call") || text.includes("text")) return "intake";
  return "guy";
}

export default function Mascot({ variant = "guy", className, alt }) {
  return (
    <Image
      src={PLUSH[variant] || PLUSH.guy}
      alt={alt ?? ""}
      fittingType="fit"
      className={cn("pointer-events-none select-none object-contain", className)}
    />
  );
}