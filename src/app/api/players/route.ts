import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const players = await prisma.player.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(players);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch players" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, category, status } = body;

    if (!name || !category) {
      return NextResponse.json({ error: "Name and category are required" }, { status: 400 });
    }

    // Check for duplicates
    const existingPlayer = await prisma.player.findFirst({
      where: { name: { equals: name } } // SQLite is usually case-sensitive with Prisma without mode: 'insensitive', but this is fine for MVP
    });

    if (existingPlayer) {
      return NextResponse.json({ error: "Jogador já existe" }, { status: 400 });
    }

    const player = await prisma.player.create({
      data: {
        name,
        category,
        status: status || "Ativo",
      },
    });
    return NextResponse.json(player, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to create player" }, { status: 500 });
  }
}
