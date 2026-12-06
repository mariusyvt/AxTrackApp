import { describe, expect, it } from "vitest";
import { isBottomNavHidden } from "@/components/BottomNavbar";

describe("isBottomNavHidden", () => {
    it("masque la barre sur les écrans plein écran", () => {
        expect(isBottomNavHidden("/workouts/new")).toBe(true);
        expect(isBottomNavHidden("/workouts/3/edit")).toBe(true);
        expect(isBottomNavHidden("/workouts/3/exercises/new")).toBe(true);
        expect(isBottomNavHidden("/workouts/3/finish")).toBe(true);
        expect(isBottomNavHidden("/exercises/12")).toBe(true);
        expect(isBottomNavHidden("/exercises/12/edit")).toBe(true);
    });

    it("l'affiche sur les onglets et le détail de séance", () => {
        expect(isBottomNavHidden("/")).toBe(false);
        expect(isBottomNavHidden("/workouts")).toBe(false);
        expect(isBottomNavHidden("/workouts/3")).toBe(false);
        expect(isBottomNavHidden("/profile")).toBe(false);
    });
});
