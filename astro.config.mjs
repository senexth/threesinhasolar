// @ts-check
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

// Old WordPress post URLs -> new static routes
const redirects = {
  "/2023/02/10/three-sinha-industries-donates-two-million-worth-of-medical-equipment-to-lady-ridgeway-hospital":
    "/events/lady-ridgeway-hospital-donation/",
  "/2023/02/10/1671": "/events/dialog-smartlife-app/",
  "/2023/02/10/1667": "/events/sri-lanka-insurance-roller-doors/",
  "/2023/01/24/being-number-one-during-an-epidemic-is-not-easy":
    "/blogs/being-number-one-during-an-epidemic/",
};

export default defineConfig({
  site: "https://www.threesinhasolar.lk",
  trailingSlash: "ignore",
  redirects,
  vite: {
    plugins: [tailwindcss()],
  },
});
