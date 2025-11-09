import * as cheerio from "cheerio";
import { fetchHtml } from "@/utils/utils.js";
import { searchCharacter } from "./searchCharacter.js";

const BR_TAG_REGEX = /<br\s*\/?>/gi;

interface CharacterInfo {
    name: string;
    url: string;
    species?: string;
    abilities?: string[];
    occupation?: string;
    age?: string;
    residence?: string;
    appearance?: string;
    personality?: string;
    relationships?: string;
}

export const getCharacterInfo = async (characterName: string) => {
    const result = await searchCharacter(characterName);

    if (!result) {
        throw new Error(`Character "${characterName}" not found`);
    }

    const html = await fetchHtml(result.url);
    const $ = cheerio.load(html);

    const info: CharacterInfo = {
        name: $("h1.firstHeading").text().trim(),
        url: result.url,
    };

    $(".infobox tr").each((_, row) => {
        const $row = $(row);
        const header = $row.find("th").text().trim().toLowerCase();
        const $cell = $row.find("td");

        if ($cell.length > 0) {
            if (header.includes("abilities") || header.includes("ability")) {
                const htmlContent = $cell.html() || "";
                info.abilities = htmlContent
                    .split(BR_TAG_REGEX)
                    .map((ability) => cheerio.load(ability).text().trim())
                    .filter(Boolean);
            } else {
                const value = $cell.text().trim();
                if (value) {
                    if (header.includes("species")) info.species = value;
                    if (header.includes("occupation")) info.occupation = value;
                    if (header.includes("age")) info.age = value;
                    if (header.includes("residence") || header.includes("location")) info.residence = value;
                }
            }
        }
    });

    const sections = new Map<string, string>();
    const processedH2Indices = new Set<number>();

    $("h2, h3").each((index, heading) => {
        const $heading = $(heading);
        const isH2 = $heading.is("h2");
        const title = $heading.find(".mw-headline").text().trim().toLowerCase();

        if (
            title.includes("appearance") ||
            title.includes("design") ||
            title.includes("personality") ||
            title.includes("relationship") ||
            title.includes("relations")
        ) {
            if (!isH2) {
                let prevH2Index = -1;
                const allHeadings = $("h2, h3").toArray();
                for (let i = index - 1; i >= 0; i -= 1) {
                    if ($(allHeadings[i]).is("h2")) {
                        prevH2Index = i;
                        break;
                    }
                }
                if (prevH2Index !== -1 && processedH2Indices.has(prevH2Index)) {
                    return;
                }
            }

            let content = "";
            let $current = $heading.next();

            const stopSelector = isH2 ? "h2" : "h2, h3";

            while ($current.length > 0 && !$current.is(stopSelector)) {
                if ($current.is("p")) {
                    content += `${$current.text().trim()}\n\n`;
                }
                $current = $current.next();
            }

            if (content.trim()) {
                let sectionType = "other";
                if (title.includes("appearance") || title.includes("design")) {
                    sectionType = "appearance";
                } else if (title.includes("personality")) {
                    sectionType = "personality";
                } else if (title.includes("relationship") || title.includes("relations")) {
                    sectionType = "relationships";
                }

                if (sectionType !== "other") {
                    const existing = sections.get(sectionType);
                    sections.set(sectionType, existing ? `${existing}\n\n${content.trim()}` : content.trim());

                    if (isH2) {
                        processedH2Indices.add(index);
                    }
                }
            }
        }
    });

    info.appearance = sections.get("appearance");
    info.personality = sections.get("personality");
    info.relationships = sections.get("relationships");

    return info;
};
