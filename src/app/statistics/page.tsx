"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BottomNav } from "@/components/layout/bottom-nav";
import { Trophy, Calendar, TrendingUp } from "lucide-react";
import { api } from "@/lib/api";

export default function StatisticsPage() {
    const [stats, setStats] = useState({
        streak: 0,
        brainHealth: 0,
        bestScores: {} as Record<string, number>
    });

    useEffect(() => {
        api.getStats().then(setStats);
    }, []);

    const bestScoreSpeed = stats.bestScores["speed-market"] || 0;
    const bestScoreGarden = stats.bestScores["n-back-garden"] || 0;
    // Add new games if UI needs them
    const bestScoreRhythm = stats.bestScores["rhythm-walk"] || 0;
    const bestScoreMemory = stats.bestScores["memory-puzzle"] || 0;

    return (
        <div className="min-h-screen bg-background pb-24">
            <header className="px-6 py-8">
                <h1 className="text-3xl font-bold text-foreground">나의 기록</h1>
                <p className="text-muted-foreground mt-2">꾸준한 두뇌 훈련이 기억력을 지킵니다!</p>
            </header>

            <main className="px-5 space-y-6">
                {/* Streak Card */}
                <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
                    <CardHeader className="flex flex-row items-center gap-4 pb-2">
                        <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center shadow-sm text-primary">
                            <Calendar className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-sm font-bold text-muted-foreground">누적 훈련일</p>
                            <p className="text-2xl font-black text-primary">{stats.streak}일째</p>
                        </div>
                    </CardHeader>
                    <CardContent>
                        {/* Simple Visual Calendar Streak (Mock) */}
                        <div className="flex justify-between mt-2">
                            {['월', '화', '수', '목', '금', '토', '일'].map((day, i) => (
                                <div key={day} className="flex flex-col items-center gap-1">
                                    <span className="text-xs text-muted-foreground">{day}</span>
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${i < 5 ? "bg-primary text-white" : "bg-muted text-muted-foreground"}`}>
                                        {i < 5 ? "✓" : ""}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Best Records */}
                <h2 className="text-xl font-bold text-foreground mt-8 ml-1 flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-yellow-500" /> 최고 기록
                </h2>

                <div className="grid grid-cols-2 gap-4">
                    <Card>
                        <CardHeader className="p-5 pb-2">
                            <p className="text-sm font-bold text-muted-foreground text-center">장터 과일</p>
                        </CardHeader>
                        <CardContent className="p-5 pt-0 text-center">
                            <p className="text-3xl font-black text-foreground">{bestScoreSpeed}<span className="text-base text-muted-foreground ml-1">점</span></p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="p-5 pb-2">
                            <p className="text-sm font-bold text-muted-foreground text-center">꽃밭 가꾸기</p>
                        </CardHeader>
                        <CardContent className="p-5 pt-0 text-center">
                            <p className="text-3xl font-black text-foreground">{bestScoreGarden}<span className="text-base text-muted-foreground ml-1">점</span></p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="p-5 pb-2">
                            <p className="text-sm font-bold text-muted-foreground text-center">산책 콧노래</p>
                        </CardHeader>
                        <CardContent className="p-5 pt-0 text-center">
                            <p className="text-3xl font-black text-foreground">{bestScoreRhythm}<span className="text-base text-muted-foreground ml-1">점</span></p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="p-5 pb-2">
                            <p className="text-sm font-bold text-muted-foreground text-center">추억 사진첩</p>
                        </CardHeader>
                        <CardContent className="p-5 pt-0 text-center">
                            <p className="text-3xl font-black text-foreground">{bestScoreMemory}<span className="text-base text-muted-foreground ml-1">점</span></p>
                        </CardContent>
                    </Card>
                </div>
            </main>

            <BottomNav />
        </div>
    );
}
