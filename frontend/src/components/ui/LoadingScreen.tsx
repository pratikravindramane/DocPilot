import { Logo } from "./Logo";
import { Spinner } from "./Spinner";
import { ui } from "./styles";

export function LoadingScreen({ error, onRetry }: { error: string; onRetry: () => void }) {
  return (
    <div className="grid min-h-dvh place-items-center p-4">
      <div className="grid w-full max-w-sm justify-items-center gap-4 rounded-3xl border border-line bg-surface p-8 text-center shadow-xl" role="status">
        <Logo />
        {error ? (
          <>
            <p className={ui.muted}>{error}</p>
            <button className={ui.primary} onClick={onRetry}>Retry</button>
          </>
        ) : (
          <>
            <Spinner />
            <p className={ui.muted}>Loading… the free server can take a minute to wake.</p>
          </>
        )}
      </div>
    </div>
  );
}