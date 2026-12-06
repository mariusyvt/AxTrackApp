import { describe, expect, it } from "vitest";
import { AVATAR_MAX_BYTES, getInitials, validateAvatarFile } from "@/utils/avatar.utils";

describe("validateAvatarFile", () => {
    it("accepte les formats supportés par l'API", () => {
        expect(validateAvatarFile({ name: "a.jpg", type: "image/jpeg", size: 1000 })).toBeNull();
        expect(validateAvatarFile({ name: "IMG_0001.HEIC", type: "", size: 1000 })).toBeNull();
    });

    it("refuse les autres formats et les fichiers trop lourds", () => {
        expect(validateAvatarFile({ name: "a.pdf", type: "application/pdf", size: 1000 })).toMatch(/Format/);
        expect(validateAvatarFile({ name: "a.png", type: "image/png", size: AVATAR_MAX_BYTES + 1 })).toMatch(/15 Mo/);
    });
});

describe("getInitials", () => {
    it("renvoie les initiales en majuscules", () => {
        expect(getInitials("marius", "yvart")).toBe("MY");
        expect(getInitials("", "")).toBe("?");
    });
});
