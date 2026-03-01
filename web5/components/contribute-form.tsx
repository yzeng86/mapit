"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { submitContribution } from "@/app/actions";
import { BUILDINGS, RESOURCES } from "@/lib/campus-data";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import Link from "next/link";

export function ContributeForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [selectedBuildingId, setSelectedBuildingId] = useState("");
  const [selectedResource, setSelectedResource] = useState("");
  const [locationDetail, setLocationDetail] = useState("");
  const [result, setResult] = useState<{
    error?: string;
    success?: boolean;
  } | null>(null);

  const selectedBuilding = BUILDINGS.find((b) => b.id === selectedBuildingId);
  const today = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const canSubmit =
    selectedBuildingId && selectedResource && locationDetail.trim().length > 0;

  function handleSubmit() {
    if (!canSubmit || !selectedBuilding) return;

    const formData = new FormData();
    formData.set("building_id", selectedBuildingId);
    formData.set("building_name", selectedBuilding.name);
    formData.set("resource_type", selectedResource);
    formData.set("location_detail", locationDetail.trim());

    startTransition(async () => {
      const res = await submitContribution(formData);
      setResult(res);
      if (res.success) {
        setSelectedBuildingId("");
        setSelectedResource("");
        setLocationDetail("");
      }
    });
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto px-6 py-10">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to resource map
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-foreground text-balance">
            Contribute Accessibility Info
          </h1>
          <p className="text-sm text-muted-foreground mt-2 leading-relaxed max-w-lg">
            Help fellow Huskies by sharing accessibility resource locations
            you've discovered on campus. Your contribution will be added to the
            building directory.
          </p>
        </div>

        {/* Success state */}
        {result?.success && (
          <div className="mb-6 flex items-start gap-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl px-5 py-4">
            <CheckCircle2
              className="size-5 mt-0.5 shrink-0"
              aria-hidden="true"
            />
            <div>
              <p className="text-sm font-semibold">
                Thank you for your contribution!
              </p>
              <p className="text-sm mt-0.5 opacity-80">
                Your accessibility resource info has been submitted and will
                appear on the building list.
              </p>
            </div>
          </div>
        )}

        {/* Error state */}
        {result?.error && (
          <div className="mb-6 bg-destructive/10 border border-destructive/20 text-destructive rounded-xl px-5 py-4">
            <p className="text-sm font-medium">{result.error}</p>
          </div>
        )}

        {/* Form */}
        <div className="bg-card border border-border rounded-xl p-6 flex flex-col gap-6">
          {/* Building name */}
          <div className="flex flex-col gap-2">
            <Label htmlFor="building" className="text-sm font-semibold">
              Building Name
            </Label>
            <Select
              value={selectedBuildingId}
              onValueChange={setSelectedBuildingId}
            >
              <SelectTrigger id="building" className="w-full">
                <SelectValue placeholder="Select a building..." />
              </SelectTrigger>
              <SelectContent>
                {BUILDINGS.map((building) => (
                  <SelectItem key={building.id} value={building.id}>
                    {building.name} ({building.abbreviation})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Resource type */}
          <div className="flex flex-col gap-2">
            <Label htmlFor="resource-type" className="text-sm font-semibold">
              Resource Type
            </Label>
            <Select
              value={selectedResource}
              onValueChange={setSelectedResource}
            >
              <SelectTrigger id="resource-type" className="w-full">
                <SelectValue placeholder="Select a resource type..." />
              </SelectTrigger>
              <SelectContent>
                {RESOURCES.map((resource) => (
                  <SelectItem key={resource.id} value={resource.id}>
                    {resource.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Location detail */}
          <div className="flex flex-col gap-2">
            <Label htmlFor="location-detail" className="text-sm font-semibold">
              Detailed Location
            </Label>
            <Textarea
              id="location-detail"
              placeholder="e.g. 2nd floor, east wing, near room 215. Through the double doors on the left."
              value={locationDetail}
              onChange={(e) => setLocationDetail(e.target.value)}
              rows={4}
              className="resize-none"
            />
            <p className="text-xs text-muted-foreground">
              Be as specific as possible to help others find this resource.
            </p>
          </div>

          {/* Date */}
          <div className="flex flex-col gap-2">
            <Label className="text-sm font-semibold">Date</Label>
            <p className="text-sm text-muted-foreground bg-muted rounded-lg px-4 py-2.5">
              {today}
            </p>
          </div>

          {/* Submit */}
          <Button
            onClick={handleSubmit}
            disabled={!canSubmit || isPending}
            className="w-full mt-2"
            size="lg"
          >
            {isPending ? "Submitting..." : "Submit Contribution"}
          </Button>
        </div>
      </div>
    </div>
  );
}
