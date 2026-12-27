import type { Config } from "tailwindcss";
import { invitation } from "./invitation.config";
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: {
    colors: { wine: invitation.theme.wine, velvet: invitation.theme.velvet, ruby: invitation.theme.ruby, gold: invitation.theme.gold, ivory: invitation.theme.ivory },
    fontFamily: {
      display: ["var(--font-amiri)", "'Traditional Arabic'", "serif"],
      body: ["var(--font-plex)", "system-ui", "sans-serif"],
      script: ["var(--font-script)", "cursive"],
    },
  } },
  plugins: [],
};
export default config;
