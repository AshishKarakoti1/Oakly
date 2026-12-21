// Evaluated by Vercel with client/ as the project root.
const api = process.env.OAKLY_API_ORIGIN?.trim();
if (!api || !URL.canParse(api) || new URL(api).origin !== api || !api.startsWith("https://")) {
  throw new Error("Set OAKLY_API_ORIGIN to the HTTPS API origin without a path or trailing slash.");
}

export const config = {
  rewrites: [
    { source: "/api/:path*", destination: api + "/api/:path*" },
    { source: "/(.*)", destination: "/index.html" },
  ],
};
