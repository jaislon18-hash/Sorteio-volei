import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const drafts = await prisma.draft.findMany({
      orderBy: { date: "desc" },
      include: {
        teams: {
          include: {
            players: true,
          },
        },
        reserves: true,
      },
    });
    return NextResponse.json(drafts);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch drafts" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { eventName, teams, reserves } = body;

    // teams is an array of { name, players: [] } where players are objects with id
    // reserves is an array of { id }

    const draft = await prisma.draft.create({
      data: {
        eventName: eventName || "Sorteio",
        teams: {
          create: teams.map((team: any) => ({
            name: team.name,
            players: {
              connect: team.players.map((p: any) => ({ id: p.id })),
            },
          })),
        },
        reserves: {
          connect: reserves.map((r: any) => ({ id: r.id })),
        },
      },
      include: {
        teams: {
          include: {
            players: true,
          },
        },
        reserves: true,
      },
    });

    return NextResponse.json(draft, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to create draft" }, { status: 500 });
  }
}
