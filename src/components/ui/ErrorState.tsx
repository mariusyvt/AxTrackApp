"use client";

export default function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
    return (
        <div className="error-state" role="alert">
            <p className="error-state__text">{message}</p>
            {onRetry && (
                <button type="button" className="btn btn--secondary" onClick={onRetry}>
                    Réessayer
                </button>
            )}
        </div>
    );
}
