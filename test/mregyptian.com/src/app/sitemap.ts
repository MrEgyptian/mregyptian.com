import type { MetadataRoute } from "next";

const publicRoutes = [
  "",
  "/about",
  "/projects",
  "/skills",
  "/services",
  "/blog",
  "/contact",
  "/privacy",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return publicRoutes.map((route) => ({
    url: `https://mregyptian.com${route}`,
  }));
}
