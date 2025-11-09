import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fetchHtml, fetchHtmlWithUrl } from "@/utils/utils.js";

describe("fetchHtml", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    afterEach(() => {
        vi.resetAllMocks();
    });

    it("should fetch and return HTML content", async () => {
        const mockHtml = "<html><body>Test content</body></html>";

        (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
            ok: true,
            text: async () => mockHtml,
        });

        const result = await fetchHtml("https://example.com");

        expect(result).toBe(mockHtml);
        expect(global.fetch).toHaveBeenCalledWith("https://example.com");
    });

    it("should throw error when fetch fails", async () => {
        (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
            ok: false,
            status: 404,
            statusText: "Not Found",
        });

        await expect(fetchHtml("https://example.com/404")).rejects.toThrow(
            "Failed to fetch https://example.com/404: Not Found"
        );
    });

    it("should throw error when fetch returns 500", async () => {
        (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
            ok: false,
            status: 500,
            statusText: "Internal Server Error",
        });

        await expect(fetchHtml("https://example.com/error")).rejects.toThrow(
            "Failed to fetch https://example.com/error: Internal Server Error"
        );
    });
});

describe("fetchHtmlWithUrl", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    afterEach(() => {
        vi.resetAllMocks();
    });

    it("should fetch and return HTML content with final URL", async () => {
        const mockHtml = "<html><body>Test content</body></html>";
        const finalUrl = "https://example.com/final";

        (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
            ok: true,
            url: finalUrl,
            text: async () => mockHtml,
        });

        const result = await fetchHtmlWithUrl("https://example.com/redirect");

        expect(result).toEqual({
            html: mockHtml,
            finalUrl,
        });
        expect(global.fetch).toHaveBeenCalledWith("https://example.com/redirect");
    });

    it("should throw error when fetch fails", async () => {
        (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
            ok: false,
            status: 404,
            statusText: "Not Found",
        });

        await expect(fetchHtmlWithUrl("https://example.com/404")).rejects.toThrow(
            "Failed to fetch https://example.com/404: Not Found"
        );
    });

    it("should handle redirects with different final URL", async () => {
        const mockHtml = "<html><body>Redirected content</body></html>";
        const originalUrl = "https://en.touhouwiki.net/index.php?search=Reimu";
        const finalUrl = "https://en.touhouwiki.net/wiki/Reimu_Hakurei";

        (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
            ok: true,
            url: finalUrl,
            text: async () => mockHtml,
        });

        const result = await fetchHtmlWithUrl(originalUrl);

        expect(result.html).toBe(mockHtml);
        expect(result.finalUrl).toBe(finalUrl);
    });
});
