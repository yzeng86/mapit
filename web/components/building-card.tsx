"use client";

import { Badge } from "@/components/ui/badge";
import {
  RESOURCES,
  type Building,
  type ResourceType,
} from "@/lib/campus-data";
import {
  Bath,
  Microwave,
  DoorOpen,
  ArrowUpFromDot,
  Baby,
  Volume1,
  Droplets,
  Plug,
  Info,
} from "lucide-react";

const RESOURCE_ICONS: Record<ResourceType, React.ElementType> = {
  "gender-neutral-bathroom": Bath,
  microwave: Microwave,
  "accessible-entrance": DoorOpen,
  elevator: ArrowUpFromDot,
  "lactation-room": Baby,
  "quiet-space": Volume1,
  "water-fountain": Droplets,
  "power-outlets": Plug,
};

interface BuildingCardProps {
  building: Building;
  highlightedResources: ResourceType[];
}

export function BuildingCard({
  building,
  highlightedResources,
}: BuildingCardProps) {
  return (
    <article className="bg-card border border-border rounded-xl p-5 transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-base font-semibold text-card-foreground truncate">
              {building.name}
            </h3>
            <span className="text-xs font-mono font-medium text-muted-foreground bg-muted px-1.5 py-0.5 rounded shrink-0">
              {building.abbreviation}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 mt-4" role="list" aria-label="Available resources">
        {building.resources.map((resourceId) => {
          const resource = RESOURCES.find((r) => r.id === resourceId);
          const Icon = RESOURCE_ICONS[resourceId];
          const isHighlighted = highlightedResources.includes(resourceId);

          if (!resource) return null;

          return (
            <Badge
              key={resourceId}
              variant={isHighlighted ? "default" : "secondary"}
              className={`gap-1 text-xs py-1 px-2 ${
                isHighlighted
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground"
              }`}
              role="listitem"
            >
              <Icon className="size-3" aria-hidden="true" />
              {resource.label}
            </Badge>
          );
        })}
      </div>

      {building.notes && (
        <div className="mt-3 flex items-start gap-1.5 text-xs text-muted-foreground bg-muted/50 rounded-lg px-3 py-2">
          <Info className="size-3 mt-0.5 shrink-0" aria-hidden="true" />
          <span className="leading-relaxed">{building.notes}</span>
        </div>
      )}
    </article>
  );
}
