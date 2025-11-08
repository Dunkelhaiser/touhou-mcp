import * as cheerio from "cheerio";
import { fetchHtmlWithUrl } from "@/utils/utils.js";
import { TOUHOU_WIKI_BASE } from "./listCharacters.js";

function extractCharacterNameFromUrl(url: string): string {
    const urlPath = url.replace(TOUHOU_WIKI_BASE, "").replace("/wiki/", "");
    return decodeURIComponent(urlPath.replace(/_/g, " "));
}

export async function searchCharacter(characterName: string) {
    const searchUrl = `${TOUHOU_WIKI_BASE}/index.php?search=${encodeURIComponent(characterName)}`;
    const { html, finalUrl } = await fetchHtmlWithUrl(searchUrl);
    const $ = cheerio.load(html);

    const pageTitle = $("h1.firstHeading").text().trim();
    const canonicalUrl = $('link[rel="canonical"]').attr("href");

    const isDisambiguation =
        $(".disambig, .dmbox, #disambigbox").length > 0 ||
        $(".mw-normal-catlinks a")
            .map((_, el) => $(el).text())
            .get()
            .includes("Disambiguations");

    if (pageTitle && !isDisambiguation && (canonicalUrl || finalUrl.includes("/wiki/"))) {
        const url = canonicalUrl || finalUrl;
        return {
            url,
            characterName: extractCharacterNameFromUrl(url),
        };
    }

    const firstResult = $(".mw-search-result-heading a").first();
    if (firstResult.length > 0) {
        const href = firstResult.attr("href");
        if (href) {
            const url = `${TOUHOU_WIKI_BASE}${href}`;
            return {
                url,
                characterName: extractCharacterNameFromUrl(url),
            };
        }
    }

    return null;
}
