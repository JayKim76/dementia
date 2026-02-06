"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Trophy, HelpCircle, Image as ImageIcon, Check } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { GameResult } from "@/components/game/game-result";

// Game Config
// const IMAGE_URL = "https://picsum.photos/seed/memory/600/600"; // Random consistent image
// Using a more nostalgic/calm placeholder style if possible, but picsum is reliable.
// Let's use a specific keyword if supported or just seed.
const IMAGE_URL = "https://picsum.photos/seed/grandma/600/600";
const GRID_SIZE = 3;

export default function MemoryPuzzleGame() {
    const [gameState, setGameState] = useState<"ready" | "memorize" | "playing" | "finished">("ready");
    const [tiles, setTiles] = useState<number[]>([]);
    const [selectedTileIndex, setSelectedTileIndex] = useState<number | null>(null);
    const [moves, setMoves] = useState(0);
    const [score, setScore] = useState(1000);

    // Initial Setup
    const initGame = () => {
        setGameState("memorize");
        setScore(1000);
        setMoves(0);
        setSelectedTileIndex(null);
        // Correct order initially
        setTiles(Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, i) => i));

        // Show full image for 5 seconds then shuffle
        setTimeout(() => {
            shuffleTiles();
            setGameState("playing");
        }, 5000);
    };

    const shuffleTiles = () => {
        let newTiles = Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, i) => i);
        // Fisher-Yates shuffle
        for (let i = newTiles.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [newTiles[i], newTiles[j]] = [newTiles[j], newTiles[i]];
        }
        // Ensure not accidentally solved (unlikely but possible)
        setTiles(newTiles);
    };

    const handleTileClick = (index: number) => {
        if (gameState !== "playing") return;

        if (selectedTileIndex === null) {
            // Select first tile
            setSelectedTileIndex(index);
        } else {
            // Swap
            if (selectedTileIndex !== index) {
                const newTiles = [...tiles];
                [newTiles[selectedTileIndex], newTiles[index]] = [newTiles[index], newTiles[selectedTileIndex]];
                setTiles(newTiles);
                setMoves(prev => prev + 1);
                setScore(prev => Math.max(100, prev - 10));

                // Check win
                checkWin(newTiles);
            }
            setSelectedTileIndex(null);
        }
    };

    const checkWin = (currentTiles: number[]) => {
        const isSolved = currentTiles.every((val, index) => val === index);
        if (isSolved) {
            setTimeout(() => setGameState("finished"), 500);
        }
    };

    return (
        <div className="min-h-screen bg-stone-50 flex flex-col p-4 relative">
            <header className="flex justify-between items-center mb-6 pt-4">
                <Link href="/">
                    <Button variant="ghost" size="icon" className="rounded-full">
                        <ArrowLeft className="w-6 h-6" />
                    </Button>
                </Link>
                <div className="flex items-center gap-4 bg-white/50 backdrop-blur-sm px-4 py-2 rounded-2xl border border-stone-200">
                    <div className="flex items-center gap-2 text-stone-600 font-bold">
                        <ImageIcon className="w-5 h-5" />
                        <span className="text-xl">{moves}회 이동</span>
                    </div>
                </div>
            </header>

            <main className="flex-1 flex flex-col items-center justify-center max-w-md mx-auto w-full">
                {gameState === "ready" && (
                    <Card className="w-full p-6 text-center space-y-6 bg-white/80 backdrop-blur-xl border-stone-200">
                        <div className="text-6xl mb-4 grayscale opacity-80">🎞️</div>
                        <h1 className="text-3xl font-bold text-stone-800">추억의 사진첩</h1>
                        <p className="text-lg text-muted-foreground whitespace-pre-line">
                            오래된 사진이 뒤섞여 있습니다.<br />
                            처음 모습을 기억하고<br />
                            <b>제자리를 찾아주세요.</b>
                        </p>
                        <Button size="lg" className="w-full text-xl h-16 bg-stone-600 hover:bg-stone-700" onClick={initGame}>
                            사진첩 열기
                        </Button>
                    </Card>
                )}

                {gameState === "memorize" && (
                    <div className="space-y-4 text-center animate-in fade-in duration-700">
                        <p className="text-2xl font-bold text-stone-600 animate-pulse">
                            사진을 잘 기억해주세요!
                        </p>
                        <div className="w-80 h-80 rounded-2xl overflow-hidden shadow-2xl border-4 border-white mx-auto">
                            <img src={IMAGE_URL} alt="Memory" className="w-full h-full object-cover" />
                        </div>
                    </div>
                )}

                {gameState === "playing" && (
                    <div className="space-y-6">
                        <div className="w-80 h-80 grid grid-cols-3 grid-rows-3 gap-1 mx-auto bg-stone-200 p-1 rounded-xl shadow-inner">
                            {tiles.map((tileNumber, index) => {
                                const isSelected = selectedTileIndex === index;
                                const x = (tileNumber % GRID_SIZE) * 100 / (GRID_SIZE - 1);
                                const y = Math.floor(tileNumber / GRID_SIZE) * 100 / (GRID_SIZE - 1);

                                return (
                                    <motion.div
                                        key={index}
                                        layout
                                        onClick={() => handleTileClick(index)}
                                        className={cn(
                                            "relative cursor-pointer overflow-hidden rounded-md transition-all",
                                            isSelected ? "ring-4 ring-primary z-10 scale-105" : "hover:brightness-110"
                                        )}
                                        style={{
                                            backgroundImage: `url(${IMAGE_URL})`,
                                            backgroundSize: `${GRID_SIZE * 100}%`,
                                            backgroundPosition: `${x}% ${y}%`
                                        }}
                                    >
                                        {/* Number hint for seniors? Maybe too easy. Let's keep it clean or add if needed. */}
                                    </motion.div>
                                );
                            })}
                        </div>
                        <p className="text-center text-stone-500">
                            바꾸고 싶은 두 조각을 차례로 누르세요.
                        </p>
                    </div>
                )}

                {gameState === "finished" && (
                    <div className="space-y-6 w-full">
                        <Card className="p-6 bg-white/90 text-center space-y-4">
                            <h2 className="text-2xl font-bold text-stone-800">추억 복원 성공!</h2>
                            <div className="w-64 h-64 rounded-xl overflow-hidden shadow-lg mx-auto border-4 border-stone-100">
                                <img src={IMAGE_URL} alt="Restored Memory" className="w-full h-full object-cover" />
                            </div>
                            <p className="text-stone-600 italic">
                                "따뜻했던 그 시절이 생각나시나요?"
                            </p>
                        </Card>

                        <GameResult
                            score={score}
                            gameId="memory-puzzle"
                            onReplay={initGame}
                            title="사진첩 정리 완료"
                        />
                    </div>
                )}
            </main>
        </div>
    );
}
