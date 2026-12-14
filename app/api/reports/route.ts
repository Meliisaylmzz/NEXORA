import { NextResponse } from "next/server";
import { prisma } from "../../lib/prisma";
import { requireAuth } from "../../lib/require-auth";

export async function GET() {
  const auth = await requireAuth();
  const userId = auth.userId;

  if (!userId) return auth.response!;

  try {
    const reports = await prisma.report.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(reports);
  } catch (error) {
    console.error("Raporlar alınamadı:", error);
    return NextResponse.json(
      { error: "Raporlar alınamadı." },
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

    if (!body.title || !body.category || !body.period) {
      return NextResponse.json(
        { error: "Rapor başlığı, kategorisi ve dönemi gereklidir." },
        { status: 400 }
      );
    }

    const report = await prisma.report.create({
      data: {
        title: String(body.title),
        category: String(body.category),
        period: String(body.period),
        content: typeof body.content === "string" ? body.content : "",
        userId,
      },
    });

    return NextResponse.json(report, { status: 201 });
  } catch (error) {
    console.error("Rapor oluşturulamadı:", error);
    return NextResponse.json(
      { error: "Rapor oluşturulamadı." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const auth = await requireAuth();
  const userId = auth.userId;

  if (!userId) return auth.response!;

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "Silinecek raporun kimliği gerekli." },
        { status: 400 }
      );
    }

    await prisma.report.deleteMany({
      where: { id, userId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Rapor silinemedi:", error);
    return NextResponse.json(
      { error: "Rapor silinemedi." },
      { status: 500 }
    );
  }
}