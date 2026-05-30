"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function Error({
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
    <div className="grid min-h-[60vh] place-items-center px-6 text-center">
      <div>
        <p className="font-display text-5xl tracking-tight text-danger">!</p>
        <h1 className="mt-3 font-display text-2xl">Something went wrong</h1>
        <p className="mt-2 text-sm text-muted">
          An unexpected error occurred. Your data is safe.
        </p>
        <Button className="mt-6" onClick={reset}>
          Try again
        </Button>
      </div>
    </div>
  );
  
}
