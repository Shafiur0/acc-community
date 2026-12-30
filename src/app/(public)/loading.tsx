import React from "react";

export default function PublicLoading() {
  return (
    <div className="animate-pulse">
      <div className="bg-architectural-forest h-56 w-full border-b border-forest-deep" />
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="h-32 rounded-2xl border border-line bg-surface" />
          <div className="h-32 rounded-2xl border border-line bg-surface" />
          <div className="h-32 rounded-2xl border border-line bg-surface" />
        </div>
        <div className="h-72 rounded-2xl border border-line bg-surface" />
      </div>
    </div>
  );
}
