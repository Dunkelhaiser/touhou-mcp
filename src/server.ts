/** biome-ignore-all lint/suspicious/noConsole: temporary solution */
import process from "node:process";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import * as cheerio from "cheerio";
import { z } from "zod";

const TOUHOU_WIKI_BASE = "https://en.touhouwiki.net";

async function fetchHtml(url: string) {
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`Failed to fetch ${url}: ${response.statusText}`);
    }

    return await response.text();
}

async function listCharacters() {
    const url = `${TOUHOU_WIKI_BASE}/wiki/Category:Characters`;
    const html = await fetchHtml(url);
    const $ = cheerio.load(html);

    const characters: string[] = [];
    $("#mw-pages .mw-category-group li a").each((_, el) => {
        const name = $(el).text().trim();
        if (name) {
            characters.push(name);
        }
    });

    return characters;
}

async function searchCharacter(characterName: string) {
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

const server = new McpServer({
    name: "touhou-wiki-mcp-server",
    version: "1.0.0",
});

server.tool("list_characters", "Get a list of Touhou characters", async () => {
    const characters = await listCharacters();
    return {
        content: [
            {
                type: "text",
                text: JSON.stringify(
                    {
                        characters,
                        count: characters.length,
                    },
                    null,
                    2
                ),
            },
        ],
    };
});

server.tool(
    "search_character",
    "Search for a character on Touhou Wiki and return the URL if found",
    {
        characterName: z
            .string()
            .min(1, {
                message: "Enter character name",
            })
            .describe("The name of the character to search for"),
    },
    async ({ characterName }) => {
        const url = await searchCharacter(characterName);
        return {
            content: [
                {
                    type: "text",
                    text: JSON.stringify(
                        {
                            characterName,
                            found: Boolean(url),
                            url: url || null,
                        },
                        null,
                        2
                    ),
                },
            ],
        };
    }
);

async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error("Touhou Wiki MCP Server running on stdio");
}

main().catch((err: unknown) => {
    console.error("Fatal error:", err);
    process.exit(1);
});
