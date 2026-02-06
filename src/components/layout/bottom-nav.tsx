"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { Home, TrendingUp, User } from "lucide-react";
import { cn } from "@/lib/utils";

export function BottomNav() {
    const pathname = usePathname();

    // Hide nav inside game pages to prevent accidental exit
    if (pathname.startsWith("/games")) return null;

    return (
        <nav className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-xl border-t border-border/50 pb-6 pt-4 px-6 flex justify-between items-center z-50 rounded-t-[2rem] shadow-[0_-5px_20px_rgba(0,0,0,0.03)] max-w-md mx-auto">
            <NavItem href="/" icon={Home} label="홈" active={pathname === "/"} />
            <NavItem href="/statistics" icon={TrendingUp} label="통계" active={pathname === "/statistics"} />
            <NavItem href="/profile" icon={User} label="내 정보" active={pathname === "/profile"} />
        </nav>
    );
}

function NavItem({ href, icon: Icon, label, active }: { href: string; icon: any; label: string; active: boolean }) {
    return (
        <Link href={href}>
            <div className={cn("flex flex-col items-center gap-1 min-w-[4rem] group cursor-pointer", active ? "text-primary" : "text-muted-foreground")}>
                <div className={cn("p-2 rounded-2xl transition-all duration-300", active ? "bg-primary/10 scale-110" : "bg-transparent group-hover:bg-muted")}>
                    <Icon className={cn("w-7 h-7", active ? "fill-current" : "")} strokeWidth={2.5} />
                </div>
                <span className={cn("text-xs font-bold transition-colors", active ? "text-primary" : "text-muted-foreground")}>
                    {label}
                </span>
            </div>
        </Link>
    );
}
