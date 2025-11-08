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

export async function listCharacters() {
    const url = `${TOUHOU_WIKI_BASE}/wiki/Category:Characters`;
    const html = await fetchHtml(url);
    const $ = cheerio.load(html);

    const characters: string[] = [];
    $("#mw-pages .mw-category-group li a").each((_, el) => {
        const name = $(el).text().trim();
        if (name && isValidCharacterEntry(name)) {
            characters.push(name);
        }
    });

    return characters;
}
