export default function Loader({ inline = false }: { inline?: boolean }) {
    return (
        <div className={`loader-wrapper ${inline ? "loader-wrapper--inline" : ""}`} role="status" aria-label="Chargement">
            <div className="loader-spinner" />
        </div>
    );
}
