import { describe, expect, it } from "vitest";
import { ReactNode } from "react";
import { act, renderHook } from "@testing-library/react";
import { AuthContext, AuthContextType } from "@/context/AuthContext";
import { WorkoutSessionProvider } from "@/context/WorkoutSessionContext";
import { useWorkoutSession } from "@/hooks/useWorkoutSession";
import { User } from "@/types/user.types";
import { STORAGE_KEYS } from "@/utils/constants";

const auth = (user: User | null): AuthContextType => ({
    user,
    isAuthenticated: user !== null,
    isReady: true,
    login: async () => {},
    logout: async () => {},
    setUser: () => {},
    refreshUser: async () => {},
});

describe("WorkoutSessionProvider", () => {
    it("oublie la séance en cours à la déconnexion sans la réécrire", () => {
        let value = auth({ id: "a" } as User);
        const wrapper = ({ children }: { children: ReactNode }) => (
            <AuthContext.Provider value={value}>
                <WorkoutSessionProvider>{children}</WorkoutSessionProvider>
            </AuthContext.Provider>
        );
        const { result, rerender } = renderHook(() => useWorkoutSession(), { wrapper });

        act(() => result.current.start(7));
        expect(result.current.session?.workoutId).toBe(7);

        // Déconnexion : l'AuthContext vide le localStorage puis passe l'utilisateur à null.
        window.localStorage.removeItem(STORAGE_KEYS.activeSession);
        value = auth(null);
        rerender();
        expect(result.current.session).toBeNull();

        act(() => result.current.finish());
        expect(window.localStorage.getItem(STORAGE_KEYS.activeSession)).toBeNull();

        value = auth({ id: "b" } as User);
        rerender();
        expect(result.current.session).toBeNull();
    });
});
