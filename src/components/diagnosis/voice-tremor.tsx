"use client";

import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function VoiceTremor() {
    const [isRecording, setIsRecording] = useState(false);
    const [result, setResult] = useState<{ jitter: number; shimmer: number; score: number } | null>(null);
    const [status, setStatus] = useState<"idle" | "recording" | "analyzing" | "done">("idle");
    const audioContextRef = useRef<AudioContext | null>(null);
    const analyserRef = useRef<AnalyserNode | null>(null);
    const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
    const requestRef = useRef<number | null>(null);
    const pitchDataRef = useRef<number[]>([]);
    const ampDataRef = useRef<number[]>([]);

    const cleanup = () => {
        if (requestRef.current) cancelAnimationFrame(requestRef.current);
        if (sourceRef.current) {
            sourceRef.current.disconnect();
            sourceRef.current = null;
        }
        if (analyserRef.current) {
            analyserRef.current.disconnect();
            analyserRef.current = null;
        }
        if (audioContextRef.current) {
            audioContextRef.current.close();
            audioContextRef.current = null;
        }
    };

    const startRecording = async () => {
        try {
            cleanup();
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
            analyserRef.current = audioContextRef.current.createAnalyser();
            analyserRef.current.fftSize = 2048;

            sourceRef.current = audioContextRef.current.createMediaStreamSource(stream);
            sourceRef.current.connect(analyserRef.current);

            setIsRecording(true);
            setStatus("recording");
            setResult(null);
            pitchDataRef.current = [];
            ampDataRef.current = [];

            analyze();

            setTimeout(() => {
                stopRecording();
            }, 5000); // Record for 5 seconds
        } catch (err) {
            console.error("Error accessing microphone:", err);
            alert("마이크 접근 권한이 필요합니다.");
        }
    };

    const stopRecording = () => {
        setIsRecording(false);
        setStatus("analyzing");
        cleanup();
        calculateResults();
    };

    const autoCorrelate = (buffer: Float32Array, sampleRate: number) => {
        let size = buffer.length;
        let rms = 0;

        for (let i = 0; i < size; i++) {
            let val = buffer[i];
            rms += val * val;
        }
        rms = Math.sqrt(rms / size);
        if (rms < 0.01) return -1; // Not enough signal

        let r1 = 0, r2 = size - 1, thres = 0.2;
        for (let i = 0; i < size / 2; i++) {
            if (Math.abs(buffer[i]) < thres) { r1 = i; break; }
        }
        for (let i = 1; i < size / 2; i++) {
            if (Math.abs(buffer[size - i]) < thres) { r2 = size - i; break; }
        }

        buffer = buffer.slice(r1, r2);
        size = buffer.length;

        let c = new Array(size).fill(0);
        for (let i = 0; i < size; i++) {
            for (let j = 0; j < size - i; j++) {
                c[i] = c[i] + buffer[j] * buffer[j + i];
            }
        }

        let d = 0; while (c[d] > c[d + 1]) d++;
        let maxval = -1, maxpos = -1;
        for (let i = d; i < size; i++) {
            if (c[i] > maxval) {
                maxval = c[i];
                maxpos = i;
            }
        }
        let T0 = maxpos;

        return sampleRate / T0;
    };

    const analyze = () => {
        if (!analyserRef.current || !audioContextRef.current) return;

        const bufferLength = analyserRef.current.frequencyBinCount;
        const dataArray = new Float32Array(bufferLength);
        analyserRef.current.getFloatTimeDomainData(dataArray);

        // Calculate Amplitude (RMS)
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
            sum += dataArray[i] * dataArray[i];
        }
        const rms = Math.sqrt(sum / dataArray.length);
        ampDataRef.current.push(rms);

        // Calculate Pitch
        const pitch = autoCorrelate(dataArray, audioContextRef.current.sampleRate);
        if (pitch !== -1 && pitch > 80 && pitch < 300) { // Human voice range approx
            pitchDataRef.current.push(pitch);
        }

        requestRef.current = requestAnimationFrame(analyze);
    };

    const calculateResults = () => {
        // Jitter: Average absolute difference between consecutive periods divided by average period
        // Shimmer: Average absolute difference between consecutive amplitudes divided by average amplitude

        // Simple implementation for demo
        const pitches = pitchDataRef.current;
        const amps = ampDataRef.current;

        let jitter = 0;
        if (pitches.length > 1) {
            let sumDiff = 0;
            let sumPitch = 0;
            for (let i = 1; i < pitches.length; i++) {
                sumDiff += Math.abs(pitches[i] - pitches[i - 1]);
                sumPitch += pitches[i];
            }
            jitter = (sumDiff / (pitches.length - 1)) / (sumPitch / pitches.length) * 100;
        }

        let shimmer = 0;
        if (amps.length > 1) {
            let sumDiff = 0;
            let sumAmp = 0;
            for (let i = 1; i < amps.length; i++) {
                sumDiff += Math.abs(amps[i] - amps[i - 1]);
                sumAmp += amps[i];
            }
            shimmer = (sumDiff / (amps.length - 1)) / (sumAmp / amps.length) * 100;
        }

        // Heuristics for score (lower jitter/shimmer is better)
        // Normal Jitter < 1%, Normal Shimmer < 3-5% roughly (varies)

        let score = 100 - (jitter * 5 + shimmer * 2);
        if (score < 0) score = 0;
        if (score > 100) score = 100;

        setResult({
            jitter: parseFloat(jitter.toFixed(2)),
            shimmer: parseFloat(shimmer.toFixed(2)),
            score: Math.round(score)
        });
        setStatus("done");
    };

    return (
        <Card className="w-full max-w-md mx-auto">
            <CardHeader>
                <CardTitle>목소리 떨림 진단</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                <p className="text-sm text-gray-500">
                    5초간 "아~" 소리를 내면 목소리의 안정성을 분석합니다.
                </p>

                <div className="flex justify-center flex-col items-center gap-4">
                    <div className={`w-32 h-32 rounded-full flex items-center justify-center transition-all ${status === 'recording' ? 'bg-red-100 animate-pulse' : 'bg-gray-100'}`}>
                        {status === 'recording' && <span className="text-red-500 font-bold">녹음 중...</span>}
                        {status === 'analyzing' && <span className="text-blue-500 font-bold">분석 중...</span>}
                        {status === 'idle' && <span className="text-gray-400">대기</span>}
                        {status === 'done' && <span className="text-green-500 font-bold text-2xl">{result?.score}점</span>}
                    </div>

                    <Button
                        onClick={status === 'recording' ? stopRecording : startRecording}
                        disabled={status === 'analyzing'}
                        className="w-full"
                    >
                        {status === 'recording' ? "중단" : status === 'done' ? "다시 검사" : "검사 시작"}
                    </Button>

                    {status === 'done' && result && (
                        <div className="w-full bg-gray-50 p-4 rounded-lg space-y-2">
                            <div className="flex justify-between text-sm">
                                <span>주파수 변동(Jitter)</span>
                                <span className={result.jitter > 1.5 ? "text-red-500" : "text-green-600"}>{result.jitter}%</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span>진폭 변동(Shimmer)</span>
                                <span className={result.shimmer > 5 ? "text-red-500" : "text-green-600"}>{result.shimmer}%</span>
                            </div>
                            <p className="text-xs text-gray-400 mt-2">
                                * 일반적인 건강한 목소리는 Jitter 1% 미만, Shimmer 3.8% 미만입니다.
                                단, 스마트폰 마이크 성능과 주변 소음에 따라 결과가 달라질 수 있습니다.
                            </p>
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
