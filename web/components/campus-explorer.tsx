"use client";

import { useState, useCallback, useMemo } from "react";
import { ResourceFilter } from "@/components/resource-filter";
import { BuildingList } from "@/components/building-list";
import { BUILDINGS, type ResourceType } from "@/lib/campus-data";

export function CampusExplorer() {
  const [selectedResources, setSelectedResources] = useState<ResourceType[]>(
    []
  );

  const handleToggle = useCallback((resource: ResourceType) => {
    setSelectedResources((prev) =>
      prev.includes(resource)
        ? prev.filter((r) => r !== resource)
        : [...prev, resource]
    );
  }, []);

  const filteredBuildings = useMemo(() => {
    if (selectedResources.length === 0) return BUILDINGS;
    return BUILDINGS.filter((building) =>
      selectedResources.every((resource) =>
        building.resources.includes(resource)
      )
    );
  }, [selectedResources]);

  return (
    <div className="flex h-screen w-full">
      {/* Left column - Filters */}
      <div className="w-80 shrink-0 border-r border-border bg-sidebar text-sidebar-foreground overflow-hidden flex flex-col">
        <ResourceFilter
          selectedResources={selectedResources}
          onToggle={handleToggle}
          matchingCount={filteredBuildings.length}
          totalCount={BUILDINGS.length}
        />
      </div>

      {/* Right column - Building list */}
      <main className="flex-1 min-w-0 overflow-hidden bg-background flex flex-col h-full">
        <BuildingList
          buildings={filteredBuildings}
          selectedResources={selectedResources}
        />
      </main>
    </div>
  );
}
