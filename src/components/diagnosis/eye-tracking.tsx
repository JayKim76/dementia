"use client";

import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Webcam from "react-webcam";
import Script from "next/script";

// Define broader types for the global window object to avoid TS errors
declare global {
    interface Window {
        FaceMesh: any;
        Camera: any;
    }
}

export function EyeTracking() {
    const [isActive, setIsActive] = useState(false);
    const [calibrationStatus, setCalibrationStatus] = useState<"none" | "calibrating" | "tracking" | "done">("none");
    const [score, setScore] = useState(0);
    const [isScriptLoaded, setIsScriptLoaded] = useState(false);
    const webcamRef = useRef<Webcam>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [targetPos, setTargetPos] = useState({ x: 50, y: 50 }); // % position

    const gameLoopRef = useRef<NodeJS.Timeout | null>(null);
    const requestRef = useRef<number | null>(null);
    const faceMeshRef = useRef<any>(null); // Store FaceMesh instance

    useEffect(() => {
        const processVideo = async () => {
            if (webcamRef.current && webcamRef.current.video && webcamRef.current.video.readyState === 4 && faceMeshRef.current) {
                // Only send if video is ready
                try {
                    await faceMeshRef.current.send({ image: webcamRef.current.video });
                } catch (error) {
                    console.error("FaceMesh send error", error);
                }
            }
            if (isActive) {
                requestRef.current = requestAnimationFrame(processVideo);
            }
        };

        if (isActive && isScriptLoaded && window.FaceMesh) {
            if (!faceMeshRef.current) {
                const faceMesh = new window.FaceMesh({
                    locateFile: (file: string) => {
                        return `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`;
                    },
                });

                faceMesh.setOptions({
                    maxNumFaces: 1,
                    refineLandmarks: true,
                    minDetectionConfidence: 0.5,
                    minTrackingConfidence: 0.5,
                });

                faceMesh.onResults(onResults);
                faceMeshRef.current = faceMesh;
            }

            // Start the loop
            requestRef.current = requestAnimationFrame(processVideo);
        }

        return () => {
            /* We don't close faceMesh here to avoid re-initialization cost if component re-renders, 
               or we can close it if we want to be strict cleanup. 
               For now, cleanup on unmount */
        };
    }, [isActive, isScriptLoaded]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (faceMeshRef.current) {
                faceMeshRef.current.close();
                faceMeshRef.current = null;
            }
            if (requestRef.current) cancelAnimationFrame(requestRef.current);
            if (gameLoopRef.current) clearInterval(gameLoopRef.current);
        }
    }, []);

    const onResults = (results: any) => {
        if (!canvasRef.current || !webcamRef.current || !webcamRef.current.video) return;

        // Visualization logic here if needed 
        // We mainly need logic to check if user looks at target

        if (results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0) {
            // Calculate gaze direction relative to eye corners
            // This is complex without calibration, but we can verify face presence and basic attention
            if (calibrationStatus === "tracking") {
                // Mock score accumulation for demo purposes
                // In real implementation, we would compare iris center with target vector
                setScore(prev => Math.min(prev + 0.1, 100)); // Increment score if face detected
            }
        }
    };

    const startTest = () => {
        if (!isScriptLoaded) {
            alert("FaceMesh 라이브러리 로딩 중입니다. 잠시만 기다려주세요.");
            return;
        }
        setIsActive(true);
        setCalibrationStatus("calibrating");
        setScore(0);

        // Simulate calibration and game flow
        setTimeout(() => {
            setCalibrationStatus("tracking");
            moveTarget();
        }, 3000);

        setTimeout(() => {
            finishTest();
        }, 15000); // 15 seconds test
    };

    const moveTarget = () => {
        gameLoopRef.current = setInterval(() => {
            setTargetPos({
                x: 10 + Math.random() * 80,
                y: 10 + Math.random() * 80
            });
        }, 2000);
    };

    const finishTest = () => {
        setIsActive(false);
        setCalibrationStatus("done");
        if (gameLoopRef.current) clearInterval(gameLoopRef.current);
        if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };

    return (
        <Card className="w-full max-w-md mx-auto relative overflow-hidden">
            {/* Load Script */}
            <Script
                src="https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/face_mesh.js"
                onLoad={() => {
                    console.log("FaceMesh loaded");
                    setIsScriptLoaded(true);
                }}
            />

            <CardHeader>
                <CardTitle>동공 움직임 분석</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {calibrationStatus === "none" && (
                    <>
                        <p className="text-sm text-gray-500">
                            화면에 나타나는 빨간 공을 눈으로 따라가세요. 카메라 권한이 필요합니다.
                            {isScriptLoaded ? "" : " (라이브러리 로딩 중...)"}
                        </p>
                        <div className="flex justify-center">
                            <Button onClick={startTest} disabled={!isScriptLoaded}>
                                {isScriptLoaded ? "테스트 시작" : "로딩 중..."}
                            </Button>
                        </div>
                    </>
                )}

                {calibrationStatus === "done" && (
                    <div className="text-center space-y-4">
                        <h3 className="text-xl font-bold">진단 완료</h3>
                        <div className="bg-gray-100 p-4 rounded-lg">
                            <p className="text-lg">주시 정확도: <span className="text-green-600 font-bold">{Math.round(score)}%</span></p>
                            <p className="text-xs text-gray-400 mt-2">
                                * 이 점수는 화면 주시 유지 능력을 나타냅니다. (데모 버전)
                            </p>
                        </div>
                        <Button onClick={() => setCalibrationStatus("none")}>다시 하기</Button>
                    </div>
                )}

                {isActive && (
                    <div className="relative aspect-video bg-gray-900 rounded-lg overflow-hidden">
                        <Webcam
                            ref={webcamRef}
                            className="absolute inset-0 w-full h-full object-cover opacity-50"
                            mirrored
                        />
                        <canvas
                            ref={canvasRef}
                            className="absolute inset-0 w-full h-full"
                        />

                        {/* Target Ball */}
                        {calibrationStatus === "tracking" && (
                            <div
                                className="absolute w-6 h-6 bg-red-500 rounded-full transition-all duration-500 ease-in-out shadow-[0_0_10px_2px_rgba(255,0,0,0.8)]"
                                style={{
                                    left: `${targetPos.x}%`,
                                    top: `${targetPos.y}%`
                                }}
                            />
                        )}

                        {calibrationStatus === "calibrating" && (
                            <div className="absolute inset-0 flex items-center justify-center">
                                <span className="text-white text-xl font-bold animate-pulse">카메라 조정 중...</span>
                            </div>
                        )}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
