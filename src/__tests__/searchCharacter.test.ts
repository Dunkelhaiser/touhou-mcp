import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { searchCharacter } from "../tools/searchCharacter.js";

describe("searchCharacter", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    afterEach(() => {
        vi.resetAllMocks();
    });

    it("should return character info when found and validated", async () => {
        const searchHtml = `
            <html>
                <head>
                    <link rel="canonical" href="https://en.touhouwiki.net/wiki/Reimu_Hakurei" />
                </head>
                <body>
                    <h1 class="firstHeading">Reimu Hakurei</h1>
                    <div class="mw-normal-catlinks">
                        <ul>
                            <li><a href="/wiki/Category:Characters">Characters</a></li>
                        </ul>
                    </div>
                </body>
            </html>
        `;

        (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
            ok: true,
            url: "https://en.touhouwiki.net/wiki/Reimu_Hakurei",
            text: async () => searchHtml,
        });

        const result = await searchCharacter("Reimu Hakurei");

        expect(result).toEqual({
            url: "https://en.touhouwiki.net/wiki/Reimu_Hakurei",
            characterName: "Reimu Hakurei",
        });
        expect(global.fetch).toHaveBeenCalledTimes(1);
    });

    it("should extract character name from URL", async () => {
        const searchHtml = `
            <html>
                <head>
                    <link rel="canonical" href="https://en.touhouwiki.net/wiki/Marisa_Kirisame" />
                </head>
                <body>
                    <h1 class="firstHeading">Marisa Kirisame</h1>
                    <div class="mw-normal-catlinks">
                        <ul>
                            <li><a href="/wiki/Category:Playable_Characters">Playable Characters</a></li>
                        </ul>
                    </div>
                </body>
            </html>
        `;

        (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
            ok: true,
            url: "https://en.touhouwiki.net/wiki/Marisa_Kirisame",
            text: async () => searchHtml,
        });

        const result = await searchCharacter("Marisa");

        expect(result).toEqual({
            url: "https://en.touhouwiki.net/wiki/Marisa_Kirisame",
            characterName: "Marisa Kirisame",
        });
    });

    it("should return null if canonical URL is not found", async () => {
        const searchHtml = `
            <html>
                <head>
                    <title>Search Results</title>
                </head>
                <body>
                    <h1 class="firstHeading">Search results</h1>
                </body>
            </html>
        `;

        (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
            ok: true,
            url: "https://en.touhouwiki.net/index.php?search=NonexistentCharacter",
            text: async () => searchHtml,
        });

        const result = await searchCharacter("NonexistentCharacter");

        expect(result).toBeNull();
        expect(global.fetch).toHaveBeenCalledTimes(1);
    });

    it("should return null if page is not in character category", async () => {
        const searchHtml = `
            <html>
                <head>
                    <link rel="canonical" href="https://en.touhouwiki.net/wiki/Some_Location" />
                </head>
            </html>
        `;

        const nonCharacterPageHtml = `
            <html>
                <body>
                    <div id="mw-normal-catlinks">
                        <ul>
                            <li><a href="/wiki/Category:Locations">Locations</a></li>
                            <li><a href="/wiki/Category:Places">Places</a></li>
                        </ul>
                    </div>
                </body>
            </html>
        `;

        (global.fetch as ReturnType<typeof vi.fn>)
            .mockResolvedValueOnce({
                ok: true,
                text: async () => searchHtml,
            })
            .mockResolvedValueOnce({
                ok: true,
                text: async () => nonCharacterPageHtml,
            });

        const result = await searchCharacter("Gensokyo");

        expect(result).toBeNull();
    });

    it("should validate category ending with ' Characters'", async () => {
        const searchHtml = `
            <html>
                <head>
                    <link rel="canonical" href="https://en.touhouwiki.net/wiki/Flandre_Scarlet" />
                </head>
                <body>
                    <h1 class="firstHeading">Flandre Scarlet</h1>
                    <div class="mw-normal-catlinks">
                        <ul>
                            <li><a href="/wiki/Category:Embodiment_of_Scarlet_Devil_Characters">Embodiment of Scarlet Devil Characters</a></li>
                        </ul>
                    </div>
                </body>
            </html>
        `;

        (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
            ok: true,
            url: "https://en.touhouwiki.net/wiki/Flandre_Scarlet",
            text: async () => searchHtml,
        });

        const result = await searchCharacter("Flandre Scarlet");

        expect(result).toEqual({
            url: "https://en.touhouwiki.net/wiki/Flandre_Scarlet",
            characterName: "Flandre Scarlet",
        });
    });

    it("should handle URL-encoded character names", async () => {
        const searchHtml = `
            <html>
                <head>
                    <link rel="canonical" href="https://en.touhouwiki.net/wiki/Yukari_Yakumo" />
                </head>
                <body>
                    <h1 class="firstHeading">Yukari Yakumo</h1>
                    <div class="mw-normal-catlinks">
                        <ul>
                            <li><a href="/wiki/Category:Characters">Characters</a></li>
                        </ul>
                    </div>
                </body>
            </html>
        `;

        (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
            ok: true,
            url: "https://en.touhouwiki.net/wiki/Yukari_Yakumo",
            text: async () => searchHtml,
        });

        const result = await searchCharacter("Yukari Yakumo");

        expect(result).toEqual({
            url: "https://en.touhouwiki.net/wiki/Yukari_Yakumo",
            characterName: "Yukari Yakumo",
        });
    });
});
