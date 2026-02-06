"use client";

import { useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type GameState = "idle" | "waiting" | "ready" | "result" | "early";

export function ReactionSpeed() {
    const [gameState, setGameState] = useState<GameState>("idle");
    const [time, setTime] = useState<number | null>(null);
    const startTimeRef = useRef<number>(0);
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);

    const startGame = () => {
        setGameState("waiting");
        setTime(null);
        const delay = Math.floor(Math.random() * 3000) + 2000; // 2-5 seconds
        timeoutRef.current = setTimeout(() => {
            setGameState("ready");
            startTimeRef.current = performance.now();
        }, delay);
    };

    const handleClick = () => {
        if (gameState === "waiting") {
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
            setGameState("early");
            return;
        }

        if (gameState === "ready") {
            const endTime = performance.now();
            const reactionTime = endTime - startTimeRef.current;
            setTime(Math.round(reactionTime));
            setGameState("result");
        }
    };

    const getMessage = () => {
        switch (gameState) {
            case "idle":
                return "테스트 시작 버튼을 누르세요.";
            case "waiting":
                return "초록색이 되면 화면을 터치하세요!";
            case "ready":
                return "지금 터치하세요!!!";
            case "result":
                return `${time}ms`;
            case "early":
                return "너무 빨라요! 초록색이 된 후에 터치하세요.";
            default:
                return "";
        }
    };

    const getBgColor = () => {
        switch (gameState) {
            case "waiting":
                return "bg-red-500 hover:bg-red-600";
            case "ready":
                return "bg-green-500 hover:bg-green-600";
            case "result":
                return "bg-blue-500 hover:bg-blue-600";
            case "early":
                return "bg-yellow-500 hover:bg-yellow-600";
            default:
                return "bg-primary hover:bg-primary/90";
        }
    };

    return (
        <Card className="w-full max-w-md mx-auto">
            <CardHeader>
                <CardTitle>반응 속도 테스트</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                <div
                    onClick={gameState === "waiting" || gameState === "ready" ? handleClick : undefined}
                    className={`h-48 rounded-lg flex items-center justify-center cursor-pointer transition-colors duration-200 ${getBgColor()}`}
                >
                    <p className="text-white text-xl font-bold font-mono">
                        {getMessage()}
                    </p>
                </div>

                <div className="flex justify-center">
                    {(gameState === "idle" || gameState === "result" || gameState === "early") && (
                        <Button onClick={startGame} size="lg" className="w-full">
                            {gameState === "idle" ? "테스트 시작" : "다시 시도"}
                        </Button>
                    )}
                </div>

                <div className="bg-gray-100 p-4 rounded-md">
                    <h4 className="text-sm font-semibold mb-2">당신의 결과</h4>
                    <p className="text-sm text-gray-600">
                        정상 범위: 200ms ~ 350ms <br />
                        주의 필요: 400ms 이상
                    </p>
                </div>
            </CardContent>
        </Card>
    );
}
