import * as cheerio from "cheerio";
import { fetchHtmlWithUrl } from "@/utils/utils.js";
import { TOUHOU_WIKI_BASE } from "./listCharacters.js";

const extractCharacterNameFromUrl = (url: string) => {
    const urlPath = url.replace(TOUHOU_WIKI_BASE, "").replace("/wiki/", "");
    return decodeURIComponent(urlPath.replace(/_/g, " "));
};

export const searchCharacter = async (characterName: string) => {
    const searchUrl = `${TOUHOU_WIKI_BASE}/index.php?search=${encodeURIComponent(characterName)}`;
    const { html, finalUrl } = await fetchHtmlWithUrl(searchUrl);
    const $ = cheerio.load(html);

    const pageTitle = $("h1.firstHeading").text().trim();
    const canonicalUrl = $('link[rel="canonical"]').attr("href");

    const categories = $(".mw-normal-catlinks a")
        .map((_, el) => $(el).text())
        .get();

    const isCharacterPage = categories.some((cat) => cat === "Characters" || cat.endsWith(" Characters"));

    if (pageTitle && isCharacterPage && (canonicalUrl || finalUrl.includes("/wiki/"))) {
        const url = canonicalUrl || finalUrl;
        return {
            url,
            characterName: extractCharacterNameFromUrl(url),
        };
    }

    return null;
};
