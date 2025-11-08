import * as cheerio from "cheerio";
import { fetchHtml } from "@/utils/utils.js";
import { TOUHOU_WIKI_BASE } from "./listCharacters.js";

export async function searchCharacter(characterName: string) {
    const searchUrl = `${TOUHOU_WIKI_BASE}/index.php?search=${encodeURIComponent(characterName)}`;
    const html = await fetchHtml(searchUrl);
    const $ = cheerio.load(html);

    const pageTitle = $("h1.firstHeading").text().trim();
    if (pageTitle?.toLowerCase().includes(characterName.toLowerCase())) {
        return $('link[rel="canonical"]').attr("href") || null;
    }

    const firstResult = $(".mw-search-result-heading a").first();
    if (firstResult.length > 0) {
        const href = firstResult.attr("href");
        return href ? `${TOUHOU_WIKI_BASE}${href}` : null;
    }

    return null;
}
