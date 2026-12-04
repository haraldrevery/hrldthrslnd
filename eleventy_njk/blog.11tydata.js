/**
 * Pagination for the journal index.
 *
 * Paged in eleventy_binary/lib/eleventy_config.js (collections.blogPages) so
 * `posts_per_page` comes from the single validated settings load rather than
 * re-reading site_settings.json here.
 *
 * Loaded from disk at build time, including from the compiled binary, so it
 * imports nothing.
 */
export default {
  pagination: {
    data: "collections.blogPages",
    size: 1,
    alias: "blogPage",
    // Page 2 onwards are crawlable pages like any other; without this only
    // /blog.html would ever reach the sitemap.
    addAllPagesToCollections: true,
  },
  eleventyComputed: {
    // Page 1 keeps the clean /blog.html URL; later pages are numbered.
    permalink: (data) => data.blogPage.href,

    /*
     * The page number belongs in the title and the description, because both
     * come from blog.njk's front matter and are therefore the SAME on every
     * page of the journal. Each page canonicalises to itself, so a site with
     * more than one page of entries published a run of pages with one title,
     * one description and one <h1> between them, distinguishable only by their
     * contents — invisible today at 35 entries and 40 per page, and live the
     * moment the 41st is written.
     *
     * Page 1 keeps the plain wording, matching its plain URL. Written as a
     * fallback to `data.title` so the words themselves stay in blog.njk, where
     * an author looking for them would think to look.
     */
    title: (data) =>
      data.blogPage.pageNumber === 0
        ? data.title
        : `${data.title} — page ${data.blogPage.pageNumber + 1}`,

    description: (data) =>
      data.blogPage.pageNumber === 0
        ? data.description
        : `${data.description} Page ${data.blogPage.pageNumber + 1} of ${data.blogPage.pageCount}.`,
  },
};
