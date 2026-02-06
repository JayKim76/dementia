import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
    try {
        const userId = request.headers.get("x-user-id");
        if (!userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const profile = await prisma.profile.findUnique({
            where: { userId },
        });

        return NextResponse.json(profile || {});
    } catch (error) {
        console.error("Get profile error:", error);
        return NextResponse.json({ error: "Failed to fetch profile" }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const userId = request.headers.get("x-user-id");
        if (!userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { fontSize, soundEnabled, notificationsEnabled, gameSpeed } = body;

        const profile = await prisma.profile.upsert({
            where: { userId },
            update: {
                fontSize,
                soundEnabled,
                notificationsEnabled,
                gameSpeed,
            },
            create: {
                userId,
                fontSize,
                soundEnabled,
                notificationsEnabled,
                gameSpeed,
            },
        });

        return NextResponse.json(profile);
    } catch (error) {
        console.error("Update profile error:", error);
        return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
    }
}
