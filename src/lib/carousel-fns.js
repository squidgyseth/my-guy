import { createServerFn } from "@tanstack/react-start";
import { readCarousel } from "@/lib/carousel.server";

// Public on purpose (demo screen): only the carousel JSON leaves the server.
export const getCarousel = createServerFn({ method: "GET" }).handler(({ context }) =>
  readCarousel(context.getBase44().asServiceRole),
);