import { createServerFn } from "@tanstack/react-start";
import { renderVideoFromOasis } from "@/lib/video-editor.server";

// Renders the Video Editor's latest EDL on the capServ render server.
export const renderVideo = createServerFn({ method: "POST" }).handler(({ context }) =>
  renderVideoFromOasis(context.getBase44().asServiceRole),
);