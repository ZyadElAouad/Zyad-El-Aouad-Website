import path from "node:path";
const N = "node_modules/@fontsource";
export default function (cfg) {
  cfg.addPassthroughCopy({ "src/images": "images", "src/js": "js", "src/css": "css", cv: "cv", CNAME: "CNAME" });
  for (const f of ["dela-gothic-one", "zen-kaku-gothic-new"])
    cfg.addPassthroughCopy({ [`${N}/${f}/*.css`]: `fonts/${f}`, [`${N}/${f}/files/*.woff2`]: `fonts/${f}/files` });
  for (const f of ["archivo", "alexandria"])
    cfg.addPassthroughCopy({ [`${N}-variable/${f}/*.css`]: `fonts/${f}`, [`${N}-variable/${f}/files/*.woff2`]: `fonts/${f}/files` });
  cfg.addWatchTarget("src/css"); cfg.addWatchTarget("src/js");

  cfg.addGlobalData("langs", ["en", "ja", "fr", "es", "ar"]);
  cfg.addGlobalData("site", { url: "https://www.zyadelaouad.com", email: "elaouadzyad@gmail.com" });

  cfg.addFilter("root", l => (l === "en" ? "/" : `/${l}/`));
  cfg.addFilter("day", (d, locale) => new Date(d).toLocaleDateString(locale, { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }));
  cfg.addFilter("iso", d => new Date(d).toISOString());
  cfg.addFilter("head", (a, n) => a.slice(0, n));
  cfg.addFilter("json", o => JSON.stringify(o).replace(/</g, "\\u003c"));

  // Posts, newest first.
  cfg.addCollection("posts", api => api.getFilteredByGlob("src/posts/*.md")
    .sort((a, b) => b.date - a.date));
  // Drafts and posts dated in the future stay off the site.
  cfg.addPreprocessor("drafts", "md", data => { if (data.draft || new Date(data.date) > new Date()) return false; });

  // Relative links, so the built pages also work from a sub-folder.
  cfg.addTransform("relative", function (html) {
    const out = this.page.outputPath || "";
    if (!process.env.PREVIEW || !out.endsWith(".html")) return html;
    const here = path.posix.dirname(this.page.url.endsWith("/") ? this.page.url + "x" : this.page.url);
    return html.replace(/(href|src)="(\/(?!\/)[^"#]*)(#[^"]*)?"/g, (_, a, u, h = "") =>
      `${a}="${path.posix.relative(here, u.endsWith("/") ? u + "index.html" : u) || "index.html"}${h}"`);
  });
  return { dir: { input: "src", output: "_site" }, markdownTemplateEngine: false, htmlTemplateEngine: "njk" };
}
