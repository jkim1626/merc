"use client";

import { ErrorState } from "@/components/shared/error-state";

export default function DashboardError({
  reset
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <ErrorState
      title="Dashboard data could not be loaded"
      description="The operating dashboard hit an error while assembling the latest view. Try again to reload the page."
      onRetry={reset}
    />
  );
}
