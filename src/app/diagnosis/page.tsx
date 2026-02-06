"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { VoiceTremor } from "@/components/diagnosis/voice-tremor";
import { EyeTracking } from "@/components/diagnosis/eye-tracking";
import { ReactionSpeed } from "@/components/diagnosis/reaction-speed";
import { ConversationPattern } from "@/components/diagnosis/conversation-pattern";
import { Activity, Eye, Mic, MessageSquare } from "lucide-react";
import { BottomNav } from "@/components/layout/bottom-nav";

export default function DiagnosisPage() {
    const [activeTab, setActiveTab] = useState<"voice" | "eye" | "reaction" | "conversation">("voice");

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            <div className="p-4 space-y-6">
                <header className="space-y-2">
                    <h1 className="text-2xl font-bold text-gray-900">자가 건강 진단</h1>
                    <p className="text-gray-500">
                        센서를 활용하여 간단한 건강 상태를 확인해보세요.
                    </p>
                </header>

                <div className="grid grid-cols-2 gap-2">
                    <Button
                        variant={activeTab === "voice" ? "default" : "outline"}
                        onClick={() => setActiveTab("voice")}
                        className="h-24 flex flex-col gap-2"
                    >
                        <Mic className="w-6 h-6" />
                        <span>목소리 진단</span>
                    </Button>
                    <Button
                        variant={activeTab === "eye" ? "default" : "outline"}
                        onClick={() => setActiveTab("eye")}
                        className="h-24 flex flex-col gap-2"
                    >
                        <Eye className="w-6 h-6" />
                        <span>동공/시선</span>
                    </Button>
                    <Button
                        variant={activeTab === "reaction" ? "default" : "outline"}
                        onClick={() => setActiveTab("reaction")}
                        className="h-24 flex flex-col gap-2"
                    >
                        <Activity className="w-6 h-6" />
                        <span>반응 속도</span>
                    </Button>
                    <Button
                        variant={activeTab === "conversation" ? "default" : "outline"}
                        onClick={() => setActiveTab("conversation")}
                        className="h-24 flex flex-col gap-2"
                    >
                        <MessageSquare className="w-6 h-6" />
                        <span>대화 패턴</span>
                    </Button>
                </div>

                <div className="mt-6">
                    {activeTab === "voice" && <VoiceTremor />}
                    {activeTab === "eye" && <EyeTracking />}
                    {activeTab === "reaction" && <ReactionSpeed />}
                    {activeTab === "conversation" && <ConversationPattern />}
                </div>
            </div>
            <BottomNav />
        </div>
    );
}
