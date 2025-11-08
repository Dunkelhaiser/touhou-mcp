import { z } from "zod";

export const characterNameSchema = z
    .string()
    .min(1, {
        message: "Enter character name",
    })
    .describe(
        "The name of the character to search for. Use the character's first name or full name. Do not search by surname only."
    );
