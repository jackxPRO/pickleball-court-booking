"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <h1 className="font-display text-3xl font-bold text-white">
        Something went wrong
      </h1>
      <p className="mt-2 max-w-md text-sm text-stone-400">
        An unexpected error occurred. Please try again.
      </p>
      <button onClick={reset} className="btn-primary mt-6">
        Try Again
      </button>
    </div>
  );
}
