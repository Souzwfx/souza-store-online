import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  // Rota temporária - Google OAuth a ser implementado depois
  // Por enquanto, redireciona para login normal
  return NextResponse.redirect("/entrar");
}