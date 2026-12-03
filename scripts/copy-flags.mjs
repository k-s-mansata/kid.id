// Copies the 3:2 country flag SVGs into public/flags so flags load as tiny cached
// images instead of ~300 KB of React components in the JavaScript bundle.
import { cp, mkdir } from "node:fs/promises";

await mkdir("public/flags", { recursive: true });
await cp("node_modules/country-flag-icons/3x2", "public/flags", {
  recursive: true,
  filter: (src) => !src.endsWith(".css"),
});
console.log("flags copied to public/flags");
