"use client";

import { BuildingCard } from "@/components/building-card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { Building, ResourceType } from "@/lib/campus-data";
import { Building2, Search } from "lucide-react";

interface BuildingListProps {
  buildings: Building[];
  selectedResources: ResourceType[];
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onBuildingClick: (building: Building) => void;
}

export function BuildingList({
  buildings,
  selectedResources,
  searchQuery,
  onSearchChange,
  onBuildingClick,
}: BuildingListProps) {
  return (
    <div className="flex flex-col h-full">
      <div className="border-b border-border px-6 py-4">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by building name or code"
            aria-label="Search buildings by name or code"
            className="pl-9"
          />
        </div>
      </div>
      <ScrollArea className="flex-1 min-h-0">
        <div className="px-6 py-6">
          {buildings.length > 0 ? (
            <div className="flex flex-col gap-3">
              {buildings.map((building) => (
                <BuildingCard
                  key={building.id}
                  building={building}
                  highlightedResources={selectedResources}
                  onClick={onBuildingClick}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="size-12 rounded-full bg-muted flex items-center justify-center mb-4">
                <Building2 className="size-6 text-muted-foreground" aria-hidden="true" />
              </div>
              <h3 className="text-base font-semibold text-foreground">
                No buildings found
              </h3>
              <p className="text-sm text-muted-foreground mt-1 max-w-xs leading-relaxed">
                {searchQuery.trim().length > 0
                  ? "No campus buildings match that search. Try a different name or code."
                  : "No campus buildings match all the selected resource filters. Try removing some filters."}
              </p>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
