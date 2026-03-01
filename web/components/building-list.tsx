"use client";

import { BuildingCard } from "@/components/building-card";
import { UserLocation } from "@/components/user-location";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { Building, ResourceType } from "@/lib/campus-data";
import { Building2 } from "lucide-react";

interface BuildingListProps {
  buildings: Building[];
  selectedResources: ResourceType[];
}

export function BuildingList({
  buildings,
  selectedResources,
}: BuildingListProps) {
  return (
    <div className="flex flex-col h-full">
      <div className="px-6 pt-6 pb-4">
        <UserLocation />
      </div>

      <ScrollArea className="flex-1 min-h-0">
        <div className="px-6 pb-6">
          {buildings.length > 0 ? (
            <div className="flex flex-col gap-3">
              {buildings.map((building) => (
                <BuildingCard
                  key={building.id}
                  building={building}
                  highlightedResources={selectedResources}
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
                No campus buildings match all the selected resource filters. Try
                removing some filters.
              </p>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
