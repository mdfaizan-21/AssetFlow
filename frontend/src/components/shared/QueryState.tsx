import { Loader2, AlertTriangle } from "lucide-react";

interface LoadingProps {
  label?: string;
  className?: string;
}

export function LoadingState({ label = "Loading…", className = "" }: LoadingProps) {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 py-16 text-muted-foreground ${className}`}>
      <Loader2 className="h-6 w-6 animate-spin text-primary" />
      <p className="text-sm">{label}</p>
    </div>
  );
}

interface ErrorProps {
  error: unknown;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({ error, onRetry, className = "" }: ErrorProps) {
  const message = error instanceof Error ? error.message : "Something went wrong.";
  return (
    <div className={`flex flex-col items-center justify-center gap-3 py-16 text-center ${className}`}>
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
        <AlertTriangle className="h-6 w-6 text-destructive" />
      </div>
      <div>
        <p className="font-medium">Couldn't load data</p>
        <p className="text-sm text-muted-foreground mt-1 max-w-sm">{message}</p>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="text-sm text-primary font-medium hover:underline mt-1"
        >
          Try again
        </button>
      )}
    </div>
  );
}
