import { describe, expect, it } from "vitest";
import { getPublicAppUrl } from "@/utils/qr-code.utils";

describe("getPublicAppUrl", () => {
    it("normalise l'URL publique", () => {
        expect(getPublicAppUrl("https://app.axtrack.fr")).toBe("https://app.axtrack.fr");
        expect(getPublicAppUrl("https://app.axtrack.fr/")).toBe("https://app.axtrack.fr");
    });

    it("ignore une valeur absente ou invalide", () => {
        expect(getPublicAppUrl(undefined)).toBeNull();
        expect(getPublicAppUrl("")).toBeNull();
        expect(getPublicAppUrl("https://")).toBeNull();
        expect(getPublicAppUrl("app.axtrack.fr")).toBeNull();
    });
});
