import * as cheerio from "cheerio";
import { fetchHtml } from "@/utils/utils.js";

const EXCLUDED_PREFIXES = [
    "User:",
    "Touhou Wiki:",
    "Template:",
    "Category:",
    "File:",
    "Help:",
    "MediaWiki:",
    "Characters/",
];

const isValidCharacterEntry = (name: string) => !EXCLUDED_PREFIXES.some((prefix) => name.startsWith(prefix));

export const TOUHOU_WIKI_BASE = "https://en.touhouwiki.net";

export const listCharacters = async () => {
    const characters: string[] = [];
    let currentUrl = `${TOUHOU_WIKI_BASE}/wiki/Category:Characters`;

    while (currentUrl) {
        // biome-ignore lint: had to be done due to pagination
        const html = await fetchHtml(currentUrl);
        const $ = cheerio.load(html);

        $("#mw-pages .mw-category-group li a").each((_, el) => {
            const name = $(el).text().trim();
            if (name && isValidCharacterEntry(name)) {
                characters.push(name);
            }
        });

        const nextPageLink = $("#mw-pages a:contains('next page')").attr("href");
        currentUrl = nextPageLink ? `${TOUHOU_WIKI_BASE}${nextPageLink}` : "";
    }

    return characters;
};
