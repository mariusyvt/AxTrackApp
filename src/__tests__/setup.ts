import "@testing-library/jest-dom/vitest";
import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";

// Node ≥ 25 expose son propre `localStorage` (inutilisable sans --localstorage-file),
// qui masque celui de jsdom : on installe un Storage en mémoire si besoin.
if (typeof window !== "undefined" && !window.localStorage) {
    const store = new Map<string, string>();
    const storage: Storage = {
        get length() {
            return store.size;
        },
        clear: () => store.clear(),
        getItem: (key) => store.get(key) ?? null,
        key: (index) => [...store.keys()][index] ?? null,
        removeItem: (key) => void store.delete(key),
        setItem: (key, value) => void store.set(key, String(value)),
    };
    // Object.keys(localStorage) doit lister les clés, comme un vrai Storage.
    const proxy = new Proxy(storage, {
        ownKeys: () => [...store.keys()],
        getOwnPropertyDescriptor: (target, prop) =>
            typeof prop === "string" && store.has(prop)
                ? { enumerable: true, configurable: true, value: store.get(prop) }
                : Reflect.getOwnPropertyDescriptor(target, prop),
    });
    Object.defineProperty(window, "localStorage", { value: proxy, configurable: true });
}

afterEach(() => {
    cleanup();
    window.localStorage.clear();
});
