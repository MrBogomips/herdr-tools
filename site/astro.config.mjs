// The herdr-tools site on the MrBogomips site harness. The URL, base path, languages, colour,
// repository and edit links come from the site's entry ("herdr-tools") in the governed-site registry
// of @mrbogomips/seo; the site adds its title, navigation and sidebar. Pages read versions,
// screenshots and palettes from the plugin folders next to `site/`, so Vite may serve files from
// the whole repository.
import { fileURLToPath } from "node:url";
import { defineSiteConfig } from "@mrbogomips/theme";

const repository = fileURLToPath(new URL("..", import.meta.url));

export default defineSiteConfig("herdr-tools", {
  zoomImages: true,
  valueProposition: {
    en: "the waiting agent, one key away",
    it: "l’agente che aspetta, a un tasto",
  },
  // One entry: with the tools too, the header had no room for the site's name between 1024 and 1240 px.
  // The home and the sidebar lead to each tool.
  navigation: {
    en: [{ label: "Install", path: "install/" }],
    it: [{ label: "Installazione", path: "install/" }],
  },
  starlight: {
    title: "herdr-tools",
    sidebar: [
      { label: "Overview", translations: { it: "Panoramica" }, slug: "" },
      { label: "Install", translations: { it: "Installazione" }, slug: "install" },
      {
        label: "Plugins",
        translations: { it: "Plugin" },
        items: [
          { label: "Space Herder", slug: "space-herder" },
          { label: "auto-tab-name", slug: "auto-tab-name" },
        ],
      },
      {
        label: "Companion",
        translations: { it: "Companion" },
        items: [{ label: "herdr-jump", slug: "herdr-jump" }],
      },
    ],
  },
  astro: {
    vite: { server: { fs: { allow: [repository] } } },
  },
});
