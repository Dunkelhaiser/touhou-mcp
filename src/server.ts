/** biome-ignore-all lint/suspicious/noConsole: temporary solution */

import process from "node:process";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

const server = new McpServer({
    name: "touhou-wiki-mcp-server",
    version: "1.0.0",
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
