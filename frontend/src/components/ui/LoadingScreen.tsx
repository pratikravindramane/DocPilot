import { Logo } from "./Logo";

export function LoadingScreen({ error, onRetry }: { error: string; onRetry: () => void }) {
  return (
    <div className="center">
      <div className="card" role="status">
        <Logo />
        {error ? (
          <>
            <p className="muted">{error}</p>
            <button className="btn primary" onClick={onRetry}>Retry</button>
          </>
        ) : (
          <>
            <span className="spinner" />
            <p className="muted">Loading… the free server can take a minute to wake.</p>
          </>
        )}
      </div>
    </div>
  );
}