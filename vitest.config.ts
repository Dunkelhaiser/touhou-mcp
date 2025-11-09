import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
    test: {
        globals: true,
        environment: "happy-dom",
        setupFiles: [
            "./src/__tests__/setup.ts",
        ],
        coverage: {
            provider: "v8",
            reporter: [
                "json",
                "html",
            ],
            exclude: [
                "node_modules/",
                "src/__tests__/",
            ],
        },
    },
    resolve: {
        alias: {
            "@": path.resolve(__dirname, "./src"),
        },
    },
});
