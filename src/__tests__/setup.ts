import { beforeAll, vi } from "vitest";

beforeAll(() => {
    global.fetch = vi.fn();
});
