
import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { requireAuth } from "../../../lib/require-auth";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(
  request: Request,
  context: RouteContext
) {
  const auth = await requireAuth();

  if (!auth.userId) {
    return auth.response!;
  }

  try {
    const { id } = await context.params;
    const body = await request.json();

    const existingProject = await prisma.project.findFirst({
      where: {
        id,
        userId: auth.userId,
      },
    });

    if (!existingProject) {
      return NextResponse.json(
        { error: "Proje bulunamadı." },
        { status: 404 }
      );
    }

    const data: {
      name?: string;
      description?: string;
      client?: string;
      deadline?: string;
      status?: string;
      progress?: number;
      color?: string;
    } = {};

    if (body.name !== undefined) {
      if (
        typeof body.name !== "string" ||
        !body.name.trim()
      ) {
        return NextResponse.json(
          { error: "Proje adı boş olamaz." },
          { status: 400 }
        );
      }

      data.name = body.name.trim();
    }

    if (body.description !== undefined) {
      data.description = String(body.description);
    }

    if (body.client !== undefined) {
      data.client = String(body.client);
    }

    if (body.deadline !== undefined) {
      data.deadline = String(body.deadline);
    }

    if (body.status !== undefined) {
      data.status = String(body.status);
    }

    if (body.progress !== undefined) {
      const progress = Number(body.progress);

      if (!Number.isFinite(progress)) {
        return NextResponse.json(
          { error: "İlerleme değeri geçersiz." },
          { status: 400 }
        );
      }

      data.progress = Math.min(100, Math.max(0, progress));
    }

    if (body.color !== undefined) {
      data.color = String(body.color);
    }

    const project = await prisma.project.update({
      where: { id },
      data,
    });

    return NextResponse.json(project);
  } catch (error) {
    console.error("Proje güncellenemedi:", error);

    return NextResponse.json(
      { error: "Proje güncellenemedi." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: RouteContext
) {
  const auth = await requireAuth();

  if (!auth.userId) {
    return auth.response!;
  }

  try {
    const { id } = await context.params;

    const result = await prisma.project.deleteMany({
      where: {
        id,
        userId: auth.userId,
      },
    });

    if (result.count === 0) {
      return NextResponse.json(
        { error: "Proje bulunamadı." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Proje başarıyla silindi.",
    });
  } catch (error) {
    console.error("Proje silinemedi:", error);

    return NextResponse.json(
      { error: "Proje silinemedi." },
      { status: 500 }
    );
  }
}
