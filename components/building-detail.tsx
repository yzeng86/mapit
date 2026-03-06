"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  RESOURCES,
  type Building,
  type ResourceType,
} from "@/lib/campus-data";
import {
  Bath,
  Droplet,
  Microwave,
  DoorOpen,
  AlertTriangle,
  MapPin,
  Info,
  Accessibility,
  ArrowUpDown,
  Ellipsis,
  Refrigerator,
  Armchair,
  VolumeOff,
  Utensils,
  Cookie,
  GlassWater,
} from "lucide-react";

const STALE_DETAIL_MS = 365 * 24 * 60 * 60 * 1000;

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

interface BuildingDetailProps {
  building: Building | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function BuildingDetail({
  building,
  open,
  onOpenChange,
}: BuildingDetailProps) {
  if (!building) return null;

  const hasResources = building.resources.length > 0;
  const details = building.resourceDetails ?? [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2.5">
            <DialogTitle className="text-xl font-bold text-foreground">
              {building.name}
            </DialogTitle>
            <span className="text-xs font-mono font-medium text-muted-foreground bg-muted px-2 py-0.5 rounded shrink-0">
              {building.abbreviation}
            </span>
          </div>
          <DialogDescription className="sr-only">
            Accessibility resource details for {building.name}
          </DialogDescription>
        </DialogHeader>

        {hasResources ? (
          <div className="flex flex-col gap-4 mt-2">
            <div className="flex flex-wrap gap-1.5">
              {building.resources.map((resourceId) => {
                const resource = RESOURCES.find((r) => r.id === resourceId);
                const Icon = RESOURCE_ICONS[resourceId];
                if (!resource) return null;
                return (
                  <Badge
                    key={resourceId}
                    variant="default"
                    className="gap-1 text-xs py-1 px-2.5 bg-primary text-primary-foreground"
                  >
                    <Icon className="size-3" aria-hidden="true" />
                    {resource.label}
                  </Badge>
                );
              })}
            </div>

            {details.length > 0 && (
              <>
                <Separator />
                <div className="flex flex-col gap-4">
                  <h3 className="text-sm font-semibold text-foreground">
                    Resource Details
                  </h3>
                  {details.map((detail, index) => {
                    const resource = RESOURCES.find(
                      (r) => r.id === detail.type
                    );
                    const Icon = RESOURCE_ICONS[detail.type];
                    const lastUpdated =
                      detail.updatedAt ? new Date(detail.updatedAt) : null;
                    const isStale =
                      lastUpdated !== null &&
                      !Number.isNaN(lastUpdated.getTime()) &&
                      Date.now() - lastUpdated.getTime() >= STALE_DETAIL_MS;
                    const lastUpdatedLabel =
                      lastUpdated !== null &&
                      !Number.isNaN(lastUpdated.getTime())
                        ? lastUpdated.toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          })
                        : null;
                    if (!resource) return null;

                    return (
                      <div
                        key={`${detail.type}-${index}`}
                        className="bg-muted/50 rounded-lg p-4"
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <Icon
                            className="size-4 text-primary"
                            aria-hidden="true"
                          />
                          <span className="text-sm font-semibold text-foreground">
                            {detail.type === "other" && detail.customLabel
                              ? detail.customLabel
                              : resource.label}
                          </span>
                        </div>
                        <div className="flex items-start gap-1.5 text-sm text-muted-foreground">
                          <MapPin
                            className="size-3.5 mt-0.5 shrink-0"
                            aria-hidden="true"
                          />
                          <span className="leading-relaxed">
                            {detail.location}
                          </span>
                        </div>
                        {isStale && (
                          <div className="mt-2 flex items-start gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
                            <AlertTriangle
                              className="size-3.5 mt-0.5 shrink-0"
                              aria-hidden="true"
                            />
                            <span className="leading-relaxed">
                              This information may be outdated. Last updated{" "}
                              {lastUpdatedLabel}. It has not been updated in
                              over 1 year.
                            </span>
                          </div>
                        )}
                        {detail.photo && (
                          <div className="mt-2.5 rounded-lg overflow-hidden border border-border">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={detail.photo}
                              alt={`Photo of ${resource.label} in ${building.name}`}
                              className="w-full h-40 object-cover"
                            />
                          </div>
                        )}
                        {detail.notes && (
                          <div className="flex items-start gap-1.5 text-sm text-muted-foreground mt-1.5">
                            <Info
                              className="size-3.5 mt-0.5 shrink-0"
                              aria-hidden="true"
                            />
                            <span className="leading-relaxed">
                              {detail.notes}
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {building.notes && (
              <>
                <Separator />
                <div className="flex items-start gap-1.5 text-sm text-muted-foreground bg-muted/50 rounded-lg px-4 py-3">
                  <Info
                    className="size-3.5 mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span className="leading-relaxed">{building.notes}</span>
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="py-8 text-center">
            <p className="text-sm text-muted-foreground leading-relaxed">
              No accessibility resource data available for this building yet.
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              Resource details will be added as they are surveyed.
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
