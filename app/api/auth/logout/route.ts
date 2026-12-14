import { NextResponse } from "next/server";
import { deleteSession } from "../../../lib/auth";

export async function POST() {
  try {
    await deleteSession();

    return NextResponse.json({
      success: true,
      message: "Oturum kapatıldı.",
    });
  } catch (error) {
    console.error("Çıkış hatası:", error);

    return NextResponse.json(
      { error: "Çıkış işlemi tamamlanamadı." },
      { status: 500 }
    );
  }
}