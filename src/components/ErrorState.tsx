import BtnSecondary from "@components/btn/secondary";

import type { JSX } from "react";

interface ErrorStateProps {
  error: unknown;
  onRetry: () => void;
  message?: string;
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === "string") return error;
  if (error && typeof error === "object" && "message" in error) {
    return String((error as { message: unknown }).message);
  }
  return "An unexpected error occurred.";
}

export default function ErrorState({
  error,
  onRetry,
  message = "Failed to load data.",
}: ErrorStateProps): JSX.Element {
  const errorMessage = getErrorMessage(error);

  return (
    <div className="flex flex-col items-center justify-center py-32 gap-y-6">
      <p className="text-beige text-xl">{message}</p>
      <p className="text-sm text-beige-inactive/70 max-w-md text-center break-words">
        {errorMessage}
      </p>
      <BtnSecondary onClick={onRetry}>Retry</BtnSecondary>
    </div>
  );
}
