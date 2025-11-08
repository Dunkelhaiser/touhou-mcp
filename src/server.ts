/** biome-ignore-all lint/suspicious/noConsole: temporary solution */
import process from "node:process";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import * as cheerio from "cheerio";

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

async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error("Touhou Wiki MCP Server running on stdio");
}

main().catch((err: unknown) => {
    console.error("Fatal error:", err);
    process.exit(1);
});
