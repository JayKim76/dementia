"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { BottomNav } from "@/components/layout/bottom-nav";
import { Button } from "@/components/ui/button";
import { Check, Star, Loader2 } from "lucide-react";
import { api } from "@/lib/api";
import { useRouter } from "next/navigation";

export default function SubscriptionPage() {
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();

    useEffect(() => {
        // Ensure user is initialized even if they refresh on this page
        api.initUser().catch(console.error);
    }, []);

    const handleSubscribe = async (plan: 'monthly' | 'yearly') => {
        setIsLoading(true);
        try {
            const res = await api.subscribe(plan);
            if (res.success) {
                alert("결제가 완료되었습니다! 골드 회원이 되신 것을 축하합니다.");
                router.push("/profile");
            } else {
                alert(`결제 실패: ${res.error}`);
            }
        } catch (error: any) {
            console.error("Subscription error:", error);
            alert(`오류가 발생했습니다: ${error.message}`);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background pb-24">
            <header className="px-6 py-8 text-center space-y-2">
                <span className="inline-block px-3 py-1 rounded-full bg-yellow-100 text-yellow-700 font-bold text-sm mb-2">프리미엄 멤버십</span>
                <h1 className="text-3xl font-black text-foreground">골드 회원으로<br />두뇌 건강 챙기세요!</h1>
                <p className="text-muted-foreground">더 똑똑해지는 매일의 습관</p>
            </header>

            <main className="px-5 space-y-6">
                {/* Benefits List */}
                <Card className="bg-primary/5 border-primary/20">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                            골드 회원 혜택
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        <BenefitItem text="모든 두뇌 훈련 게임 무제한 이용" />
                        <BenefitItem text="상세한 뇌 건강 분석 리포트" />
                        <BenefitItem text="광고 없는 쾌적한 환경" />
                        <BenefitItem text="가족과 운동 기록 공유 기능" />
                    </CardContent>
                </Card>

                {/* Pricing Plans */}
                <div className="grid gap-4">
                    <Card className="border-2 border-muted relative overflow-hidden opacity-80">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-xl text-muted-foreground">무료 회원</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-bold text-muted-foreground">0원</div>
                            <p className="text-sm text-muted-foreground mt-1">기본 게임 이용 가능</p>
                        </CardContent>
                        <CardFooter>
                            <Button variant="outline" className="w-full" disabled>현재 이용 중</Button>
                        </CardFooter>
                    </Card>

                    <Card className="border-2 border-yellow-400 bg-yellow-50/30 relative overflow-hidden shadow-lg transform scale-105">
                        <div className="absolute top-0 right-0 bg-yellow-400 text-yellow-900 text-xs font-bold px-3 py-1 rounded-bl-xl">
                            인기
                        </div>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-xl text-yellow-900">골드 회원 (월간)</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-baseline gap-1">
                                <span className="text-3xl font-black text-foreground">4,900원</span>
                                <span className="text-muted-foreground">/ 월</span>
                            </div>
                            <p className="text-sm text-muted-foreground mt-1">커피 한 잔 가격으로 챙기는 건강</p>
                        </CardContent>
                        <CardFooter>
                            <Button
                                size="lg"
                                className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-bold text-lg h-14"
                                onClick={() => handleSubscribe('monthly')}
                                disabled={isLoading}
                            >
                                {isLoading ? <Loader2 className="animate-spin" /> : "지금 시작하기"}
                            </Button>
                        </CardFooter>
                    </Card>
                </div>

                <p className="text-center text-sm text-muted-foreground">
                    결제 후 7일 이내 환불 가능합니다.
                </p>
            </main>

            <BottomNav />
        </div>
    );
}

function BenefitItem({ text }: { text: string }) {
    return (
        <div className="flex items-center gap-3">
            <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                <Check className="w-4 h-4 text-primary" />
            </div>
            <span className="text-foreground font-medium">{text}</span>
        </div>
    )
}
