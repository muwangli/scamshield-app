import { NextResponse } from "next/server";
import { readDb, updateDb } from "@/lib/store";

export async function GET() {
  const db = await readDb();
  return NextResponse.json({ templates: db.templates });
}

export async function PATCH(request: Request) {
  const body = (await request.json()) as {
    id?: string;
    title?: string;
    description?: string;
    subject?: string;
    body?: string;
    scriptNotes?: string;
  };

  if (!body.id) {
    return NextResponse.json({ error: "Template id is required." }, { status: 400 });
  }

  let updated = null as
    | Awaited<ReturnType<typeof updateDb>>["templates"][number]
    | null;

  await updateDb((db) => {
    const template = db.templates.find((t) => t.id === body.id);
    if (!template || !template.editable) return;
    if (typeof body.title === "string") template.title = body.title;
    if (typeof body.description === "string") template.description = body.description;
    if (typeof body.subject === "string") template.subject = body.subject;
    if (typeof body.body === "string") template.body = body.body;
    if (typeof body.scriptNotes === "string") template.scriptNotes = body.scriptNotes;
    updated = template;
  });

  if (!updated) {
    return NextResponse.json({ error: "Template not found." }, { status: 404 });
  }

  return NextResponse.json({ template: updated });
}
