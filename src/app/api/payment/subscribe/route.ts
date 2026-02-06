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
        const { plan } = body; // 'monthly' or 'yearly'

        // Mock Payment Processing Delay
        await new Promise((resolve) => setTimeout(resolve, 1500));

        // Calculate expiry date
        const now = new Date();
        const expiryDate = new Date(now);
        if (plan === 'yearly') {
            expiryDate.setFullYear(expiryDate.getFullYear() + 1);
        } else {
            expiryDate.setMonth(expiryDate.getMonth() + 1);
        }

        // Update User
        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: {
                subscriptionTier: "gold",
                subscriptionEndsAt: expiryDate,
            },
        });

        return NextResponse.json({
            success: true,
            tier: updatedUser.subscriptionTier,
            endsAt: updatedUser.subscriptionEndsAt
        });

    } catch (error: any) {
        console.error("Payment error:", error);
        return NextResponse.json({ error: error.message || "Payment failed on server" }, { status: 500 });
    }
}
