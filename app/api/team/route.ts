
import { NextResponse } from "next/server";
import { prisma } from "../../lib/prisma";
import { requireAuth } from "../../lib/require-auth";

export async function GET() {
  const auth = await requireAuth();
  const userId = auth.userId;

  if (!userId) return auth.response!;

  try {
    const members = await prisma.teamMember.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(members);
  } catch (error) {
    console.error("Takım üyeleri alınamadı:", error);

    return NextResponse.json(
      { error: "Takım üyeleri alınamadı." },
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
      !body.email?.trim() ||
      !body.role?.trim()
    ) {
      return NextResponse.json(
        { error: "Ad, e-posta ve görev alanları zorunludur." },
        { status: 400 }
      );
    }

    const member = await prisma.teamMember.create({
      data: {
        name: body.name.trim(),
        email: body.email.trim(),
        role: body.role.trim(),
        department: body.department?.trim() || "Genel",
        status: body.status || "Aktif",
        userId,
      },
    });

    return NextResponse.json(member, { status: 201 });
  } catch (error) {
    console.error("Takım üyesi eklenemedi:", error);

    return NextResponse.json(
      { error: "Takım üyesi eklenemedi. E-posta daha önce eklenmiş olabilir." },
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
        { error: "Geçerli üye ID'si gerekli." },
        { status: 400 }
      );
    }

    await prisma.teamMember.delete({
      where: {
        id,
        userId,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Takım üyesi silinemedi:", error);

    return NextResponse.json(
      { error: "Takım üyesi silinemedi." },
      { status: 500 }
    );
  }
}
