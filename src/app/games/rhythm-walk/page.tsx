"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Timer, ArrowLeft, RefreshCw, Trophy, Footprints, Bird, Dog, Cat } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { GameResult } from "@/components/game/game-result";

// Game Config
const GAME_DURATION = 45;
const SPAWN_INTERVAL = 1500;
const RHYTHM_WINDOW = 1000; // Time allowed between steps

type GameItem = {
    id: number;
    type: "bird" | "dog" | "cat";
    x: number; // percent 0-100
    y: number; // percent 0-100
};

export default function RhythmWalkGame() {
    const [gameState, setGameState] = useState<"ready" | "playing" | "finished">("ready");
    const [score, setScore] = useState(0);
    const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
    const [lastStep, setLastStep] = useState<"left" | "right" | null>(null);
    const [lastStepTime, setLastStepTime] = useState(0);
    const [walkingSpeed, setWalkingSpeed] = useState(0); // 0-100
    const [items, setItems] = useState<GameItem[]>([]);

    // Refs for game loop
    const requestRef = useRef<number>(0);
    const lastSpawnTime = useRef<number>(0);

    // Start Game
    const startGame = () => {
        setGameState("playing");
        setScore(0);
        setTimeLeft(GAME_DURATION);
        setLastStep(null);
        setWalkingSpeed(0);
        setItems([]);
        lastSpawnTime.current = Date.now();
    };

    // Step Logic (Motor Task)
    const handleStep = (foot: "left" | "right") => {
        if (gameState !== "playing") return;

        const now = Date.now();

        // Rhythm Check
        if (lastStep && foot === lastStep) {
            // Stumbled (same foot twice)
            setWalkingSpeed(prev => Math.max(0, prev - 20));
            // Maybe visual feedback?
        } else {
            // Good step
            const timeDiff = now - lastStepTime;
            if (timeDiff < RHYTHM_WINDOW) {
                setWalkingSpeed(prev => Math.min(100, prev + 10));
            }
        }

        setLastStep(foot);
        setLastStepTime(now);
    };

    // Item Click Logic (Cognitive Task)
    const handleItemClick = (id: number, type: "bird" | "dog" | "cat") => {
        if (gameState !== "playing") return;

        if (type === "bird") {
            setScore(prev => prev + 20); // Bonus for cognitive task
            // Remove item
            setItems(prev => prev.filter(i => i.id !== id));
        } else {
            setScore(prev => Math.max(0, prev - 10)); // Penalty
            // Remove or shake item?
            setItems(prev => prev.filter(i => i.id !== id));
        }
    };

    // Game Loop
    useEffect(() => {
        if (gameState !== "playing") return;

        const loop = () => {
            const now = Date.now();

            // 1. Walking Decay
            if (now - lastStepTime > RHYTHM_WINDOW) {
                setWalkingSpeed(prev => Math.max(0, prev - 0.5));
            }

            // 2. Score from Walking
            if (walkingSpeed > 50) {
                setScore(prev => prev + 0.05); // Continuous points for walking well
            }

            // 3. Spawn Items
            if (now - lastSpawnTime.current > SPAWN_INTERVAL) {
                const type = Math.random() < 0.4 ? "bird" : (Math.random() < 0.5 ? "dog" : "cat");
                const newItem: GameItem = {
                    id: now,
                    type: type,
                    x: 10 + Math.random() * 80,
                    y: 10 + Math.random() * 60,
                };
                setItems(prev => [...prev, newItem]);
                lastSpawnTime.current = now;
            }

            requestRef.current = requestAnimationFrame(loop);
        };

        requestRef.current = requestAnimationFrame(loop);

        // Timer
        const timer = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    setGameState("finished");
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => {
            if (requestRef.current) cancelAnimationFrame(requestRef.current);
            clearInterval(timer);
        };
    }, [gameState, lastStepTime, walkingSpeed]);

    return (
        <div className="min-h-screen bg-blue-50 flex flex-col p-4 relative overflow-hidden">
            {/* Background Animation based on speed */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute bottom-0 w-full h-1/2 bg-green-100" />
                {/* Moving trees/clouds could be here */}
            </div>

            <header className="flex justify-between items-center mb-4 pt-4 relative z-10">
                <Link href="/">
                    <Button variant="ghost" size="icon" className="rounded-full bg-white/80">
                        <ArrowLeft className="w-6 h-6" />
                    </Button>
                </Link>
                <div className="flex items-center gap-4 bg-white/80 backdrop-blur-sm px-4 py-2 rounded-2xl border border-blue-200 shadow-sm">
                    <div className="flex items-center gap-2 text-primary font-bold">
                        <Timer className="w-5 h-5" />
                        <span className="text-xl w-12 text-center">{timeLeft}초</span>
                    </div>
                    <div className="w-px h-6 bg-border" />
                    <div className="flex items-center gap-2 text-accent font-bold text-yellow-600">
                        <Trophy className="w-5 h-5" />
                        <span className="text-xl">{Math.floor(score)}점</span>
                    </div>
                </div>
            </header>

            <main className="flex-1 flex flex-col items-center justify-center max-w-md mx-auto w-full relative z-10">
                {gameState === "ready" && (
                    <Card className="w-full p-6 text-center space-y-6">
                        <div className="text-6xl mb-4">👟🐦</div>
                        <h1 className="text-3xl font-bold text-blue-900">산책하며 콧노래</h1>
                        <p className="text-lg text-muted-foreground whitespace-pre-line">
                            두 발로 씩씩하게 걸으면서<br />
                            <b>"참새"</b>가 나타나면 인사해주세요!
                        </p>
                        <div className="flex justify-center gap-8 py-4 opacity-70">
                            <div className="flex flex-col items-center">
                                <Footprints className="w-12 h-12 text-blue-500 mb-2" />
                                <span className="text-sm font-bold">규칙적으로 걷기</span>
                            </div>
                            <div className="flex flex-col items-center">
                                <Bird className="w-12 h-12 text-orange-500 mb-2" />
                                <span className="text-sm font-bold">참새 터치하기</span>
                            </div>
                        </div>
                        <Button size="lg" className="w-full text-xl h-16 bg-blue-600 hover:bg-blue-700 animate-pulse" onClick={startGame}>
                            산책 시작
                        </Button>
                    </Card>
                )}

                {gameState === "playing" && (
                    <div className="w-full h-full flex flex-col justify-between pb-8">
                        {/* Game Area (Sky/Path) */}
                        <div className="flex-1 relative rounded-3xl bg-gradient-to-b from-blue-200 to-green-100 border-4 border-white shadow-inner overflow-hidden mb-6">
                            {/* Items */}
                            <AnimatePresence>
                                {items.map(item => (
                                    <motion.button
                                        key={item.id}
                                        initial={{ scale: 0, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        exit={{ scale: 0, opacity: 0 }}
                                        className="absolute p-4 drop-shadow-lg transition-transform hover:scale-110 active:scale-95"
                                        style={{ left: `${item.x}%`, top: `${item.y}%` }}
                                        onClick={() => handleItemClick(item.id, item.type)}
                                    >
                                        {item.type === "bird" && <Bird className="w-16 h-16 text-red-500 fill-current" />}
                                        {item.type === "dog" && <Dog className="w-16 h-16 text-brown-500 text-amber-700" />}
                                        {item.type === "cat" && <Cat className="w-16 h-16 text-gray-500" />}
                                    </motion.button>
                                ))}
                            </AnimatePresence>

                            {/* Speed Indicator */}
                            <div className="absolute bottom-4 right-4 bg-white/50 backdrop-blur px-3 py-1 rounded-full text-sm font-bold text-blue-800">
                                속도: {Math.floor(walkingSpeed)} km/h
                            </div>
                        </div>

                        {/* Foot Controls */}
                        <div className="grid grid-cols-2 gap-8 px-4">
                            <Button
                                className={cn(
                                    "h-32 rounded-3xl text-2xl font-black shadow-[0_10px_0_rgb(0,0,0,0.2)] active:shadow-none active:translate-y-[10px] transition-all",
                                    lastStep === "left" ? "bg-blue-300" : "bg-blue-500 hover:bg-blue-600"
                                )}
                                onClick={() => handleStep("left")}
                            >
                                <Footprints className="w-12 h-12 mr-2 -scale-x-100" />
                                왼발
                            </Button>
                            <Button
                                className={cn(
                                    "h-32 rounded-3xl text-2xl font-black shadow-[0_10px_0_rgb(0,0,0,0.2)] active:shadow-none active:translate-y-[10px] transition-all",
                                    lastStep === "right" ? "bg-blue-300" : "bg-blue-500 hover:bg-blue-600"
                                )}
                                onClick={() => handleStep("right")}
                            >
                                오른발
                                <Footprints className="w-12 h-12 ml-2" />
                            </Button>
                        </div>
                        <p className="text-center text-muted-foreground font-medium mt-4 animate-bounce">
                            하나~ 둘~ 하나~ 둘~ 박자를 맞춰보세요!
                        </p>
                    </div>
                )}

                {gameState === "finished" && (
                    <GameResult
                        score={Math.floor(score)}
                        gameId="rhythm-walk"
                        onReplay={startGame}
                        title="오늘의 산책 완료"
                    />
                )}
            </main>
        </div>
    );
}
