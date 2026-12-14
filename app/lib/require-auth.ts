import { NextResponse } from "next/server";
import { getSessionUserId } from "./auth";

export async function requireAuth() {
  const userId = await getSessionUserId();

  if (!userId) {
    return {
      userId: null,
      response: NextResponse.json(
        { error: "Bu işlem için giriş yapmalısın." },
        { status: 401 }
      ),
    };
  }

  return {
    userId,
    response: null,
  };
}