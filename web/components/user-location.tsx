"use client";

import { Navigation } from "lucide-react";

export function UserLocation() {
  return (
    <div className="flex items-center gap-3 bg-card border border-border rounded-xl px-4 py-3">
      <div
        className="size-5 rounded-sm bg-destructive shrink-0"
        aria-label="Your location marker"
        role="img"
      />
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <Navigation className="size-3 text-muted-foreground" aria-hidden="true" />
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Your Location
          </span>
        </div>
        <p className="text-sm font-medium text-card-foreground mt-0.5 truncate">
          UW Seattle Campus
        </p>
      </div>
    </div>
  );
}
