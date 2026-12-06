import { describe, expect, it, vi } from "vitest";
import { renderHook } from "@testing-library/react";
import { useAuth } from "@/hooks/useAuth";
import { useFeedback } from "@/hooks/useFeedback";
import { useWorkoutSession } from "@/hooks/useWorkoutSession";

describe("hooks de contexte hors provider", () => {
    it("lèvent une erreur explicite", () => {
        const spy = vi.spyOn(console, "error").mockImplementation(() => {});
        expect(() => renderHook(() => useAuth())).toThrow("useAuth must be used within an AuthProvider");
        expect(() => renderHook(() => useFeedback())).toThrow(/must be used within/);
        expect(() => renderHook(() => useWorkoutSession())).toThrow(/must be used within/);
        spy.mockRestore();
    });
});
