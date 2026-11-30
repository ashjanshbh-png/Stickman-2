import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Fikraty AI",
    short_name: "Fikraty",
    description: "Create social content and advertisements from your ideas.",
    start_url: "/",
    display: "standalone",
    background_color: "#f8f7fc",
    theme_color: "#7254e8",
    lang: "ar"
  };
}