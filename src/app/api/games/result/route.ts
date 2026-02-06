import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
    try {
        const userId = request.headers.get("x-user-id");
        if (!userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { gameId, score } = body;

        const result = await prisma.gameResult.create({
            data: {
                userId,
                gameId,
                score,
            },
        });

        return NextResponse.json(result);
    } catch (error) {
        console.error("Save result error:", error);
        return NextResponse.json({ error: "Failed to save result" }, { status: 500 });
    }
}

export async function GET(request: Request) {
    try {
        const userId = request.headers.get("x-user-id");
        const { searchParams } = new URL(request.url);
        const gameId = searchParams.get("gameId");

        if (!userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const where: any = { userId };
        if (gameId) where.gameId = gameId;

        const results = await prisma.gameResult.findMany({
            where,
            orderBy: { playedAt: "desc" },
            take: 20,
        });

        return NextResponse.json(results);
    } catch (error) {
        console.error("Get results error:", error);
        return NextResponse.json({ error: "Failed to fetch results" }, { status: 500 });
    }
}
