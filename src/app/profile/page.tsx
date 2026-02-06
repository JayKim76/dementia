"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { BottomNav } from "@/components/layout/bottom-nav";
import { User, Volume2, Type, Bell, LogOut, ChevronRight, Gauge } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import Link from "next/link";
import { api } from "@/lib/api";

export default function ProfilePage() {
    const [profile, setProfile] = useState({
        fontSize: "medium",
        soundEnabled: true,
        notificationsEnabled: true,
        gameSpeed: "normal",
        subscriptionTier: "free"
    });

    useEffect(() => {
        api.initUser().then(() => {
            return api.getProfile();
        }).then(data => {
            if (data && typeof data.soundEnabled !== 'undefined') {
                setProfile(prev => ({ ...prev, ...data }));
            }
        });
    }, []);

    const updateProfile = async (updates: Partial<typeof profile>) => {
        const newProfile = { ...profile, ...updates };
        setProfile(newProfile);
        await api.saveProfile(newProfile);
    };

    return (
        <div className="min-h-screen bg-background pb-24">
            <header className="px-6 py-8 bg-primary/5">
                <div className="flex items-center gap-4">
                    <div className="w-20 h-20 rounded-full bg-white border-4 border-white shadow-md flex items-center justify-center overflow-hidden">
                        <User className="w-10 h-10 text-muted-foreground" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-foreground">김철수님</h1>
                        <span className={`inline-block text-sm font-bold px-3 py-1 rounded-full mt-1 ${profile.subscriptionTier === 'gold' ? 'bg-yellow-500 text-white' : 'bg-muted text-muted-foreground'}`}>
                            {profile.subscriptionTier === 'gold' ? '골드 회원' : '무료 회원'}
                        </span>
                        {profile.subscriptionTier !== 'gold' && (
                            <Link href="/subscription">
                                <Button size="sm" variant="link" className="text-primary p-0 h-auto ml-2 font-bold">
                                    업그레이드 &gt;
                                </Button>
                            </Link>
                        )}
                    </div>
                </div>
            </header>

            <main className="px-5 space-y-6 mt-6">

                {/* Settings Group */}
                <section className="space-y-4">
                    <h2 className="text-lg font-bold text-muted-foreground ml-2">설정</h2>

                    <Card>
                        <CardContent className="p-0">
                            <SettingItem
                                icon={Type}
                                label="글자 크기"
                                value={profile.fontSize === "large" ? "크게" : "보통"}
                                onClick={() => updateProfile({ fontSize: profile.fontSize === "large" ? "medium" : "large" })}
                            />
                            <div className="h-px bg-border mx-4" />
                            <SettingItem
                                icon={Gauge}
                                label="게임 속도"
                                value={
                                    profile.gameSpeed === "slow" ? "느림" :
                                        profile.gameSpeed === "fast" ? "빠름" : "보통"
                                }
                                onClick={() => {
                                    const next = profile.gameSpeed === "slow" ? "normal" :
                                        profile.gameSpeed === "normal" ? "fast" : "slow";
                                    updateProfile({ gameSpeed: next });
                                }}
                            />
                            <div className="h-px bg-border mx-4" />
                            <SettingItem
                                icon={Volume2}
                                label="효과음"
                                toggle
                                checked={profile.soundEnabled}
                                onCheckedChange={(c) => updateProfile({ soundEnabled: c })}
                            />
                            <div className="h-px bg-border mx-4" />
                            <SettingItem
                                icon={Bell}
                                label="매일 알림 받기"
                                toggle
                                checked={profile.notificationsEnabled}
                                onCheckedChange={(c) => updateProfile({ notificationsEnabled: c })}
                            />
                        </CardContent>
                    </Card>
                </section>

                {/* Account Group */}
                <section className="space-y-4">
                    <h2 className="text-lg font-bold text-muted-foreground ml-2">계정</h2>
                    <Card>
                        <CardContent className="p-0">
                            <Button variant="ghost" className="w-full justify-between h-16 px-6 text-red-500 hover:text-red-600 hover:bg-red-50 text-lg">
                                <span className="flex items-center gap-3">
                                    <LogOut className="w-5 h-5" /> 로그아웃
                                </span>
                            </Button>
                        </CardContent>
                    </Card>
                </section>

                <div className="text-center text-sm text-muted-foreground pt-4">
                    현재 버전 1.0.0
                </div>
            </main>

            <BottomNav />
        </div>
    );
}

function SettingItem({
    icon: Icon, label, value, toggle, checked, onCheckedChange, onClick
}: {
    icon: any, label: string, value?: string, toggle?: boolean,
    checked?: boolean, onCheckedChange?: (c: boolean) => void, onClick?: () => void
}) {
    return (
        <div className="flex items-center justify-between p-6 h-20" onClick={onClick}>
            <div className="flex items-center gap-4">
                <div className="p-2 bg-muted rounded-xl text-muted-foreground">
                    <Icon className="w-6 h-6" />
                </div>
                <span className="text-lg font-medium">{label}</span>
            </div>

            {toggle ? (
                <div onClick={(e) => e.stopPropagation()}>
                    <Switch checked={checked} onCheckedChange={onCheckedChange} />
                </div>
            ) : (
                <div className="flex items-center gap-2 text-muted-foreground">
                    <span className="text-lg">{value}</span>
                    <ChevronRight className="w-5 h-5" />
                </div>
            )}
        </div>
    )
}
