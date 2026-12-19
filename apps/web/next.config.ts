import type { NextConfig } from "next";

const API_URL = process.env.API_URL ?? "http://localhost:4000";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,

  // Photos are served by the API, but <img> loads them from the browser.
  // This proxies /product-images/7 to the API's /product-images/7, so the
  // browser only ever talks to this site and API_URL stays private.
  rewrites() {
    return [{ source: "/product-images/:id", destination: `${API_URL}/product-images/:id` }];
  },
};

export default nextConfig;
