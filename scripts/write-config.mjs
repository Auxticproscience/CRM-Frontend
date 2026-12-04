import { mkdirSync, writeFileSync } from "node:fs";
const apiUrl = (process.env.CRM_API_URL || process.env.VITE_API_URL || "")
  .trim()
  .replace(/\/+$/, "");
if (apiUrl && !/^https?:\/\//.test(apiUrl))
  throw new Error("CRM_API_URL debe ser una URL HTTP(S) absoluta.");
mkdirSync("public", { recursive: true });
writeFileSync(
  "public/config.js",
  `window.__CRM_CONFIG__ = ${JSON.stringify({ apiUrl })};\n`,
);
