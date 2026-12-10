
/** Clés localStorage. */
export const STORAGE_KEYS = {
    activeSession: "axtrack.active-session",
    checkedPrefix: "axtrack.checked.",
    workoutsSort: "axtrack.workouts-sort",
    // Conservée à la déconnexion (clearLocalData ne vide que la séance et les séries cochées).
    installPromptDismissedAt: "axtrack.install-prompt.dismissed-at",
} as const;
