"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Timer, ArrowLeft, RefreshCw, Trophy, Sprout, Heart } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { GameResult } from "@/components/game/game-result";
import { api } from "@/lib/api";


// Game Config
const FLOWERS = ["🌹", "🌻", "🌷", "🌼", "🌺"]; // Rose, Sunflower, Tulip, Daisy, Hibiscus
const INITIAL_LIVES = 3;
// const SEQUENCE_INTERVAL = 2500; // Moving to state

export default function NBackGardenGame() {
    const [gameState, setGameState] = useState<"ready" | "playing" | "finished">("ready");
    const [score, setScore] = useState(0);
    const [lives, setLives] = useState(INITIAL_LIVES);
    const [sequence, setSequence] = useState<string[]>([]);
    const [currentFlower, setCurrentFlower] = useState<string | null>(null);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);
    const [userAnswered, setUserAnswered] = useState(false);
    const [sequenceInterval, setSequenceInterval] = useState(2500);

    useEffect(() => {
        api.getProfile().then(p => {
            const speed = p?.gameSpeed || "normal";
            if (speed === "slow") setSequenceInterval(3500);
            else if (speed === "fast") setSequenceInterval(2000);
            else setSequenceInterval(2500);
        });
    }, []);


    // Start Game
    const startGame = () => {
        setGameState("playing");
        setScore(0);
        setLives(INITIAL_LIVES);
        setSequence([]);
        setCurrentIndex(0);
        generateNextFlower();
    };

    // Generate Next Flower in Sequence
    const generateNextFlower = useCallback(() => {
        // 50% chance to match the 1-back item (if exists)
        // 50% chance to be random
        let nextFlower;
        const history = sequence; // closure trap, need to use state carefully or ref. 
        // Actually state updates are async, so better to pass as arg or use func update.
        // For simplicity in this logic block, let's assume we can determine the next item based on current state at call time? 
        // No, better to generate on the fly.

        setSequence(prevSeq => {
            const lastItem = prevSeq[prevSeq.length - 1];
            const shouldMatch = Math.random() < 0.4 && prevSeq.length > 0;

            if (shouldMatch && lastItem) {
                nextFlower = lastItem;
            } else {
                // Pick a random one, but try to avoid accidental match if we didn't intend it?
                // For simple 1-back, random is fine, user just needs to detect.
                nextFlower = FLOWERS[Math.floor(Math.random() * FLOWERS.length)];
            }

            setCurrentFlower(nextFlower);
            setFeedback(null);
            setUserAnswered(false);
            return [...prevSeq, nextFlower];
        });

    }, []);

    // Game Loop
    useEffect(() => {
        if (gameState !== "playing") return;

        const interval = setInterval(() => {
            // If user didn't answer and it was a match? Or just timeout?
            // For N-back, typically user only presses on Match. 
            // But for seniors, explicit O/X might be better. Let's use O/X.

            // Move to next flower
            if (lives <= 0) {
                setGameState("finished");
                clearInterval(interval);
                return;
            }

            generateNextFlower();
            setCurrentIndex(prev => prev + 1);

        }, sequenceInterval);

        return () => clearInterval(interval);
    }, [gameState, lives, generateNextFlower, sequenceInterval]);

    // Handle User Answer
    const handleAnswer = (isMatch: boolean) => {
        if (userAnswered || gameState !== "playing" || sequence.length < 2) return;

        // 1-back Logic: Compare current (last in sequence) with previous (2nd last)
        const current = sequence[sequence.length - 1];
        const previous = sequence[sequence.length - 2];
        const actuallyMatch = current === previous;

        setUserAnswered(true);

        if (isMatch === actuallyMatch) {
            // Correct
            setScore(prev => prev + 10);
            setFeedback("correct");
        } else {
            // Wrong
            setLives(prev => prev - 1);
            setFeedback("wrong");
            if (lives - 1 <= 0) setGameState("finished");
        }
    };

    return (
        <div className="min-h-screen bg-green-50 flex flex-col p-4 relative overflow-hidden">
            {/* Background */}
            <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
                {/* Pattern could go here */}
            </div>

            {/* Header */}
            <header className="flex justify-between items-center mb-6 pt-4 relative z-10">
                <Link href="/">
                    <Button variant="ghost" size="icon" className="rounded-full bg-white/80">
                        <ArrowLeft className="w-6 h-6" />
                    </Button>
                </Link>
                <div className="flex items-center gap-4 bg-white/80 backdrop-blur-sm px-4 py-2 rounded-2xl border border-green-200 shadow-sm">
                    <div className="flex items-center gap-2 text-red-500 font-bold">
                        <Heart className="w-5 h-5 fill-current" />
                        <span className="text-xl w-6 text-center">{lives}</span>
                    </div>
                    <div className="w-px h-6 bg-border" />
                    <div className="flex items-center gap-2 text-green-700 font-bold">
                        <Trophy className="w-5 h-5" />
                        <span className="text-xl">{score}점</span>
                    </div>
                </div>
            </header>

            <main className="flex-1 flex flex-col items-center justify-center max-w-md mx-auto w-full relative z-10">
                {gameState === "ready" && (
                    <Card className="w-full p-6 text-center space-y-6">
                        <div className="text-6xl mb-4">🌹🌻</div>
                        <h1 className="text-3xl font-bold text-green-800">꽃밭 가꾸기</h1>
                        <p className="text-lg text-muted-foreground whitespace-pre-line">
                            꽃들이 순서대로 피어납니다.<br />
                            <b>"방금 전"</b>에 핀 꽃과 같은지<br />
                            알려주세요!
                        </p>
                        <div className="flex justify-center gap-4 py-4 opacity-50">
                            <div className="text-center"><span className="text-4xl">🌹</span><br /><span className="text-xs">전</span></div>
                            <div className="text-center"><span className="text-4xl">🌹</span><br /><span className="text-xs">현재</span></div>
                            <div className="flex items-center text-xl font-bold text-primary">= 같다!</div>
                        </div>
                        <Button size="lg" className="w-full text-xl h-16 bg-green-600 hover:bg-green-700 animate-pulse" onClick={startGame}>
                            게임 시작
                        </Button>
                    </Card>
                )}

                {gameState === "playing" && (
                    <div className="w-full space-y-8 flex flex-col items-center">
                        {/* Flower Display */}
                        <div className="relative w-64 h-64 bg-white rounded-full flex items-center justify-center shadow-2xl border-4 border-green-100">
                            <AnimatePresence mode="wait">
                                {currentFlower && (
                                    <motion.div
                                        key={`${currentIndex}-${currentFlower}`}
                                        initial={{ scale: 0, opacity: 0, rotate: -45 }}
                                        animate={{ scale: 1.2, opacity: 1, rotate: 0 }}
                                        exit={{ scale: 0, opacity: 0 }}
                                        transition={{ type: "spring", stiffness: 200, damping: 20 }}
                                        className="text-9xl"
                                    >
                                        {currentFlower}
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* Feedback Overlay */}
                            <AnimatePresence>
                                {feedback === "correct" && (
                                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 flex items-center justify-center bg-green-500/20 rounded-full">
                                        <span className="text-6xl">⭕</span>
                                    </motion.div>
                                )}
                                {feedback === "wrong" && (
                                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 flex items-center justify-center bg-red-500/20 rounded-full">
                                        <span className="text-6xl">❌</span>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Progress Indicator (simple timeline) */}
                        <div className="flex gap-2 h-2">
                            {sequence.slice(-5).map((_, i) => (
                                <div key={i} className="w-2 h-2 rounded-full bg-green-300" />
                            ))}
                        </div>

                        {/* Controls */}
                        <div className="grid grid-cols-2 gap-6 w-full pt-8">
                            <Button
                                variant="secondary"
                                className="h-24 text-2xl rounded-3xl border-2 border-red-100 bg-red-50 hover:bg-red-100 text-red-600 space-y-1 flex-col"
                                onClick={() => handleAnswer(false)}
                                disabled={sequence.length < 2 || userAnswered}
                            >
                                <span>❌</span>
                                <span className="text-lg font-bold">달라요</span>
                            </Button>
                            <Button
                                className="h-24 text-2xl rounded-3xl bg-green-500 hover:bg-green-600 text-white space-y-1 flex-col shadow-lg shadow-green-500/30"
                                onClick={() => handleAnswer(true)}
                                disabled={sequence.length < 2 || userAnswered}
                            >
                                <span>⭕</span>
                                <span className="text-lg font-bold">같아요!</span>
                            </Button>
                        </div>
                    </div>
                )}



                {gameState === "finished" && (
                    <GameResult
                        score={score}
                        gameId="n-back-garden"
                        onReplay={startGame}
                        title="오늘의 수확량"
                    />
                )}
            </main>
        </div>
    );
}
