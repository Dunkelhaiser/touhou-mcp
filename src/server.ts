/** biome-ignore-all lint/suspicious/noConsole: temporary solution */
import process from "node:process";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { getCharacterInfo } from "./tools/getCharacterInfo.js";
import { listCharacters } from "./tools/listCharacters.js";
import { searchCharacter } from "./tools/searchCharacter.js";
import { characterNameSchema } from "./utils/schemas.js";

const server = new McpServer({
    name: "touhou-wiki-mcp-server",
    version: "1.0.0",
});

server.registerTool(
    "list_characters",
    {
        description: "Get a list of Touhou characters from the Touhou Wiki",
        annotations: {
            title: "List characters",
            readOnlyHint: true,
            openWorldHint: true,
            idempotentHint: true,
        },
    },
    async () => {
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
    }
);

server.registerTool(
    "search_character",
    {
        description:
            "Search for a character on Touhou Wiki and return the URL if found. IMPORTANT: Always use the character's first name or full name (e.g., 'Reimu', 'Reimu Hakurei', or 'Hakurei Reimu'). Never search by surname only (e.g., just 'Hakurei') as it leads to disambiguation pages and incorrect results.",
        inputSchema: {
            characterName: characterNameSchema,
        },
        annotations: {
            title: "Search character",
            readOnlyHint: true,
            openWorldHint: true,
            idempotentHint: true,
        },
    },
    async ({ characterName }) => {
        const result = await searchCharacter(characterName);

        return {
            content: [
                {
                    type: "text",
                    text: JSON.stringify(
                        {
                            characterName: result?.characterName || null,
                            found: Boolean(result),
                            url: result?.url || null,
                        },
                        null,
                        2
                    ),
                },
            ],
        };
    }
);

server.registerTool(
    "get_character_info",
    {
        description:
            "Retrieve detailed information about a Touhou character from Touhou Wiki, including appearance, personality, relationships, abilities, and other details. IMPORTANT: Always use the character's first name or full name (e.g., 'Reimu', 'Reimu Hakurei', or 'Hakurei Reimu'). Never search by surname only (e.g., just 'Hakurei') as it leads to disambiguation pages and incorrect results.",
        inputSchema: {
            characterName: characterNameSchema,
        },
        annotations: {
            title: "Get character info",
            readOnlyHint: true,
            openWorldHint: true,
            idempotentHint: true,
        },
    },
    async ({ characterName }) => {
        const info = await getCharacterInfo(characterName);

        return {
            content: [
                {
                    type: "text",
                    text: JSON.stringify(info, null, 2),
                },
            ],
        };
    }
);

const main = async () => {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error("Touhou Wiki MCP Server running on stdio");
};

main().catch((err: unknown) => {
    console.error("Fatal error:", err);
    process.exit(1);
});
