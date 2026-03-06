"use client";

import { useState, useCallback, useDeferredValue, useMemo, useEffect } from "react";
import { ResourceFilter } from "@/components/resource-filter";
import { BuildingList } from "@/components/building-list";
import { BuildingDetail } from "@/components/building-detail";
import {
  BUILDINGS,
  type Building,
  type ResourceType,
  type ResourceDetail,
} from "@/lib/campus-data";
import type { Contribution } from "@/lib/contributions";
import { fetchPublicContributions } from "@/lib/public-contributions";

export function CampusExplorer() {
  const [contributions, setContributions] = useState<Contribution[]>([]);
  const [selectedResources, setSelectedResources] = useState<ResourceType[]>(
    []
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBuilding, setSelectedBuilding] = useState<Building | null>(
    null
  );
  const [detailOpen, setDetailOpen] = useState(false);
  const deferredSearchQuery = useDeferredValue(searchQuery);

  useEffect(() => {
    let isMounted = true;
    fetchPublicContributions()
      .then((rows) => {
        if (isMounted) {
          setContributions(rows);
        }
      })
      .catch((error) => {
        console.error("[v0] Failed to read public Google Sheets data:", error);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleToggle = useCallback((resource: ResourceType) => {
    setSelectedResources((prev) =>
      prev.includes(resource)
        ? prev.filter((r) => r !== resource)
        : [...prev, resource]
    );
  }, []);

  // Merge contributions from Google Sheets into the static building list
  const enrichedBuildings = useMemo(() => {
    const contributionsByBuildingId = new Map<string, Contribution[]>();
    const contributionsByBuildingName = new Map<string, Contribution[]>();

    const normalizeName = (value: string) => value.trim().toLowerCase();

    for (const c of contributions) {
      const byId = contributionsByBuildingId.get(c.building_id) ?? [];
      byId.push(c);
      contributionsByBuildingId.set(c.building_id, byId);

      const nameKey = normalizeName(c.building_name);
      const byName = contributionsByBuildingName.get(nameKey) ?? [];
      byName.push(c);
      contributionsByBuildingName.set(nameKey, byName);
    }

    return BUILDINGS.map((building) => {
      const byId = contributionsByBuildingId.get(building.id) ?? [];
      const byName =
        contributionsByBuildingName.get(normalizeName(building.name)) ?? [];
      const buildingContributions = byId.length > 0 ? byId : byName;
      if (buildingContributions.length === 0) return building;

      const contributedResources = [
        ...new Set(
          buildingContributions.map((c) => c.resource_type as ResourceType)
        ),
      ];
      const allResources = [
        ...new Set([...building.resources, ...contributedResources]),
      ];

      const contributedDetails: ResourceDetail[] =
        buildingContributions.map((c) => ({
          type: c.resource_type as ResourceType,
          customLabel: c.custom_resource_name?.trim() || undefined,
          location: c.location_detail,
          updatedAt: c.contributed_at,
          notes: `Contributed on ${new Date(c.contributed_at).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}`,
          photo: c.photo_path ?? undefined,
        }));

      const allDetails = [
        ...(building.resourceDetails ?? []),
        ...contributedDetails,
      ];

      return {
        ...building,
        resources: allResources,
        resourceDetails: allDetails,
      };
    });
  }, [contributions]);

  const handleBuildingClick = useCallback(
    (building: Building) => {
      // Use the enriched version so the detail dialog has full data
      const enriched =
        enrichedBuildings.find((b) => b.id === building.id) ?? building;
      setSelectedBuilding(enriched);
      setDetailOpen(true);
    },
    [enrichedBuildings]
  );

  const filteredBuildings = useMemo(() => {
    const normalizedQuery = deferredSearchQuery.trim().toLowerCase();

    return enrichedBuildings.filter((building) => {
      const matchesResources =
        selectedResources.length === 0 ||
        selectedResources.some((resource) =>
          building.resources.includes(resource)
        );
      if (!matchesResources) {
        return false;
      }

      if (normalizedQuery.length === 0) {
        return true;
      }

      return (
        building.name.toLowerCase().startsWith(normalizedQuery) ||
        building.abbreviation.toLowerCase().startsWith(normalizedQuery)
      );
    });
  }, [selectedResources, deferredSearchQuery, enrichedBuildings]);

  return (
    <div className="flex h-screen w-full">
      {/* Left column - Filters */}
      <div className="w-80 shrink-0 border-r border-border bg-sidebar text-sidebar-foreground overflow-hidden flex flex-col">
        <ResourceFilter
          selectedResources={selectedResources}
          onToggle={handleToggle}
          matchingCount={filteredBuildings.length}
          totalCount={enrichedBuildings.length}
        />
      </div>

      {/* Right column - Building list */}
      <main className="flex-1 min-w-0 overflow-hidden bg-background flex flex-col h-full">
        <BuildingList
          buildings={filteredBuildings}
          selectedResources={selectedResources}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onBuildingClick={handleBuildingClick}
        />
      </main>

      <BuildingDetail
        building={selectedBuilding}
        open={detailOpen}
        onOpenChange={setDetailOpen}
      />
    </div>
  );
}
