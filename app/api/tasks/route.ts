
import { NextResponse } from "next/server";
import { prisma } from "../../lib/prisma";
import { requireAuth } from "../../lib/require-auth";

export async function GET() {
  const auth = await requireAuth();
  const userId = auth.userId;

  if (!userId) return auth.response!;

  try {
    const tasks = await prisma.task.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(tasks);
  } catch (error) {
    console.error("Görevler alınamadı:", error);

    return NextResponse.json(
      { error: "Görevler alınamadı." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const auth = await requireAuth();
  const userId = auth.userId;

  if (!userId) return auth.response!;

  try {
    const body = await request.json();

    if (
      !body.title ||
      typeof body.title !== "string" ||
      !body.title.trim()
    ) {
      return NextResponse.json(
        { error: "Görev başlığı zorunludur." },
        { status: 400 }
      );
    }

    const task = await prisma.task.create({
      data: {
        title: body.title.trim(),
        project: body.project?.trim() || "Genel",
        description: body.description ?? "",
        priority: body.priority ?? "Orta",
        dueDate: body.dueDate ? new Date(body.dueDate) : null,
        userId,
      },
    });

    return NextResponse.json(task, { status: 201 });
  } catch (error) {
    console.error("Görev oluşturulamadı:", error);

    return NextResponse.json(
      { error: "Görev oluşturulamadı." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const auth = await requireAuth();
  const userId = auth.userId;

  if (!userId) return auth.response!;

  try {
    const body = await request.json();

    if (!body.id || typeof body.id !== "string") {
      return NextResponse.json(
        { error: "Geçerli görev ID'si gerekli." },
        { status: 400 }
      );
    }

    const task = await prisma.task.update({
      where: {
        id: body.id,
        userId,
      },
      data: {
        ...(typeof body.completed === "boolean"
          ? { completed: body.completed }
          : {}),
        ...(typeof body.title === "string"
          ? { title: body.title.trim() }
          : {}),
        ...(typeof body.priority === "string"
          ? { priority: body.priority }
          : {}),
      },
    });

    return NextResponse.json(task);
  } catch (error) {
    console.error("Görev güncellenemedi:", error);

    return NextResponse.json(
      { error: "Görev güncellenemedi." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const auth = await requireAuth();
  const userId = auth.userId;

  if (!userId) return auth.response!;

  try {
    const { id } = await request.json();

    if (!id || typeof id !== "string") {
      return NextResponse.json(
        { error: "Geçerli görev ID'si gerekli." },
        { status: 400 }
      );
    }

    await prisma.task.delete({
      where: {
        id,
        userId,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Görev silinemedi:", error);

    return NextResponse.json(
      { error: "Görev silinemedi." },
      { status: 500 }
    );
  }
}
