import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
    try {
        const userId = request.headers.get("x-user-id");
        if (!userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // 1. Calculate Streak
        // Get all unique played dates
        const results = await prisma.gameResult.findMany({
            where: { userId },
            select: { playedAt: true },
            orderBy: { playedAt: "desc" },
        });

        const uniqueDays = new Set(
            results.map((r) => r.playedAt.toISOString().split("T")[0])
        );
        const streak = uniqueDays.size;

        // 2. Best Scores per Game (Manual Aggregation for stability)
        const allResults = await prisma.gameResult.findMany({
            where: { userId },
            select: { gameId: true, score: true }
        });

        // Convert to object map { "game-id": 100 }
        const bestScores: Record<string, number> = {};

        allResults.forEach(r => {
            if (!bestScores[r.gameId] || r.score > bestScores[r.gameId]) {
                bestScores[r.gameId] = r.score;
            }
        });

        // Calculate Brain Health
        const gameIds = Object.keys(bestScores);
        let totalBestScore = 0;
        gameIds.forEach(id => totalBestScore += bestScores[id]);

        const brainHealth = gameIds.length > 0 ? Math.floor(totalBestScore / gameIds.length) : 0;

        return NextResponse.json({
            streak,
            brainHealth,
            bestScores,
            recentActivity: results.length,
        });
    } catch (error) {
        console.error("Stats error:", error);
        return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
    }
}
