import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
    try {
        const { name } = await request.json().catch(() => ({ name: "익명" }));

        // Create new anonymous user
        const user = await prisma.user.create({
            data: {
                name: name || "손님",
            },
        });

        // Create default profile
        await prisma.profile.create({
            data: {
                userId: user.id,
            },
        });

        return NextResponse.json({
            ...user,
            subscriptionTier: user.subscriptionTier,
            subscriptionEndsAt: user.subscriptionEndsAt
        });
    } catch (error) {
        console.error("User init error:", error);
        return NextResponse.json({ error: "Failed to create user" }, { status: 500 });
    }
}
