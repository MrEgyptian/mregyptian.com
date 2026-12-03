import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getAdminPathSettings } from "../lib/admin-path";

export default async function robots(): Promise<MetadataRoute.Robots> {
  await connection();
  const { path: adminPath } = await getAdminPathSettings();
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: adminPath,
    },
    sitemap: "https://mregyptian.com/sitemap.xml",
    host: "https://mregyptian.com",
  };
}
