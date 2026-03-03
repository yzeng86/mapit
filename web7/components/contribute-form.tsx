"use client";

import { useState, useTransition } from "react";
import { submitContribution } from "@/app/actions";
import { BUILDINGS, RESOURCES } from "@/lib/campus-data";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronsUpDown,
  ImagePlus,
  X,
} from "lucide-react";
import Link from "next/link";


export function ContributeForm() {
  const [isPending, startTransition] = useTransition();
  const [selectedBuildingId, setSelectedBuildingId] = useState("");
  const [buildingOpen, setBuildingOpen] = useState(false);
  const [selectedResource, setSelectedResource] = useState("");
  const [resourceOpen, setResourceOpen] = useState(false);
  const [customResourceName, setCustomResourceName] = useState("");
  const [locationDetail, setLocationDetail] = useState("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [result, setResult] = useState<{
    error?: string;
    success?: boolean;
  } | null>(null);

  const selectedBuilding = BUILDINGS.find((b) => b.id === selectedBuildingId);
  const selectedResourceOption = RESOURCES.find(
    (resource) => resource.id === selectedResource
  );
  const today = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const canSubmit =
    selectedBuildingId &&
    selectedResource &&
    locationDetail.trim().length > 0 &&
    (selectedResource !== "other" || customResourceName.trim().length > 0);

  function handlePhotoSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowedTypes.includes(file.type)) {
      setResult({ error: "Only JPEG, PNG, WebP, and GIF images are allowed." });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setResult({ error: "Photo must be smaller than 5MB." });
      return;
    }

    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
    setResult(null);
  }

  function removePhoto() {
    setPhotoFile(null);
    if (photoPreview) {
      URL.revokeObjectURL(photoPreview);
      setPhotoPreview(null);
    }
  }

  function handleSubmit() {
    if (!canSubmit || !selectedBuilding) return;

    startTransition(async () => {
      setIsUploading(true);
      let photoPath: string | undefined;

      // Upload photo first if provided
      if (photoFile) {
        const uploadData = new FormData();
        uploadData.set("file", photoFile);
        try {
          const uploadRes = await fetch("/api/upload", {
            method: "POST",
            body: uploadData,
          });
          const uploadJson = await uploadRes.json();
          if (!uploadRes.ok) {
            setResult({ error: uploadJson.error || "Failed to upload photo." });
            setIsUploading(false);
            return;
          }
          photoPath = uploadJson.path;
        } catch {
          setResult({ error: "Failed to upload photo." });
          setIsUploading(false);
          return;
        }
      }

      const formData = new FormData();
      formData.set("building_id", selectedBuildingId);
      formData.set("building_name", selectedBuilding.name);
      formData.set("resource_type", selectedResource);
      if (selectedResource === "other") {
        formData.set("custom_resource_name", customResourceName.trim());
      }
      formData.set("location_detail", locationDetail.trim());
      if (photoPath) {
        formData.set("photo_path", photoPath);
      }

      const res = await submitContribution(formData);
      setResult(res);
      setIsUploading(false);
      if (res.success) {
        setSelectedBuildingId("");
        setBuildingOpen(false);
        setSelectedResource("");
        setResourceOpen(false);
        setCustomResourceName("");
        setLocationDetail("");
        removePhoto();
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
            <Popover open={buildingOpen} onOpenChange={setBuildingOpen}>
              <PopoverTrigger asChild>
                <Button
                  id="building"
                  variant="outline"
                  role="combobox"
                  aria-expanded={buildingOpen}
                  className="w-full justify-between font-normal"
                >
                  {selectedBuilding
                    ? `${selectedBuilding.name} (${selectedBuilding.abbreviation})`
                    : "Select a building..."}
                  <ChevronsUpDown
                    className="ml-2 size-4 shrink-0 opacity-50"
                    aria-hidden="true"
                  />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
                <Command
                  filter={(value, search, keywords) => {
                    const normalizedSearch = search.trim().toLowerCase();
                    if (normalizedSearch.length === 0) {
                      return 1;
                    }

                    const matchesValue = value
                      .toLowerCase()
                      .startsWith(normalizedSearch);
                    const matchesKeyword = (keywords ?? []).some((keyword) =>
                      keyword.toLowerCase().startsWith(normalizedSearch)
                    );

                    return matchesValue || matchesKeyword ? 1 : 0;
                  }}
                >
                  <CommandInput placeholder="Type to find a building..." />
                  <CommandList>
                    <CommandEmpty>No buildings match that search.</CommandEmpty>
                    {BUILDINGS.map((building) => (
                      <CommandItem
                        key={building.id}
                        value={building.name}
                        keywords={[building.abbreviation]}
                        onSelect={() => {
                          setSelectedBuildingId(building.id);
                          setBuildingOpen(false);
                        }}
                      >
                        <Check
                          className={`size-4 ${
                            selectedBuildingId === building.id
                              ? "opacity-100"
                              : "opacity-0"
                          }`}
                          aria-hidden="true"
                        />
                        <span>
                          {building.name} ({building.abbreviation})
                        </span>
                      </CommandItem>
                    ))}
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </div>

          {/* Resource type */}
          <div className="flex flex-col gap-2">
            <Label htmlFor="resource-type" className="text-sm font-semibold">
              Resource Type
            </Label>
            <Popover open={resourceOpen} onOpenChange={setResourceOpen}>
              <PopoverTrigger asChild>
                <Button
                  id="resource-type"
                  variant="outline"
                  role="combobox"
                  aria-expanded={resourceOpen}
                  className="w-full justify-between font-normal"
                >
                  {selectedResourceOption
                    ? selectedResourceOption.label
                    : "Select a resource type..."}
                  <ChevronsUpDown
                    className="ml-2 size-4 shrink-0 opacity-50"
                    aria-hidden="true"
                  />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
                <Command
                  filter={(value, search) => {
                    const normalizedSearch = search.trim().toLowerCase();
                    if (normalizedSearch.length === 0) {
                      return 1;
                    }

                    return value.toLowerCase().startsWith(normalizedSearch)
                      ? 1
                      : 0;
                  }}
                >
                  <CommandInput placeholder="Type to find a resource..." />
                  <CommandList>
                    <CommandEmpty>
                      No resource types match that search.
                    </CommandEmpty>
                    {RESOURCES.map((resource) => (
                      <CommandItem
                        key={resource.id}
                        value={resource.label}
                        onSelect={() => {
                          setSelectedResource(resource.id);
                          if (resource.id !== "other") {
                            setCustomResourceName("");
                          }
                          setResourceOpen(false);
                        }}
                      >
                        <Check
                          className={`size-4 ${
                            selectedResource === resource.id
                              ? "opacity-100"
                              : "opacity-0"
                          }`}
                          aria-hidden="true"
                        />
                        <span>{resource.label}</span>
                      </CommandItem>
                    ))}
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
            {selectedResource === "other" && (
              <div className="mt-2">
                <Label
                  htmlFor="custom-resource-name"
                  className="text-sm font-semibold"
                >
                  Custom Resource Name
                </Label>
                <Textarea
                  id="custom-resource-name"
                  placeholder="Describe the resource that is missing from the checklist"
                  value={customResourceName}
                  onChange={(e) => setCustomResourceName(e.target.value)}
                  rows={2}
                  className="mt-2 resize-none"
                />
              </div>
            )}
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

          {/* Photo upload */}
          <div className="flex flex-col gap-2">
            <Label className="text-sm font-semibold">
              Photo{" "}
              <span className="font-normal text-muted-foreground">
                (optional)
              </span>
            </Label>

            {photoPreview ? (
              <div className="relative rounded-lg overflow-hidden border border-border">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photoPreview}
                  alt="Upload preview"
                  className="w-full h-48 object-cover"
                />
                <button
                  type="button"
                  onClick={removePhoto}
                  className="absolute top-2 right-2 bg-foreground/70 hover:bg-foreground/90 text-background rounded-full p-1 transition-colors cursor-pointer"
                  aria-label="Remove photo"
                >
                  <X className="size-4" />
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center gap-2 cursor-pointer border-2 border-dashed border-border hover:border-primary/40 rounded-lg py-8 px-4 transition-colors">
                <ImagePlus className="size-8 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  Click to upload a photo
                </span>
                <span className="text-xs text-muted-foreground">
                  JPEG, PNG, WebP or GIF. Max 5MB.
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handlePhotoSelect}
                  className="sr-only"
                />
              </label>
            )}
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
            {isPending
              ? isUploading
                ? "Uploading photo..."
                : "Submitting..."
              : "Submit Contribution"}
          </Button>
        </div>
      </div>
    </div>
  );
}
