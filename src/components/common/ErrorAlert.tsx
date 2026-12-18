import React from "react";

export function ErrorAlert({
  title = "Error",
  message,
}: {
  title?: string;
  message: string;
}) {
  return (
    <div
      role="alert"
      className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800"
    >
      <p className="font-semibold">{title}</p>
      <p className="mt-1 text-red-700">{message}</p>
    </div>
  );
}
