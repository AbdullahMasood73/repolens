import { NextResponse } from "next/server";
import { parseGitHubUrl } from "@/lib/github";
import { requireUser } from "@/lib/supabase/server";
import { repositorySchema } from "@/lib/validators/repository";

export async function POST(request: Request) {
  try {
    const { supabase, user } = await requireUser();
    const input = repositorySchema.parse(await request.json());
    const { owner, repo } = parseGitHubUrl(input.githubUrl);
    const { data, error } = await supabase.from("repositories").insert({
      user_id: user.id, github_url: input.githubUrl, owner, repo, branch: input.branch || "", name: repo, status: "pending"
    }).select("id").single();
    if (error) throw error;
    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not create repository." }, { status: 400 });
  }
}
