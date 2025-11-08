import { z } from "zod";

export const characterNameSchema = z
    .string()
    .min(1, {
        message: "Enter character name",
    })
    .describe("The name of the character to search for");
