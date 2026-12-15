// Blocks AI training crawlers and whole-site copiers at the server.
// robots.txt asks politely; this enforces it for bots that ignore it.
// Search engines (Google, Bing) and user-asked AI fetches stay allowed,
// so recruiters can still find the site.

const BLOCKED = [
  // AI training crawlers
  "gptbot",
  "claudebot",
  "anthropic-ai",
  "ccbot",
  "bytespider",
  "meta-externalagent",
  "cohere-ai",
  "cohere-training-data-crawler",
  "diffbot",
  "omgili",
  "imagesiftbot",
  "timpibot",
  "ai2bot",
  "pangubot",
  "img2dataset",
  // whole-site copiers and scraping libraries
  "httrack",
  "sitesucker",
  "webcopier",
  "offline explorer",
  "teleport pro",
  "webzip",
  "scrapy",
  "python-requests",
  "python-urllib",
  "aiohttp",
];

export default async (
  request: Request,
  context: { next: () => Promise<Response> },
) => {
  const path = new URL(request.url).pathname;

  // Keep this folder itself off the public site.
  if (path.startsWith("/netlify/")) {
    return new Response("Not found", { status: 404 });
  }

  const ua = (request.headers.get("user-agent") || "").toLowerCase();
  if (BLOCKED.some((bot) => ua.includes(bot))) {
    return new Response(
      "Automated copying of this site is not allowed. See /robots.txt.\n",
      { status: 403, headers: { "content-type": "text/plain; charset=utf-8" } },
    );
  }

  return context.next();
};

export const config = {
  path: "/*",
  excludedPath: ["/robots.txt", "/sitemap.xml"],
};
// Private-repo build test, 2026-12-15.
