"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Timer, ArrowLeft, RefreshCw, Trophy, Heart } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { GameResult } from "@/components/game/game-result";
import { api } from "@/lib/api";


// Game Config
const ITEMS = ["🍎", "🍌", "🍇", "🍊", "🍓", "🍈", "🍑", "🍒"];
const INITIAL_TIME = 30;
const INITIAL_LIVES = 3;
// const EXPOSURE_TIME = 800; // Moving to state

export default function SpeedMarketGame() {
    const [gameState, setGameState] = useState<"ready" | "playing" | "finished">("ready");
    const [score, setScore] = useState(0);
    const [timeLeft, setTimeLeft] = useState(INITIAL_TIME);
    const [targetItem, setTargetItem] = useState<string | null>(null);
    const [gridItems, setGridItems] = useState<string[]>([]);
    const [isTargetVisible, setIsTargetVisible] = useState(false);
    const [message, setMessage] = useState<string | null>(null);
    const [exposureTime, setExposureTime] = useState(800);

    useEffect(() => {
        api.getProfile().then(p => {
            const speed = p?.gameSpeed || "normal";
            if (speed === "slow") setExposureTime(1200);
            else if (speed === "fast") setExposureTime(600);
            else setExposureTime(800);
        });
    }, []);


    // Start Game
    const startGame = () => {
        setGameState("playing");
        setScore(0);
        setTimeLeft(INITIAL_TIME);
        startRound();
    };

    // Start Round: Pick target & fill grid
    const startRound = useCallback(() => {
        setMessage(null);
        const newTarget = ITEMS[Math.floor(Math.random() * ITEMS.length)];
        setTargetItem(newTarget);
        setIsTargetVisible(true);

        // Hide target after EXPOSURE_TIME
        setTimeout(() => {
            setIsTargetVisible(false);
        }, exposureTime);

        // Generate Grid (Target + Distractors)
        const gridSize = 4;
        const distractors = Array(gridSize - 1)
            .fill(null)
            .map(() => ITEMS[Math.floor(Math.random() * ITEMS.length)]);

        // Ensure at least one distractor isn't the target (simple logic)
        // Ideally ensure distractors != target, but for simple fun repeats are okay except exact clones

        const newGrid = [...distractors, newTarget].sort(() => Math.random() - 0.5);
        setGridItems(newGrid);
    }, [exposureTime]);

    // Handle Item Click
    const handleItemClick = (item: string) => {
        if (gameState !== "playing") return;

        if (item === targetItem) {
            // Success
            setScore((prev) => prev + 10);
            setMessage("정답! 🎉");
            setTimeout(startRound, 500);
        } else {
            // Fail
            setScore((prev) => Math.max(0, prev - 5));
            setMessage("아이고, 다시 찾아보세요!");
            // Don't restart round, let them try again or penalize time? 
            // For simple feedback, just show message.
        }
    };

    // Timer
    useEffect(() => {
        if (gameState !== "playing") return;

        const timer = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    clearInterval(timer);
                    setGameState("finished");
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [gameState]);

    return (
        <div className="min-h-screen bg-background flex flex-col p-4 relative overflow-hidden">
            {/* Background decoration */}
            <div className="absolute top-0 left-0 w-full h-32 bg-primary/10 -z-10 rounded-b-[3rem]" />

            {/* Header */}
            <header className="flex justify-between items-center mb-8 pt-4">
                <Link href="/">
                    <Button variant="ghost" size="icon" className="rounded-full">
                        <ArrowLeft className="w-6 h-6" />
                    </Button>
                </Link>
                <div className="flex items-center gap-4 bg-white/50 backdrop-blur-sm px-4 py-2 rounded-2xl border border-white/50 shadow-sm">
                    <div className="flex items-center gap-2 text-primary font-bold">
                        <Timer className="w-5 h-5" />
                        <span className="text-xl w-12 text-center">{timeLeft}초</span>
                    </div>
                    <div className="w-px h-6 bg-border" />
                    <div className="flex items-center gap-2 text-accent font-bold text-yellow-600">
                        <Trophy className="w-5 h-5" />
                        <span className="text-xl">{score}점</span>
                    </div>
                </div>
            </header>

            <main className="flex-1 flex flex-col items-center justify-center max-w-md mx-auto w-full">
                {gameState === "ready" && (
                    <Card className="w-full p-6 text-center space-y-6">
                        <div className="text-6xl mb-4">🍎🍌</div>
                        <h1 className="text-3xl font-bold text-foreground">장터 과일 찾기</h1>
                        <p className="text-lg text-muted-foreground whitespace-pre-line">
                            화면 중앙에 <b>'반짝'</b> 하고 나타나는 <br />
                            과일을 기억했다가 찾아주세요!
                        </p>
                        <Button size="lg" className="w-full text-xl h-16 animate-pulse" onClick={startGame}>
                            게임 시작
                        </Button>
                    </Card>
                )}

                {gameState === "playing" && (
                    <div className="w-full space-y-8">
                        {/* Target Display Area */}
                        <div className="h-40 flex flex-col items-center justify-center relative">
                            <p className="text-muted-foreground mb-4 text-lg font-medium">
                                {isTargetVisible ? "이 과일을 잘 보세요!" : "어떤 과일이었을까요?"}
                            </p>
                            <AnimatePresence mode="wait">
                                {isTargetVisible ? (
                                    <motion.div
                                        key="target"
                                        initial={{ scale: 0.5, opacity: 0 }}
                                        animate={{ scale: 1.2, opacity: 1 }}
                                        exit={{ scale: 0.5, opacity: 0 }}
                                        className="text-8xl filter drop-shadow-xl"
                                    >
                                        {targetItem}
                                    </motion.div>
                                ) : (
                                    <motion.div
                                        key="question"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        className="w-32 h-32 rounded-3xl bg-muted border-2 border-dashed border-muted-foreground/30 flex items-center justify-center"
                                    >
                                        <span className="text-4xl text-muted-foreground/50">?</span>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Feedback Message */}
                        <div className="h-8 text-center">
                            {message && (
                                <motion.span
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="text-xl font-bold text-primary"
                                >
                                    {message}
                                </motion.span>
                            )}
                        </div>

                        {/* Choice Grid */}
                        <div className="grid grid-cols-2 gap-4">
                            {gridItems.map((item, index) => (
                                <Button
                                    key={`${item}-${index}`}
                                    variant="outline"
                                    className="h-32 text-6xl rounded-3xl bg-white border-2 hover:border-primary hover:bg-primary/5 transition-all shadow-sm"
                                    onClick={() => handleItemClick(item)}
                                    disabled={isTargetVisible}
                                >
                                    {item}
                                </Button>
                            ))}
                        </div>
                    </div>
                )}



                {gameState === "finished" && (
                    <GameResult
                        score={score}
                        gameId="speed-market"
                        onReplay={startGame}
                        title="오늘의 장터 기록"
                    />
                )}
            </main>
        </div>
    );
}
