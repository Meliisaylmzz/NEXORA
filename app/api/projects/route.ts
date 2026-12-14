
import { NextResponse } from "next/server";
import { prisma } from "../../lib/prisma";
import { requireAuth } from "../../lib/require-auth";

export async function GET() {
  const auth = await requireAuth();
  const userId = auth.userId;

  if (!userId) {
    return auth.response!;
  }

  try {
    const projects = await prisma.project.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(projects);
  } catch (error) {
    console.error("Projeler alınamadı:", error);

    return NextResponse.json(
      { error: "Projeler alınamadı." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const auth = await requireAuth();
  const userId = auth.userId;

  if (!userId) {
    return auth.response!;
  }

  try {
    const body = await request.json();

    if (!body.name || typeof body.name !== "string") {
      return NextResponse.json(
        { error: "Proje adı zorunludur." },
        { status: 400 }
      );
    }

    const project = await prisma.project.create({
      data: {
        name: body.name.trim(),
        description: String(body.description ?? ""),
        client: String(body.client ?? "Belirtilmedi"),
        deadline: String(body.deadline ?? "Belirtilmedi"),
        status: String(body.status ?? "Planlandı"),
        progress: Number(body.progress ?? 0),
        color: String(body.color ?? "#6366f1"),
        userId,
      },
    });

    return NextResponse.json(project, { status: 201 });
  } catch (error) {
    console.error("Proje oluşturulamadı:", error);

    return NextResponse.json(
      { error: "Proje oluşturulamadı." },
      { status: 500 }
    );
  }
}
