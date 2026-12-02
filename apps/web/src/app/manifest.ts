import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Sanchay",
    short_name: "Sanchay",
    description: "Save, organize, and find your learning resources",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#fafafa",
    theme_color: "#fafafa",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
    // PWA Web Share Target — allows "Share" from mobile to save directly
    share_target: {
      action: "/save",
      method: "GET",
      params: {
        url: "url",
        text: "text",
        title: "title",
      },
    },
  } as MetadataRoute.Manifest & {
    share_target?: {
      action: string;
      method: string;
      params: { url?: string; text?: string; title?: string };
    };
  };
}
