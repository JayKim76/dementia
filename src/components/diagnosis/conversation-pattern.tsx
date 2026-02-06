"use client";

import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const QUESTIONS = [
    "오늘 아침에 무엇을 드셨나요?",
    "가장 좋아하는 계절은 언제인가요?",
    "최근에 즐겁게 본 TV 프로그램이 있나요?",
    "어린 시절 살던 동네에 대해 이야기해주실 수 있나요?"
];

export function ConversationPattern() {
    const [step, setStep] = useState<"idle" | "asking" | "listening" | "processing" | "done">("idle");
    const [questionIndex, setQuestionIndex] = useState(0);
    const [transcript, setTranscript] = useState("");
    const [results, setResults] = useState<{ latency: number; wordCount: number }[]>([]);

    const recognitionRef = useRef<any>(null);
    const startTimeRef = useRef<number>(0);
    const latencyRef = useRef<number>(0);

    useEffect(() => {
        if (typeof window !== "undefined") {
            const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
            if (SpeechRecognition) {
                recognitionRef.current = new SpeechRecognition();
                recognitionRef.current.continuous = false;
                recognitionRef.current.lang = "ko-KR";
                recognitionRef.current.interimResults = false;

                recognitionRef.current.onstart = () => {
                    // Started listening
                };

                recognitionRef.current.onresult = (event: any) => {
                    const current = event.resultIndex;
                    const text = event.results[current][0].transcript;
                    setTranscript(text);
                };

                recognitionRef.current.onend = () => {
                    if (step === "listening") {
                        handleAnswerEnd();
                    }
                };
            }
        }
    }, [step]);

    const startTest = () => {
        setQuestionIndex(0);
        setResults([]);
        askQuestion(0);
    };

    const askQuestion = (index: number) => {
        setStep("asking");
        setTranscript("");

        // Simulate asking time (2 seconds reading time)
        setTimeout(() => {
            setStep("listening");
            startTimeRef.current = performance.now();
            if (recognitionRef.current) {
                try {
                    recognitionRef.current.start();
                } catch (e) {
                    console.error("Speech recognition error", e);
                }
            }
        }, 2000);
    };

    const handleAnswerEnd = () => {
        const endTime = performance.now();
        // Latency is roughly time from "listening" start to end, but simpler:
        // We assume user speaks immediately. If we wanted "Latency to First Word", we'd need interim results.
        // For now, let's just measure "Speech Duration" or "Response Action Time" roughly.
        // Let's assume latency is time until they START speaking? Without interim logic, hard to know.
        // We'll calculate total time for now as a proxy or just save word count.

        // wordCount
        const words = transcript.trim().split(/\s+/).length;
        // Mock latency (random for demo if real timestamp not perfect) 
        // or just calculate time taken to answer.
        const duration = endTime - startTimeRef.current;

        setResults(prev => [...prev, { latency: duration, wordCount: words }]);
        setStep("processing");

        setTimeout(() => {
            if (questionIndex < QUESTIONS.length - 1) {
                setQuestionIndex(prev => prev + 1);
                askQuestion(questionIndex + 1);
            } else {
                setStep("done");
            }
        }, 1000);
    };

    const stopListening = () => {
        if (recognitionRef.current) recognitionRef.current.stop();
        handleAnswerEnd(); // Force end
    };

    const getAverage = (key: "latency" | "wordCount") => {
        if (results.length === 0) return 0;
        const sum = results.reduce((acc, curr) => acc + curr[key], 0);
        return Math.round(sum / results.length);
    };

    return (
        <Card className="w-full max-w-md mx-auto">
            <CardHeader>
                <CardTitle>대화 패턴 분석</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                {step === "idle" && (
                    <div className="space-y-4">
                        <p className="text-sm text-gray-500">
                            AI의 질문에 답하며 대화를 진행합니다. 문장의 길이와 반응 속도를 분석합니다.
                        </p>
                        <div className="flex justify-center">
                            <Button onClick={startTest}>대화 시작</Button>
                        </div>
                    </div>
                )}

                {(step === "asking" || step === "listening" || step === "processing") && (
                    <div className="space-y-6 text-center">
                        <div className="bg-blue-50 p-4 rounded-lg">
                            <h3 className="font-bold text-lg mb-2">Q. {questionIndex + 1}</h3>
                            <p className="text-xl">{QUESTIONS[questionIndex]}</p>
                        </div>

                        <div className="h-24 flex items-center justify-center">
                            {step === "asking" && <span className="text-gray-400">질문하는 중...</span>}
                            {step === "listening" && (
                                <div className="space-y-2">
                                    <div className="text-red-500 font-bold animate-pulse">듣고 있습니다...</div>
                                    <p className="text-gray-900 font-medium">{transcript}</p>
                                    <Button size="sm" variant="secondary" onClick={stopListening}>답변 완료</Button>
                                </div>
                            )}
                            {step === "processing" && <span className="text-blue-500">분석 중...</span>}
                        </div>
                    </div>
                )}

                {step === "done" && (
                    <div className="space-y-4">
                        <h3 className="text-xl font-bold text-center">분석 결과</h3>
                        <div className="bg-gray-100 p-4 rounded-lg space-y-2">
                            <div className="flex justify-between">
                                <span>평균 응답 길이</span>
                                <span className="font-bold">{getAverage("wordCount")} 단어</span>
                            </div>
                            <div className="flex justify-between">
                                <span>총 소요 시간</span>
                                <span className="font-bold">{getAverage("latency")} ms</span>
                            </div>
                            <p className="text-xs text-gray-400 mt-2">
                                * 단답형 대화보다는 풍부한 어휘를 사용하는지 확인합니다.
                            </p>
                        </div>
                        <div className="flex justify-center">
                            <Button onClick={() => setStep("idle")}>다시 하기</Button>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
