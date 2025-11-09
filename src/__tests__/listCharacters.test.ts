import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { listCharacters } from "@/tools/listCharacters.js";

describe("listCharacters", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    afterEach(() => {
        vi.resetAllMocks();
    });

    it("should return a list of characters from a single page", async () => {
        const mockHtml = `
            <html>
                <body>
                    <div id="mw-pages">
                        <div class="mw-category-group">
                            <ul>
                                <li><a href="/wiki/Reimu_Hakurei">Reimu Hakurei</a></li>
                                <li><a href="/wiki/Marisa_Kirisame">Marisa Kirisame</a></li>
                                <li><a href="/wiki/Sakuya_Izayoi">Sakuya Izayoi</a></li>
                            </ul>
                        </div>
                    </div>
                </body>
            </html>
        `;

        (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
            ok: true,
            text: async () => mockHtml,
        });

        const result = await listCharacters();

        expect(result).toEqual([
            "Reimu Hakurei",
            "Marisa Kirisame",
            "Sakuya Izayoi",
        ]);
        expect(global.fetch).toHaveBeenCalledTimes(1);
    });

    it("should filter out excluded prefixes", async () => {
        const mockHtml = `
            <html>
                <body>
                    <div id="mw-pages">
                        <div class="mw-category-group">
                            <ul>
                                <li><a href="/wiki/Reimu_Hakurei">Reimu Hakurei</a></li>
                                <li><a href="/wiki/User:TestUser">User:TestUser</a></li>
                                <li><a href="/wiki/Template:SomeTemplate">Template:SomeTemplate</a></li>
                                <li><a href="/wiki/Marisa_Kirisame">Marisa Kirisame</a></li>
                            </ul>
                        </div>
                    </div>
                </body>
            </html>
        `;

        (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
            ok: true,
            text: async () => mockHtml,
        });

        const result = await listCharacters();

        expect(result).toEqual([
            "Reimu Hakurei",
            "Marisa Kirisame",
        ]);
    });

    it("should handle pagination and follow next page links", async () => {
        const page1Html = `
            <html>
                <body>
                    <div id="mw-pages">
                        <div class="mw-category-group">
                            <ul>
                                <li><a href="/wiki/Reimu_Hakurei">Reimu Hakurei</a></li>
                            </ul>
                        </div>
                        <a href="/wiki/Category:Characters?pagefrom=M#mw-pages">next page</a>
                    </div>
                </body>
            </html>
        `;

        const page2Html = `
            <html>
                <body>
                    <div id="mw-pages">
                        <div class="mw-category-group">
                            <ul>
                                <li><a href="/wiki/Marisa_Kirisame">Marisa Kirisame</a></li>
                            </ul>
                        </div>
                    </div>
                </body>
            </html>
        `;

        (global.fetch as ReturnType<typeof vi.fn>)
            .mockResolvedValueOnce({
                ok: true,
                text: async () => page1Html,
            })
            .mockResolvedValueOnce({
                ok: true,
                text: async () => page2Html,
            });

        const result = await listCharacters();

        expect(result).toEqual([
            "Reimu Hakurei",
            "Marisa Kirisame",
        ]);
        expect(global.fetch).toHaveBeenCalledTimes(2);
    });

    it("should return an empty array if no characters are found", async () => {
        const mockHtml = `
            <html>
                <body>
                    <div id="mw-pages">
                        <div class="mw-content-ltr">
                            <ul></ul>
                        </div>
                    </div>
                </body>
            </html>
        `;

        (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
            ok: true,
            text: async () => mockHtml,
        });

        const result = await listCharacters();

        expect(result).toEqual([]);
    });

    it("should handle multiple ul elements in mw-content-ltr", async () => {
        const mockHtml = `
            <html>
                <body>
                    <div id="mw-pages">
                        <div class="mw-content-ltr">
                            <div class="mw-category-group">
                                <h3>A</h3>
                                <ul>
                                    <li><a href="/wiki/Alice_Margatroid">Alice Margatroid</a></li>
                                </ul>
                            </div>
                            <div class="mw-category-group">
                                <h3>R</h3>
                                <ul>
                                    <li><a href="/wiki/Reimu_Hakurei">Reimu Hakurei</a></li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </body>
            </html>
        `;

        (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
            ok: true,
            text: async () => mockHtml,
        });

        const result = await listCharacters();

        expect(result).toEqual([
            "Alice Margatroid",
            "Reimu Hakurei",
        ]);
    });
});
