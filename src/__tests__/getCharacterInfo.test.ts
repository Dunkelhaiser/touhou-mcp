import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as utilsModule from "@/utils/utils.js";
import { getCharacterInfo } from "../tools/getCharacterInfo.js";
import * as searchCharacterModule from "../tools/searchCharacter.js";

describe("getCharacterInfo", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    afterEach(() => {
        vi.resetAllMocks();
    });

    it("should extract basic character information from infobox", async () => {
        vi.spyOn(searchCharacterModule, "searchCharacter").mockResolvedValueOnce({
            url: "https://en.touhouwiki.net/wiki/Reimu_Hakurei",
            characterName: "Reimu Hakurei",
        });

        const characterPageHtml = `
            <html>
                <body>
                    <h1 class="firstHeading">Reimu Hakurei</h1>
                    <table class="infobox">
                        <tr>
                            <th>Species</th>
                            <td>Human</td>
                        </tr>
                        <tr>
                            <th>Abilities</th>
                            <td>Flying<br/>Using spiritual powers</td>
                        </tr>
                        <tr>
                            <th>Occupation</th>
                            <td>Shrine Maiden</td>
                        </tr>
                        <tr>
                            <th>Age</th>
                            <td>Unknown</td>
                        </tr>
                        <tr>
                            <th>Residence</th>
                            <td>Hakurei Shrine</td>
                        </tr>
                    </table>
                    <div id="mw-content-text"></div>
                </body>
            </html>
        `;

        vi.spyOn(utilsModule, "fetchHtml").mockResolvedValueOnce(characterPageHtml);

        const result = await getCharacterInfo("Reimu Hakurei");

        expect(result.name).toBe("Reimu Hakurei");
        expect(result.species).toBe("Human");
        expect(result.abilities).toEqual([
            "Flying",
            "Using spiritual powers",
        ]);
        expect(result.occupation).toBe("Shrine Maiden");
        expect(result.age).toBe("Unknown");
        expect(result.residence).toBe("Hakurei Shrine");
    });

    it("should extract appearance section", async () => {
        vi.spyOn(searchCharacterModule, "searchCharacter").mockResolvedValueOnce({
            url: "https://en.touhouwiki.net/wiki/Reimu_Hakurei",
            characterName: "Reimu Hakurei",
        });

        const mockHtml = `
            <html>
                <body>
                    <h1 class="firstHeading">Reimu Hakurei</h1>
                    <table class="infobox"></table>
                    <div id="mw-content-text">
                        <h2><span class="mw-headline" id="Appearance">Appearance</span></h2>
                        <p>Reimu has long dark hair and red eyes. She wears a red and white shrine maiden outfit.</p>
                    </div>
                </body>
            </html>
        `;

        vi.spyOn(utilsModule, "fetchHtml").mockResolvedValueOnce(mockHtml);

        const result = await getCharacterInfo("Reimu Hakurei");

        expect(result.appearance).toBe(
            "Reimu has long dark hair and red eyes. She wears a red and white shrine maiden outfit."
        );
    });

    it("should extract personality section", async () => {
        vi.spyOn(searchCharacterModule, "searchCharacter").mockResolvedValueOnce({
            url: "https://en.touhouwiki.net/wiki/Reimu_Hakurei",
            characterName: "Reimu Hakurei",
        });

        const mockHtml = `
            <html>
                <body>
                    <h1 class="firstHeading">Reimu Hakurei</h1>
                    <table class="infobox"></table>
                    <div id="mw-content-text">
                        <h2><span class="mw-headline" id="Personality">Personality</span></h2>
                        <p>Reimu is generally optimistic and easygoing.</p>
                        <p>She can be somewhat lazy when it comes to shrine maintenance.</p>
                    </div>
                </body>
            </html>
        `;

        vi.spyOn(utilsModule, "fetchHtml").mockResolvedValueOnce(mockHtml);

        const result = await getCharacterInfo("Reimu Hakurei");

        expect(result.personality).toBe(
            "Reimu is generally optimistic and easygoing.\n\nShe can be somewhat lazy when it comes to shrine maintenance."
        );
    });

    it("should handle missing infobox fields", async () => {
        vi.spyOn(searchCharacterModule, "searchCharacter").mockResolvedValueOnce({
            url: "https://en.touhouwiki.net/wiki/Test_Character",
            characterName: "Test Character",
        });

        const mockHtml = `
            <html>
                <body>
                    <h1 class="firstHeading">Test Character</h1>
                    <table class="infobox">
                        <tr>
                            <th>Species</th>
                            <td>Human</td>
                        </tr>
                    </table>
                    <div id="mw-content-text"></div>
                </body>
            </html>
        `;

        vi.spyOn(utilsModule, "fetchHtml").mockResolvedValueOnce(mockHtml);

        const result = await getCharacterInfo("Test Character");

        expect(result.species).toBe("Human");
        expect(result.abilities).toBeUndefined();
        expect(result.occupation).toBeUndefined();
        expect(result.age).toBeUndefined();
        expect(result.residence).toBeUndefined();
    });

    it("should throw an error if character not found", async () => {
        vi.spyOn(searchCharacterModule, "searchCharacter").mockResolvedValueOnce(null);

        await expect(getCharacterInfo("Nonexistent")).rejects.toThrow('Character "Nonexistent" not found');
    });

    it("should split abilities correctly", async () => {
        vi.spyOn(searchCharacterModule, "searchCharacter").mockResolvedValueOnce({
            url: "https://en.touhouwiki.net/wiki/Yukari_Yakumo",
            characterName: "Yukari Yakumo",
        });

        const mockHtml = `
            <html>
                <body>
                    <h1 class="firstHeading">Yukari Yakumo</h1>
                    <table class="infobox">
                        <tr>
                            <th>Abilities</th>
                            <td>Manipulation of boundaries<br/>Floating in air<br/>Shikigami manipulation</td>
                        </tr>
                    </table>
                    <div id="mw-content-text"></div>
                </body>
            </html>
        `;

        vi.spyOn(utilsModule, "fetchHtml").mockResolvedValueOnce(mockHtml);

        const result = await getCharacterInfo("Yukari Yakumo");

        expect(result.abilities).toEqual([
            "Manipulation of boundaries",
            "Floating in air",
            "Shikigami manipulation",
        ]);
    });

    it("should collect multiple paragraphs in a section", async () => {
        vi.spyOn(searchCharacterModule, "searchCharacter").mockResolvedValueOnce({
            url: "https://en.touhouwiki.net/wiki/Test_Character",
            characterName: "Test Character",
        });

        const mockHtml = `
            <html>
                <body>
                    <h1 class="firstHeading">Test Character</h1>
                    <table class="infobox"></table>
                    <div id="mw-content-text">
                        <h2><span class="mw-headline" id="Appearance">Appearance</span></h2>
                        <p>First paragraph about appearance.</p>
                        <p>Second paragraph with more details.</p>
                        <p>Third paragraph describing outfit.</p>
                        <h2><span class="mw-headline" id="NextSection">Next Section</span></h2>
                    </div>
                </body>
            </html>
        `;

        vi.spyOn(utilsModule, "fetchHtml").mockResolvedValueOnce(mockHtml);

        const result = await getCharacterInfo("Test Character");

        expect(result.appearance).toBe(
            "First paragraph about appearance.\n\nSecond paragraph with more details.\n\nThird paragraph describing outfit."
        );
    });

    it("should include character URL in result", async () => {
        vi.spyOn(searchCharacterModule, "searchCharacter").mockResolvedValueOnce({
            url: "https://en.touhouwiki.net/wiki/Reimu_Hakurei",
            characterName: "Reimu Hakurei",
        });

        const mockHtml = `
            <html>
                <body>
                    <h1 class="firstHeading">Reimu Hakurei</h1>
                    <table class="infobox"></table>
                    <div id="mw-content-text"></div>
                </body>
            </html>
        `;

        vi.spyOn(utilsModule, "fetchHtml").mockResolvedValueOnce(mockHtml);

        const result = await getCharacterInfo("Reimu Hakurei");

        expect(result.url).toBe("https://en.touhouwiki.net/wiki/Reimu_Hakurei");
    });

    it("should handle abilities with line breaks", async () => {
        vi.spyOn(searchCharacterModule, "searchCharacter").mockResolvedValueOnce({
            url: "https://en.touhouwiki.net/wiki/Test_Character",
            characterName: "Test Character",
        });

        const mockHtml = `
            <html>
                <body>
                    <h1 class="firstHeading">Test Character</h1>
                    <table class="infobox">
                        <tr>
                            <th>Abilities</th>
                            <td>
                                Ability One<br/>
                                Ability Two<br/>
                                Ability Three
                            </td>
                        </tr>
                    </table>
                    <div id="mw-content-text"></div>
                </body>
            </html>
        `;

        vi.spyOn(utilsModule, "fetchHtml").mockResolvedValueOnce(mockHtml);

        const result = await getCharacterInfo("Test Character");

        expect(result.abilities).toEqual([
            "Ability One",
            "Ability Two",
            "Ability Three",
        ]);
    });

    it("should skip empty paragraphs in sections", async () => {
        vi.spyOn(searchCharacterModule, "searchCharacter").mockResolvedValueOnce({
            url: "https://en.touhouwiki.net/wiki/Test_Character",
            characterName: "Test Character",
        });

        const mockHtml = `
            <html>
                <body>
                    <h1 class="firstHeading">Test Character</h1>
                    <table class="infobox"></table>
                    <div id="mw-content-text">
                        <h2><span class="mw-headline" id="Personality">Personality</span></h2>
                        <p>First paragraph.</p>
                        <p></p>
                        <p>   </p>
                        <p>Second paragraph.</p>
                    </div>
                </body>
            </html>
        `;

        vi.spyOn(utilsModule, "fetchHtml").mockResolvedValueOnce(mockHtml);

        const result = await getCharacterInfo("Test Character");

        expect(result.personality).toBe("First paragraph.\n\n\n\n\n\nSecond paragraph.");
    });

    it("should extract personality from h3 section", async () => {
        vi.spyOn(searchCharacterModule, "searchCharacter").mockResolvedValueOnce({
            url: "https://en.touhouwiki.net/wiki/Test_Character",
            characterName: "Test Character",
        });

        const mockHtml = `
            <html>
                <body>
                    <h1 class="firstHeading">Test Character</h1>
                    <table class="infobox"></table>
                    <div id="mw-content-text">
                        <h2><span class="mw-headline" id="Background">Background</span></h2>
                        <h3><span class="mw-headline" id="Personality">Personality</span></h3>
                        <p>She is very cheerful and optimistic.</p>
                        <p>She loves to help others.</p>
                    </div>
                </body>
            </html>
        `;

        vi.spyOn(utilsModule, "fetchHtml").mockResolvedValueOnce(mockHtml);

        const result = await getCharacterInfo("Test Character");

        expect(result.personality).toBe("She is very cheerful and optimistic.\n\nShe loves to help others.");
    });

    it("should extract appearance from h3 section", async () => {
        vi.spyOn(searchCharacterModule, "searchCharacter").mockResolvedValueOnce({
            url: "https://en.touhouwiki.net/wiki/Test_Character",
            characterName: "Test Character",
        });

        const mockHtml = `
            <html>
                <body>
                    <h1 class="firstHeading">Test Character</h1>
                    <table class="infobox"></table>
                    <div id="mw-content-text">
                        <h2><span class="mw-headline" id="Design">Design</span></h2>
                        <h3><span class="mw-headline" id="Appearance">Appearance</span></h3>
                        <p>She has blue eyes and blonde hair.</p>
                        <p>She wears a traditional kimono.</p>
                    </div>
                </body>
            </html>
        `;

        vi.spyOn(utilsModule, "fetchHtml").mockResolvedValueOnce(mockHtml);

        const result = await getCharacterInfo("Test Character");

        expect(result.appearance).toBe("She has blue eyes and blonde hair.\n\nShe wears a traditional kimono.");
    });

    it("should combine appearance sections from both h2 and h3", async () => {
        vi.spyOn(searchCharacterModule, "searchCharacter").mockResolvedValueOnce({
            url: "https://en.touhouwiki.net/wiki/Test_Character",
            characterName: "Test Character",
        });

        const mockHtml = `
            <html>
                <body>
                    <h1 class="firstHeading">Test Character</h1>
                    <table class="infobox"></table>
                    <div id="mw-content-text">
                        <h2><span class="mw-headline" id="Appearance">Appearance</span></h2>
                        <p>First appearance description.</p>
                        <h2><span class="mw-headline" id="Other">Other Section</span></h2>
                        <h3><span class="mw-headline" id="Design">Design</span></h3>
                        <p>Design details here.</p>
                    </div>
                </body>
            </html>
        `;

        vi.spyOn(utilsModule, "fetchHtml").mockResolvedValueOnce(mockHtml);

        const result = await getCharacterInfo("Test Character");

        expect(result.appearance).toBe("First appearance description.\n\nDesign details here.");
    });

    it("should combine h2 and h3 sections with matching keywords", async () => {
        vi.spyOn(searchCharacterModule, "searchCharacter").mockResolvedValueOnce({
            url: "https://en.touhouwiki.net/wiki/Test_Character",
            characterName: "Test Character",
        });

        const mockHtml = `
            <html>
                <body>
                    <h1 class="firstHeading">Test Character</h1>
                    <table class="infobox"></table>
                    <div id="mw-content-text">
                        <h2><span class="mw-headline" id="Personality">Personality</span></h2>
                        <p>Main personality paragraph.</p>
                        <h3><span class="mw-headline" id="Personality_subsection">Personality subsection</span></h3>
                        <p>Additional personality details.</p>
                        <h2><span class="mw-headline" id="Other">Other</span></h2>
                    </div>
                </body>
            </html>
        `;

        vi.spyOn(utilsModule, "fetchHtml").mockResolvedValueOnce(mockHtml);

        const result = await getCharacterInfo("Test Character");

        expect(result.personality).toBe("Main personality paragraph.\n\nAdditional personality details.");
    });

    it("should extract basic relationships from dl structure", async () => {
        vi.spyOn(searchCharacterModule, "searchCharacter").mockResolvedValueOnce({
            url: "https://en.touhouwiki.net/wiki/Test_Character",
            characterName: "Test Character",
        });

        const mockHtml = `
            <html>
                <body>
                    <h1 class="firstHeading">Test Character</h1>
                    <table class="infobox"></table>
                    <div id="mw-content-text">
                        <h2><span class="mw-headline" id="Relationships">Relationships</span></h2>
                        <dl>
                            <dt><a href="/wiki/Reimu_Hakurei">Reimu Hakurei</a></dt>
                        </dl>
                        <p>They are good friends and often work together.</p>
                    </div>
                </body>
            </html>
        `;

        vi.spyOn(utilsModule, "fetchHtml").mockResolvedValueOnce(mockHtml);

        const result = await getCharacterInfo("Test Character");

        expect(result.relationships).toHaveLength(1);
        expect(result.relationships?.[0]).toEqual({
            character: "Reimu Hakurei",
            description: "They are good friends and often work together.",
        });
    });

    it("should extract nested relationships under h3 headings", async () => {
        vi.spyOn(searchCharacterModule, "searchCharacter").mockResolvedValueOnce({
            url: "https://en.touhouwiki.net/wiki/Test_Character",
            characterName: "Test Character",
        });

        const mockHtml = `
            <html>
                <body>
                    <h1 class="firstHeading">Test Character</h1>
                    <table class="infobox"></table>
                    <div id="mw-content-text">
                        <h2><span class="mw-headline" id="Relationships">Relationships</span></h2>
                        <h3><span class="mw-headline" id="Marisa_Kirisame">Marisa Kirisame</span></h3>
                        <dl>
                            <dt><a href="/wiki/Marisa_Kirisame">Marisa Kirisame</a></dt>
                        </dl>
                        <p>They met during an incident and became rivals.</p>
                        <p>They respect each other's abilities.</p>
                    </div>
                </body>
            </html>
        `;

        vi.spyOn(utilsModule, "fetchHtml").mockResolvedValueOnce(mockHtml);

        const result = await getCharacterInfo("Test Character");

        expect(result.relationships).toHaveLength(1);
        expect(result.relationships?.[0]).toEqual({
            character: "Marisa Kirisame",
            description: "They met during an incident and became rivals.\n\nThey respect each other's abilities.",
        });
    });

    it("should extract relationships under h3 with paragraph descriptions", async () => {
        vi.spyOn(searchCharacterModule, "searchCharacter").mockResolvedValueOnce({
            url: "https://en.touhouwiki.net/wiki/Test_Character",
            characterName: "Test Character",
        });

        const mockHtml = `
            <html>
                <body>
                    <h1 class="firstHeading">Test Character</h1>
                    <table class="infobox"></table>
                    <div id="mw-content-text">
                        <h2><span class="mw-headline" id="Relationships">Relationships</span></h2>
                        <h3><span class="mw-headline" id="Yukari_Yakumo">Yukari Yakumo</span></h3>
                        <p>She is mentored by Yukari in the art of boundary manipulation.</p>
                    </div>
                </body>
            </html>
        `;

        vi.spyOn(utilsModule, "fetchHtml").mockResolvedValueOnce(mockHtml);

        const result = await getCharacterInfo("Test Character");

        expect(result.relationships).toHaveLength(1);
        expect(result.relationships?.[0]).toEqual({
            character: "Yukari Yakumo",
            description: "She is mentored by Yukari in the art of boundary manipulation.",
        });
    });

    it("should handle multiple relationships with multiple characters in dl", async () => {
        vi.spyOn(searchCharacterModule, "searchCharacter").mockResolvedValueOnce({
            url: "https://en.touhouwiki.net/wiki/Test_Character",
            characterName: "Test Character",
        });

        const mockHtml = `
            <html>
                <body>
                    <h1 class="firstHeading">Test Character</h1>
                    <table class="infobox"></table>
                    <div id="mw-content-text">
                        <h2><span class="mw-headline" id="Relationships">Relationships</span></h2>
                        <dl>
                            <dt><a href="/wiki/Reimu_Hakurei">Reimu Hakurei</a></dt>
                        </dl>
                        <p>First relationship description.</p>
                        <dl>
                            <dt><a href="/wiki/Marisa_Kirisame">Marisa Kirisame</a></dt>
                        </dl>
                        <p>Second relationship description.</p>
                    </div>
                </body>
            </html>
        `;

        vi.spyOn(utilsModule, "fetchHtml").mockResolvedValueOnce(mockHtml);

        const result = await getCharacterInfo("Test Character");

        expect(result.relationships).toHaveLength(2);
        expect(result.relationships?.[0]).toEqual({
            character: "Reimu Hakurei",
            description: "First relationship description.",
        });
        expect(result.relationships?.[1]).toEqual({
            character: "Marisa Kirisame",
            description: "Second relationship description.",
        });
    });

    it("should combine multiple characters in same dl with 'and'", async () => {
        vi.spyOn(searchCharacterModule, "searchCharacter").mockResolvedValueOnce({
            url: "https://en.touhouwiki.net/wiki/Test_Character",
            characterName: "Test Character",
        });

        const mockHtml = `
            <html>
                <body>
                    <h1 class="firstHeading">Test Character</h1>
                    <table class="infobox"></table>
                    <div id="mw-content-text">
                        <h2><span class="mw-headline" id="Relationships">Relationships</span></h2>
                        <dl>
                            <dt><a href="/wiki/Reimu_Hakurei">Reimu Hakurei</a></dt>
                            <dt><a href="/wiki/Marisa_Kirisame">Marisa Kirisame</a></dt>
                        </dl>
                        <p>They often team up to solve incidents together.</p>
                    </div>
                </body>
            </html>
        `;

        vi.spyOn(utilsModule, "fetchHtml").mockResolvedValueOnce(mockHtml);

        const result = await getCharacterInfo("Test Character");

        expect(result.relationships).toHaveLength(1);
        expect(result.relationships?.[0]).toEqual({
            character: "Reimu Hakurei and Marisa Kirisame",
            description: "They often team up to solve incidents together.",
        });
    });

    it("should filter out category and file links from relationships", async () => {
        vi.spyOn(searchCharacterModule, "searchCharacter").mockResolvedValueOnce({
            url: "https://en.touhouwiki.net/wiki/Test_Character",
            characterName: "Test Character",
        });

        const mockHtml = `
            <html>
                <body>
                    <h1 class="firstHeading">Test Character</h1>
                    <table class="infobox"></table>
                    <div id="mw-content-text">
                        <h2><span class="mw-headline" id="Relationships">Relationships</span></h2>
                        <dl>
                            <dt><a href="/wiki/Category:Characters">Category</a></dt>
                            <dt><a href="/wiki/File:Image.png">Image</a></dt>
                            <dt><a href="/wiki/Reimu_Hakurei">Reimu Hakurei</a></dt>
                        </dl>
                        <p>Valid relationship description.</p>
                    </div>
                </body>
            </html>
        `;

        vi.spyOn(utilsModule, "fetchHtml").mockResolvedValueOnce(mockHtml);

        const result = await getCharacterInfo("Test Character");

        expect(result.relationships).toHaveLength(1);
        expect(result.relationships?.[0]).toEqual({
            character: "Reimu Hakurei",
            description: "Valid relationship description.",
        });
    });

    it("should handle relationships without links (plain text)", async () => {
        vi.spyOn(searchCharacterModule, "searchCharacter").mockResolvedValueOnce({
            url: "https://en.touhouwiki.net/wiki/Test_Character",
            characterName: "Test Character",
        });

        const mockHtml = `
            <html>
                <body>
                    <h1 class="firstHeading">Test Character</h1>
                    <table class="infobox"></table>
                    <div id="mw-content-text">
                        <h2><span class="mw-headline" id="Relationships">Relationships</span></h2>
                        <dl>
                            <dt>Unknown Character</dt>
                        </dl>
                        <p>This character has an mysterious connection.</p>
                    </div>
                </body>
            </html>
        `;

        vi.spyOn(utilsModule, "fetchHtml").mockResolvedValueOnce(mockHtml);

        const result = await getCharacterInfo("Test Character");

        expect(result.relationships).toHaveLength(1);
        expect(result.relationships?.[0]).toEqual({
            character: "Unknown Character",
            description: "This character has an mysterious connection.",
        });
    });

    it("should extract deeply nested relationships with h4 headings", async () => {
        vi.spyOn(searchCharacterModule, "searchCharacter").mockResolvedValueOnce({
            url: "https://en.touhouwiki.net/wiki/Test_Character",
            characterName: "Test Character",
        });

        const mockHtml = `
            <html>
                <body>
                    <h1 class="firstHeading">Test Character</h1>
                    <table class="infobox"></table>
                    <div id="mw-content-text">
                        <h2><span class="mw-headline" id="Relationships">Relationships</span></h2>
                        <h3><span class="mw-headline" id="Friends">Friends</span></h3>
                        <h4><span class="mw-headline" id="Sanae_Kochiya">Sanae Kochiya</span></h4>
                        <dl>
                            <dt><a href="/wiki/Sanae_Kochiya">Sanae Kochiya</a></dt>
                        </dl>
                        <p>They share a close friendship.</p>
                        <p>They often visit each other's shrines.</p>
                    </div>
                </body>
            </html>
        `;

        vi.spyOn(utilsModule, "fetchHtml").mockResolvedValueOnce(mockHtml);

        const result = await getCharacterInfo("Test Character");

        expect(result.relationships).toHaveLength(1);
        expect(result.relationships?.[0]).toEqual({
            character: "Sanae Kochiya",
            description: "They share a close friendship.\n\nThey often visit each other's shrines.",
        });
    });

    it("should handle relationships from h3 section name", async () => {
        vi.spyOn(searchCharacterModule, "searchCharacter").mockResolvedValueOnce({
            url: "https://en.touhouwiki.net/wiki/Test_Character",
            characterName: "Test Character",
        });

        const mockHtml = `
            <html>
                <body>
                    <h1 class="firstHeading">Test Character</h1>
                    <table class="infobox"></table>
                    <div id="mw-content-text">
                        <h2><span class="mw-headline" id="Relations">Relations</span></h2>
                        <dl>
                            <dt><a href="/wiki/Alice_Margatroid">Alice Margatroid</a></dt>
                        </dl>
                        <p>They collaborate on magical research.</p>
                    </div>
                </body>
            </html>
        `;

        vi.spyOn(utilsModule, "fetchHtml").mockResolvedValueOnce(mockHtml);

        const result = await getCharacterInfo("Test Character");

        expect(result.relationships).toHaveLength(1);
        expect(result.relationships?.[0]).toEqual({
            character: "Alice Margatroid",
            description: "They collaborate on magical research.",
        });
    });

    it("should return empty array when no relationships found", async () => {
        vi.spyOn(searchCharacterModule, "searchCharacter").mockResolvedValueOnce({
            url: "https://en.touhouwiki.net/wiki/Test_Character",
            characterName: "Test Character",
        });

        const mockHtml = `
            <html>
                <body>
                    <h1 class="firstHeading">Test Character</h1>
                    <table class="infobox"></table>
                    <div id="mw-content-text">
                        <h2><span class="mw-headline" id="Appearance">Appearance</span></h2>
                        <p>Some appearance text.</p>
                    </div>
                </body>
            </html>
        `;

        vi.spyOn(utilsModule, "fetchHtml").mockResolvedValueOnce(mockHtml);

        const result = await getCharacterInfo("Test Character");

        expect(result.relationships).toEqual([]);
    });
});
