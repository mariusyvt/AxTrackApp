import AppShell from "./AppShell";

/** Application mobile : providers, service worker, bottom navbar. La landing n'en dépend pas. */
export default function AppLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            <div className="status-bar" aria-hidden="true" />
            <AppShell>{children}</AppShell>
        </>
    );
}
