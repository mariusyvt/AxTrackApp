"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";

// Accessibles même connecté (liens reçus par email).
const PUBLIC_AUTH_ROUTES = ["/verify-email", "/reset-password", "/email-change"];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
    const { isAuthenticated } = useAuth();
    const router = useRouter();
    const pathname = usePathname();

    const isPublicRoute = PUBLIC_AUTH_ROUTES.some((route) => pathname.startsWith(route));

    useEffect(() => {
        if (isAuthenticated && !isPublicRoute) router.replace("/");
    }, [isAuthenticated, isPublicRoute, router]);

    if (isAuthenticated && !isPublicRoute) return null;

    return <main className="auth-page">{children}</main>;
}
