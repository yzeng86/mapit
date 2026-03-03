"use client";

import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RESOURCES, type ResourceType } from "@/lib/campus-data";
import {
  Bath,
  Droplet,
  Microwave,
  DoorOpen,
  Accessibility,
  ArrowUpDown,
  Ellipsis,
  Refrigerator,
  Plus,
  Armchair,
  VolumeOff,
  Utensils,
  Cookie,
  GlassWater,
  } from "lucide-react";
import { Search } from "lucide-react";

const RESOURCE_ICONS: Record<ResourceType, React.ElementType> = {
  "gender-neutral-bathroom": Bath,
  "menstrual-product": Droplet,
  microwave: Microwave,
  "accessible-entrance": DoorOpen,
  ramp: Accessibility,
  elevator: ArrowUpDown,
  fridge: Refrigerator,
  couch: Armchair,
  "quiet-space": VolumeOff,
  dining: Utensils,
  "vending-machine": Cookie,
  "water-refilling-station": GlassWater,
  other: Ellipsis,
};

interface ResourceFilterProps {
  selectedResources: ResourceType[];
  onToggle: (resource: ResourceType) => void;
  matchingCount: number;
  totalCount: number;
}

export function ResourceFilter({
  selectedResources,
  onToggle,
  matchingCount,
  totalCount,
}: ResourceFilterProps) {
  const [resourceSearchQuery, setResourceSearchQuery] = useState("");
  const deferredResourceSearchQuery = useDeferredValue(resourceSearchQuery);

  const visibleResources = useMemo(() => {
    const normalizedQuery = deferredResourceSearchQuery.trim().toLowerCase();
    if (normalizedQuery.length === 0) {
      return RESOURCES;
    }

    return RESOURCES.filter((resource) =>
      resource.label.toLowerCase().startsWith(normalizedQuery)
    );
  }, [deferredResourceSearchQuery]);

  return (
    <aside
      className="flex flex-col h-full"
      aria-label="Resource filters"
    >
      <div className="px-6 pt-6 pb-4">
        <h1 className="text-xl font-bold tracking-tight text-foreground text-balance">
          UW Campus Accessibility
        </h1>
        <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
          Filter buildings by available resources
        </p>
      </div>

      <div className="px-6 pb-3">
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Resources
        </div>
        <div className="relative mt-3">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={resourceSearchQuery}
            onChange={(e) => setResourceSearchQuery(e.target.value)}
            placeholder="Search resources"
            aria-label="Search resources"
            className="h-9 border-border bg-background pl-9 text-sm"
          />
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3">
        <ul className="flex flex-col gap-1" role="list">
          {visibleResources.map((resource) => {
            const Icon = RESOURCE_ICONS[resource.id];
            const isChecked = selectedResources.includes(resource.id);

            return (
              <li key={resource.id}>
                <label
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-colors ${
                    isChecked
                      ? "bg-primary/8 text-foreground"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                  }`}
                >
                  <Checkbox
                    checked={isChecked}
                    onCheckedChange={() => onToggle(resource.id)}
                    aria-label={`Filter by ${resource.label}`}
                  />
                  <Icon
                    className={`size-4 shrink-0 ${
                      isChecked ? "text-primary" : "text-muted-foreground"
                    }`}
                    aria-hidden="true"
                  />
                  <div className="flex flex-col min-w-0">
                    <span className="text-sm font-medium leading-tight truncate">
                      {resource.label}
                    </span>
                    {resource.id === "other" && (
                      <span className="text-xs leading-tight text-muted-foreground">
                        Use Add New Info to describe a custom resource
                      </span>
                    )}
                  </div>
                </label>
              </li>
            );
          })}
        </ul>
        {visibleResources.length === 0 && (
          <div className="px-3 py-6 text-center">
            <p className="text-sm font-medium text-foreground">
              No resources found
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Try a different search term.
            </p>
          </div>
        )}
      </nav>

      <div className="px-6 py-4 border-t border-border flex flex-col gap-3">
        <Button asChild className="w-full gap-2" size="sm">
          <Link href="/contribute">
            <Plus className="size-4" aria-hidden="true" />
            Add New Info
          </Link>
        </Button>
        <div>
          <p className="text-xs text-muted-foreground">
            Showing{" "}
            <span className="font-semibold text-foreground">
              {matchingCount}
            </span>{" "}
            of {totalCount} buildings
          </p>
          {selectedResources.length > 0 && (
            <button
              onClick={() => selectedResources.forEach((r) => onToggle(r))}
              className="mt-2 text-xs font-medium text-primary hover:text-primary/80 transition-colors cursor-pointer"
            >
              Clear all filters
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
