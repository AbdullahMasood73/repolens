import { NextResponse } from "next/server";
import { indexRepository } from "@/lib/indexing";
import { requireUser } from "@/lib/supabase/server";

export const maxDuration = 300;
export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { user } = await requireUser();
    const { id } = await params;
    await indexRepository(id, user.id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Indexing failed." }, { status: 500 });
  }
}
