/**
 * settings.js — site_settings.json loading and validation.
 */
import { test, expect, describe, afterEach } from "bun:test";

import { loadSettings, DEFAULTS } from "../eleventy_binary/lib/settings.js";
import { makeProject, removeProject, quietly } from "./helpers.js";

const created = [];
function project(settings) {
  const root = makeProject({ "site_settings.json": JSON.stringify(settings) });
  created.push(root);
  return root;
}
afterEach(() => {
  while (created.length) removeProject(created.pop());
});

describe("loadSettings — validation", () => {
  test("fills defaults for newly configurable site parameters when omitted", () => {
    const root = project({ name: "My Site", url: "https://my.site" });
    const settings = quietly(() => loadSettings(root));

    expect(settings.feed_limit).toBe(DEFAULTS.feed_limit);
    expect(settings.search_snippet_length).toBe(DEFAULTS.search_snippet_length);
    expect(settings.home_posts_count).toBe(DEFAULTS.home_posts_count);
    expect(settings.home_categories_count).toBe(DEFAULTS.home_categories_count);
    expect(settings.card_max_tags).toBe(DEFAULTS.card_max_tags);
    expect(settings.tag_filter_collapse_after).toBe(DEFAULTS.tag_filter_collapse_after);
    expect(settings.preload_fonts).toEqual(DEFAULTS.preload_fonts);
  });

  test("rejects fractional posts_per_page and falls back to the default", () => {
    const root = project({ posts_per_page: 10.5 });
    const settings = quietly(() => loadSettings(root));
    expect(settings.posts_per_page).toBe(DEFAULTS.posts_per_page);
  });

  test("honours zero for non-negative display counts and rejects negative or fractional values", () => {
    const validRoot = project({
      home_posts_count: 0,
      home_categories_count: 0,
      card_max_tags: 0,
      tag_filter_collapse_after: 0,
      preload_fonts: [],
    });
    const valid = quietly(() => loadSettings(validRoot));
    expect(valid.home_posts_count).toBe(0);
    expect(valid.home_categories_count).toBe(0);
    expect(valid.card_max_tags).toBe(0);
    expect(valid.tag_filter_collapse_after).toBe(0);
    expect(valid.preload_fonts).toEqual([]);

    const badRoot = project({
      feed_limit: 0,
      search_snippet_length: -5,
      home_posts_count: -1,
      card_max_tags: 2.5,
      preload_fonts: "not-an-array",
    });
    const bad = quietly(() => loadSettings(badRoot));
    expect(bad.feed_limit).toBe(DEFAULTS.feed_limit);
    expect(bad.search_snippet_length).toBe(DEFAULTS.search_snippet_length);
    expect(bad.home_posts_count).toBe(DEFAULTS.home_posts_count);
    expect(bad.card_max_tags).toBe(DEFAULTS.card_max_tags);
    expect(bad.preload_fonts).toEqual(DEFAULTS.preload_fonts);
  });
});
