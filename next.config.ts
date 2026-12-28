import type { NextConfig } from "next";
import { basePath } from "./lib/site";

const config: NextConfig = {
  // The app calls /api/support/ with the slash: without it, a redirect.
  trailingSlash: true,
  basePath,
  images: { unoptimized: true },
  async headers() {
    return [
      {
        // No other site may show the inbox inside its own page.
        source: "/admin/",
        headers: [{ key: "Content-Security-Policy", value: "frame-ancestors 'none'" }],
      },
    ];
  },
};

export default config;
