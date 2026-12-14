
import { NextResponse } from "next/server";
import { prisma } from "../../lib/prisma";
import { requireAuth } from "../../lib/require-auth";

export async function GET() {
  const auth = await requireAuth();
  const userId = auth.userId;

  if (!userId) return auth.response!;

  try {
    const workflows = await prisma.workflow.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(workflows);
  } catch (error) {
    console.error("İş akışları alınamadı:", error);

    return NextResponse.json(
      { error: "İş akışları alınamadı." },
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
      !body.name?.trim() ||
      !body.trigger?.trim() ||
      !body.action?.trim()
    ) {
      return NextResponse.json(
        { error: "İş akışı adı, tetikleyici ve işlem zorunludur." },
        { status: 400 }
      );
    }

    const workflow = await prisma.workflow.create({
      data: {
        name: body.name.trim(),
        description: body.description?.trim() || "",
        trigger: body.trigger.trim(),
        action: body.action.trim(),
        active: Boolean(body.active),
        userId,
      },
    });

    return NextResponse.json(workflow, { status: 201 });
  } catch (error) {
    console.error("İş akışı oluşturulamadı:", error);

    return NextResponse.json(
      { error: "İş akışı oluşturulamadı." },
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
        { error: "Geçerli iş akışı ID'si gerekli." },
        { status: 400 }
      );
    }

    const workflow = await prisma.workflow.update({
      where: {
        id: body.id,
        userId,
      },
      data: {
        ...(typeof body.active === "boolean"
          ? { active: body.active }
          : {}),
        ...(typeof body.runCount === "number"
          ? { runCount: body.runCount }
          : {}),
        ...(typeof body.name === "string"
          ? { name: body.name.trim() }
          : {}),
      },
    });

    return NextResponse.json(workflow);
  } catch (error) {
    console.error("İş akışı güncellenemedi:", error);

    return NextResponse.json(
      { error: "İş akışı güncellenemedi." },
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
        { error: "Geçerli iş akışı ID'si gerekli." },
        { status: 400 }
      );
    }

    await prisma.workflow.delete({
      where: {
        id,
        userId,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("İş akışı silinemedi:", error);

    return NextResponse.json(
      { error: "İş akışı silinemedi." },
      { status: 500 }
    );
  }
}
