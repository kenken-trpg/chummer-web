import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { NextConfig } from "next";
import { projectVersion } from "./lib/app-version";

// The browser calls the API at a relative /api/*; Next proxies it to the
// FastAPI backend. Override the target for a split deploy (frontend and
// backend on different hosts) with BACKEND_ORIGIN.
const BACKEND_ORIGIN = process.env.BACKEND_ORIGIN ?? "http://127.0.0.1:8000";

// The footer's version. `backend/pyproject.toml` sits beside `frontend/` in
// the repository and in the Dockerfile's frontend stage, which copies it in
// for this. A build without it (a split deploy built from `frontend/` alone)
// shows no version rather than a wrong one.
const PYPROJECT = resolve(__dirname, "../backend/pyproject.toml");
const APP_VERSION = existsSync(PYPROJECT)
  ? (projectVersion(readFileSync(PYPROJECT, "utf8")) ?? "")
  : "";

// Every powerful browser feature this app never uses, switched off. Kept
// identical to the backend's `_PERMISSIONS_POLICY`; see the note below.
const permissionsPolicy = [
  "accelerometer",
  "camera",
  "display-capture",
  "encrypted-media",
  "geolocation",
  "gyroscope",
  "magnetometer",
  "microphone",
  "midi",
  "payment",
  "usb",
  "xr-spatial-tracking",
]
  .map((feature) => `${feature}=()`)
  .join(", ");

// These mirror Caddy's set (deploy/Caddyfile) so a split deploy or a bare
// `next start` behind a plain proxy still gets clickjacking / MIME-sniff /
// referrer protection. The CSP is not here: it carries a per-request nonce, so
// `proxy.ts` sets it.
//
// The three senders — this file, `deploy/Caddyfile` and the FastAPI middleware
// in `backend/app/main.py` — are held to one set by
// `backend/tests/test_security_headers.py`, which reads all three. It cannot be
// one literal: a header set in a Next config, a Caddyfile and a Python dict has
// nowhere to live in common. The test is the shared place.
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Cross-Origin-Resource-Policy", value: "same-site" },
  { key: "Permissions-Policy", value: permissionsPolicy },
];

const nextConfig: NextConfig = {
  // self-contained server bundle for the container (`node server.js`)
  output: "standalone",
  // inlined into the bundle at build time; read by `AppFooter`
  env: { APP_VERSION },
  // `next dev` only trusts the hostname it was started with plus `localhost`,
  // and it answers everything else with `Unauthorized` — including the HMR
  // websocket, without which the dev bundle never mounts the app, so the page
  // sits on "読み込み中…" with nothing in the console but a failed handshake.
  // `127.0.0.1` is a different hostname to `localhost`, and it is what
  // `scripts/dev.sh` and half the tooling print. Ignored outside development.
  allowedDevOrigins: ["127.0.0.1"],
  // There used to be an `eslint: { ignoreDuringBuilds: true }` here. Next 16
  // dropped the built-in lint pass from `next build` (and the `eslint` key
  // from NextConfig with it), so there is nothing left to opt out of.
  // Linting is unaffected: `npm run lint` / `npm run check` / the CI frontend
  // job all run `eslint .` directly, over more files than that pass covered.
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${BACKEND_ORIGIN}/api/:path*` }];
  },
  // The manual is `public/manual/index.html`, and Next serves a public file
  // only at its exact path: `/manual` 404s. This must be a redirect and not a
  // rewrite — the page links its screenshots relatively, and a rewrite leaves
  // the browser on `/manual`, where `img/…` resolves to `/img/…` and every
  // image 404s. A redirect moves the browser to the file, so the relative
  // links resolve next to it. They stay relative because the same directory is
  // published to GitHub Pages under a different prefix.
  async redirects() {
    return [
      { source: "/manual", destination: "/manual/index.html", permanent: true },
      { source: "/manual/ja", destination: "/manual/index.html", permanent: true },
      { source: "/manual/en", destination: "/manual/en/index.html", permanent: true },
    ];
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  // `X-Powered-By: Next.js` tells a visitor nothing they need and a scanner
  // which framework to look up. The bundled Caddy drops `Server` for the same
  // reason (deploy/Caddyfile).
  poweredByHeader: false,
};

export default nextConfig;
