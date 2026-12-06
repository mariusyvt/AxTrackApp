/** Retour haptique léger (Android ; ignoré silencieusement ailleurs, ex. iOS Safari). */
export const hapticTap = () => {
    if (typeof navigator !== "undefined") navigator.vibrate?.(10);
};
