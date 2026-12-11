// The herdr-tools site on the MrBogomips site harness. The URL, base path, languages, mark and inks
// come from the site's entry ("herdr-tools") in the governed-site registry of @mrbogomips/seo; the
// site adds its title, navigation, sidebar, edit link and its own styles. Pages read versions,
// screenshots and palettes from the plugin folders next to `site/`, so Vite may serve files from
// the whole repository.
import { fileURLToPath } from "node:url";
import { defineSiteConfig } from "@mrbogomips/theme";

const repository = fileURLToPath(new URL("..", import.meta.url));

const pages = [
  { label: "Space Herder", path: "space-herder/" },
  { label: "auto-tab-name", path: "auto-tab-name/" },
  { label: "herdr-jump", path: "herdr-jump/" },
];

export default defineSiteConfig("herdr-tools", {
  zoomImages: true,
  valueProposition: {
    en: "plugins for people with too many Herdr spaces",
    it: "plugin per chi ha troppi spazi in Herdr",
  },
  navigation: {
    en: [...pages, { label: "Install", path: "install/" }],
    it: [...pages, { label: "Installazione", path: "install/" }],
  },
  starlight: {
    title: "herdr-tools",
    customCss: ["./src/styles/site.css"],
    social: [{ icon: "github", label: "GitHub", href: "https://github.com/MrBogomips/herdr-tools" }],
    editLink: {
      baseUrl: "https://github.com/MrBogomips/herdr-tools/edit/main/site/",
    },
    sidebar: [
      { label: "Overview", translations: { it: "Panoramica" }, slug: "" },
      { label: "Install", translations: { it: "Installazione" }, slug: "install" },
      {
        label: "Plugins",
        translations: { it: "Plugin (in inglese)" },
        items: [
          { label: "Space Herder", slug: "space-herder" },
          { label: "auto-tab-name", slug: "auto-tab-name" },
        ],
      },
      {
        label: "Companion",
        translations: { it: "Companion (in inglese)" },
        items: [{ label: "herdr-jump", slug: "herdr-jump" }],
      },
    ],
  },
  astro: {
    vite: { server: { fs: { allow: [repository] } } },
  },
});
