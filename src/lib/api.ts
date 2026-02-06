const USER_ID_KEY = "dementia_app_user_id";

export const api = {
    getUserId: () => {
        if (typeof window === "undefined") return null;
        return localStorage.getItem(USER_ID_KEY);
    },

    initUser: async () => {
        let userId = localStorage.getItem(USER_ID_KEY);
        if (!userId) {
            try {
                const res = await fetch("/api/user/init", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ name: "게스트" }), // Could ask for name later
                });
                if (res.ok) {
                    const user = await res.json();
                    userId = user.id;
                    localStorage.setItem(USER_ID_KEY, userId!);
                }
            } catch (err) {
                console.error("Failed to init user", err);
            }
        }
        return userId;
    },

    fetch: async (url: string, options: RequestInit = {}) => {
        const userId = localStorage.getItem(USER_ID_KEY);
        const headers = {
            "Content-Type": "application/json",
            ...(userId ? { "x-user-id": userId } : {}),
            ...options.headers,
        };

        return fetch(url, { ...options, headers });
    },

    // Typed helpers
    saveGameResult: async (gameId: string, score: number) => {
        return api.fetch("/api/games/result", {
            method: "POST",
            body: JSON.stringify({ gameId, score })
        });
    },

    getStats: async () => {
        const res = await api.fetch("/api/stats");
        if (res.ok) return res.json();
        return { streak: 0, brainHealth: 0 };
    },

    getProfile: async () => {
        const res = await api.fetch("/api/user/profile");
        if (res.ok) return res.json();
        return {};
    },

    saveProfile: async (data: any) => {
        return api.fetch("/api/user/profile", {
            method: "POST",
            body: JSON.stringify(data)
        });
    },

    subscribe: async (plan: 'monthly' | 'yearly') => {
        const userId = localStorage.getItem(USER_ID_KEY);
        if (!userId) {
            throw new Error("사용자 정보를 찾을 수 없습니다. 다시 로그인해주세요.");
        }
        const res = await api.fetch("/api/payment/subscribe", {
            method: "POST",
            body: JSON.stringify({ plan })
        });

        const data = await res.json();

        // Handle Stale User ID (DB Reset case)
        if (!res.ok && data.error && (typeof data.error === 'string') && (data.error.includes("Record to update not found") || data.error.includes("User not found"))) {
            localStorage.removeItem(USER_ID_KEY);
            window.location.reload();
            throw new Error("사용자 정보가 만료되어 초기화합니다. 잠시 후 다시 시도해주세요.");
        }

        return data;
    }
};
