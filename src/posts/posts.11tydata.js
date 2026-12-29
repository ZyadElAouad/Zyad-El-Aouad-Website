export default { layout: "post.njk", lang: "en", eleventyComputed: { permalink: d => `/blog/${d.page.fileSlug}/index.html` } };
