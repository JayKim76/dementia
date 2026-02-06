"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Play, TrendingUp, Calendar, User, Home, Award, Activity } from "lucide-react";
import Link from "next/link";
import { BottomNav } from "@/components/layout/bottom-nav";
import { cn } from "@/lib/utils";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";

export default function HomePage() {
  const [stats, setStats] = useState({ streak: 0, brainHealth: 0 });

  useEffect(() => {
    async function init() {
      await api.initUser();
      const data = await api.getStats();
      setStats(data);
    }
    init();
  }, []);

  return (
    <div className="min-h-screen pb-24 bg-background">
      {/* Header Section */}
      <header className="px-6 pt-10 pb-6 bg-gradient-to-b from-primary/10 to-transparent">
        <h1 className="text-3xl font-light text-foreground">
          안녕하세요, <br />
          <span className="font-bold text-primary">김철수님!</span>
        </h1>
        <p className="mt-2 text-lg text-muted-foreground">
          오늘도 두뇌 비타민 챙길 시간이에요.
        </p>
      </header>

      <main className="px-5 space-y-8">
        {/* Daily Quest Hero Section */}
        <section>
          <Card className="border-primary/20 shadow-xl shadow-primary/5 overflow-hidden relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -mr-10 -mt-10" />
            <CardHeader className="pb-2">
              <div className="flex justify-between items-center mb-2">
                <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-bold">
                  오늘의 미션
                </span>
                <span className="text-sm text-muted-foreground font-medium flex items-center gap-1">
                  <Calendar className="w-4 h-4" /> 2월 6일
                </span>
              </div>
              <CardTitle className="text-3xl leading-tight">
                매일매일 <br />
                <span className="text-primary">두뇌 비타민</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-lg text-muted-foreground mb-6">
                활기찬 하루를 위해 15분만 투자하세요!
              </p>
              <Link href="/games/speed-market" className="w-full">
                <Button size="lg" className="w-full text-xl gap-2 shadow-xl shadow-primary/20 animate-pulse">
                  <Play className="w-6 h-6 fill-current" />
                  지금 시작하기
                </Button>
              </Link>
            </CardContent>
          </Card>
        </section>

        {/* Status Dashboard - REAL DATA */}
        <section className="grid grid-cols-2 gap-4">
          <Card className="bg-gradient-to-br from-green-50 to-white border-green-100">
            <CardHeader className="p-5 pb-2">
              <div className="w-10 h-10 bg-green-100 rounded-2xl flex items-center justify-center mb-2">
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
              <p className="text-sm text-muted-foreground font-bold">연속 달성</p>
            </CardHeader>
            <CardContent className="p-5 pt-0">
              <p className="text-3xl font-black text-foreground">
                {stats.streak}<span className="text-lg font-medium text-muted-foreground ml-1">일째</span>
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-yellow-50 to-white border-yellow-100">
            <CardHeader className="p-5 pb-2">
              <div className="w-10 h-10 bg-yellow-100 rounded-2xl flex items-center justify-center mb-2">
                <Award className="w-6 h-6 text-yellow-600" />
              </div>
              <p className="text-sm text-muted-foreground font-bold">나의 뇌 건강</p>
            </CardHeader>
            <CardContent className="p-5 pt-0">
              <p className="text-3xl font-black text-foreground">
                {stats.brainHealth}<span className="text-lg font-medium text-muted-foreground ml-1">점</span>
              </p>
            </CardContent>
          </Card>
        </section>

        {/* Diagnosis Section */}
        <section>
          <Link href="/diagnosis" className="block">
            <Card className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white border-0 shadow-lg shadow-indigo-500/20 active:scale-95 transition-transform">
              <CardContent className="p-6 flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold mb-1">건강 자가 진단</h3>
                  <p className="text-indigo-100 text-sm">목소리, 동공, 반응속도로 건강 체크하기</p>
                </div>
                <div className="bg-white/20 p-3 rounded-full">
                  <Activity className="w-6 h-6 text-white" />
                </div>
              </CardContent>
            </Card>
          </Link>
        </section>

        {/* Game Menu */}
        <section className="space-y-4">
          <h3 className="text-xl font-bold text-foreground flex items-center gap-2">
            🧩 두뇌 훈련 게임
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <GameLink
              href="/games/speed-market"
              title="장터 과일"
              desc="집중력 훈련"
              icon="🍎"
              color="bg-orange-50 hover:bg-orange-100 border-orange-100"
            />
            <GameLink
              href="/games/n-back-garden"
              title="꽃밭 가꾸기"
              desc="기억력 훈련"
              icon="🌻"
              color="bg-green-50 hover:bg-green-100 border-green-100"
            />
            <GameLink
              href="/games/rhythm-walk"
              title="산책 콧노래"
              desc="이중 과제"
              icon="👟"
              color="bg-blue-50 hover:bg-blue-100 border-blue-100"
            />
            <GameLink
              href="/games/memory-puzzle"
              title="추억 사진첩"
              desc="회상 요법"
              icon="🎞️"
              color="bg-stone-50 hover:bg-stone-100 border-stone-100"
            />
          </div>
        </section>

        {/* Tip of the day */}
        <section className="p-6 rounded-3xl bg-muted/50 border border-muted-foreground/10">
          <h3 className="text-lg font-bold text-foreground mb-2 flex items-center gap-2">
            💡 오늘의 건강 팁
          </h3>
          <p className="text-base text-muted-foreground leading-relaxed">
            물을 충분히 마시는 것이 뇌 건강에 중요합니다. 하루 8잔의 물로 두뇌를 깨워보세요!
          </p>
        </section>
      </main>

      {/* Bottom Navigation */}
      <BottomNav />
    </div>
  );
}


function GameLink({ href, title, desc, icon, color }: { href: string, title: string, desc: string, icon: string, color: string }) {
  return (
    <Link href={href}>
      <Card className={cn("h-full border-2 transition-all active:scale-95", color)}>
        <CardContent className="p-4 flex flex-col items-center justify-center text-center space-y-2 h-full">
          <div className="text-4xl">{icon}</div>
          <div>
            <h4 className="font-bold text-lg text-foreground leading-tight">{title}</h4>
            <p className="text-sm text-muted-foreground mt-1 font-medium">{desc}</p>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
