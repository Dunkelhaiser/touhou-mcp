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

export async function getCharacterInfo(characterName: string) {
    const characterUrl = await searchCharacter(characterName);

    if (!characterUrl) {
        throw new Error(`Character "${characterName}" not found`);
    }

    const html = await fetchHtml(characterUrl);
    const $ = cheerio.load(html);

    const info: CharacterInfo = {
        name: $("h1.firstHeading").text().trim(),
        url: characterUrl,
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

    $("h2, h3").each((_, heading) => {
        const $heading = $(heading);
        const title = $heading.find(".mw-headline").text().trim().toLowerCase();

        if (title) {
            let content = "";
            let $current = $heading.next();

            while ($current.length > 0 && !$current.is("h2, h3")) {
                if ($current.is("p")) {
                    content += `${$current.text().trim()}\n\n`;
                }
                $current = $current.next();
            }

            if (content.trim()) {
                sections.set(title, content.trim());
            }
        }
    });

    for (const [title, content] of sections) {
        if (title.includes("appearance") || title.includes("design")) {
            info.appearance = content;
        }
        if (title.includes("personality")) {
            info.personality = content;
        }
        if (title.includes("relationship") || title.includes("relations")) {
            info.relationships = content;
        }
    }

    return info;
}
