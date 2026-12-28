import type { NextConfig } from "next";
import { basePath } from "./lib/site";

const config: NextConfig = {
  // Plain files in out/, so any static host works.
  output: "export",
  // Every page is a folder with an index.html. Without this, hosts such as
  // GitHub Pages confuse ar.html with the ar/ folder.
  trailingSlash: true,
  basePath,
  images: { unoptimized: true },
};

export default config;
