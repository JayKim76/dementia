"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Trophy, RefreshCw, Home, ArrowRight, Share2 } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";

interface GameResultProps {
    score: number;
    gameId: string;
    onReplay: () => void;
    title?: string;
}

export function GameResult({ score, gameId, onReplay, title = "게임 종료" }: GameResultProps) {
    const [isNewRecord, setIsNewRecord] = useState(false);

    useEffect(() => {
        // Save to local storage (Client-side cache for immediate UI feedback)
        const storageKey = `highScore_${gameId}`;
        const currentHigh = parseInt(localStorage.getItem(storageKey) || "0");

        if (score > currentHigh) {
            localStorage.setItem(storageKey, score.toString());
            setIsNewRecord(true);
        }

        // Save to Backend API
        api.saveGameResult(gameId, score);



    }, [score, gameId]);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
            <Card className="w-full max-w-sm p-8 text-center space-y-8 bg-white/95 shadow-2xl border-white/20 relative overflow-hidden">

                {/* Background Effects */}
                {isNewRecord && (
                    <div className="absolute inset-0 pointer-events-none">
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-gradient-to-b from-yellow-100/50 to-transparent" />
                    </div>
                )}

                <div className="relative z-10">
                    <motion.div
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: "spring", stiffness: 200, damping: 15 }}
                        className="inline-block p-4 rounded-full bg-yellow-100 mb-4 ring-4 ring-yellow-50 shadow-inner"
                    >
                        <Trophy className={cn("w-16 h-16", isNewRecord ? "text-yellow-600 animate-pulse" : "text-yellow-500")} />
                    </motion.div>

                    {isNewRecord && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="mb-2"
                        >
                            <span className="bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg animate-bounce">
                                🎉 신기록 달성! 🎉
                            </span>
                        </motion.div>
                    )}

                    <h2 className="text-2xl font-bold text-muted-foreground">{title}</h2>

                    <div className="mt-4 mb-8">
                        <span className="text-7xl font-black text-foreground tracking-tighter" style={{ fontVariantNumeric: "tabular-nums" }}>
                            {score}
                        </span>
                        <span className="text-xl text-muted-foreground ml-2">점</span>
                    </div>

                    <div className="space-y-3">
                        <Button size="lg" className="w-full h-16 text-xl rounded-2xl gap-2 shadow-lg shadow-primary/20" onClick={onReplay}>
                            <RefreshCw className="w-6 h-6" /> 다시 도전하기
                        </Button>

                        <div className="grid grid-cols-2 gap-3">
                            <Link href="/" className="w-full">
                                <Button variant="outline" size="lg" className="w-full h-14 rounded-2xl border-2">
                                    <Home className="w-5 h-5 mr-2" /> 홈으로
                                </Button>
                            </Link>
                            <Link href="/statistics" className="w-full">
                                <Button variant="secondary" size="lg" className="w-full h-14 rounded-2xl bg-muted hover:bg-muted/80">
                                    <ArrowRight className="w-5 h-5 mr-2" /> 기록 보기
                                </Button>
                            </Link>
                        </div>
                    </div>
                </div>
            </Card>
        </div>
    );
}
