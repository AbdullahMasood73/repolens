import { z } from "zod";
import { parseGitHubUrl } from "@/lib/github";

export const repositorySchema = z.object({
  githubUrl: z.string().url().refine((value) => {
    try { parseGitHubUrl(value); return true; } catch { return false; }
  }, "Enter a valid public GitHub repository URL."),
  branch: z.string().trim().max(200).optional()
});
