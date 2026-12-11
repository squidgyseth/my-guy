import { createServerFn } from "@tanstack/react-start";
import { renderVideoFromOasis } from "@/lib/video-editor.server";

// Renders the Video Editor's latest Oasis EDL on the capServ render server.
export const renderVideo = createServerFn({ method: "POST" }).handler(() => renderVideoFromOasis());
