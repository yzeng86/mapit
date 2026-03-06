"use server";

import { addResource, fetchResources } from "@/lib/google-sheets";
import { BUILDINGS } from "@/lib/campus-data";
import { revalidatePath } from "next/cache";

export interface Contribution {
  id: number;
  building_id: string;
  building_name: string;
  resource_type: string;
  custom_resource_name?: string;
  location_detail: string;
  photo_path?: string;
  contributed_at: string;
  created_at: string;
}

const VALID_TYPES = [
  "gender-neutral-bathroom",
  "menstrual-product",
  "microwave",
  "accessible-entrance",
  "ramp",
  "elevator",
  "fridge",
  "other",
] as const;

const BUILDING_ID_BY_NAME = new Map(
  BUILDINGS.map((building) => [building.name.trim().toLowerCase(), building.id])
);

export async function submitContribution(formData: FormData) {
  const buildingName = formData.get("building_name") as string;
  const resourceType = formData.get("resource_type") as string;
  const customResourceName =
    (formData.get("custom_resource_name") as string)?.trim() || "";
  const locationDetail = formData.get("location_detail") as string;

  if (!buildingName || !resourceType || !locationDetail) {
    return { error: "All fields are required." };
  }

  if (!VALID_TYPES.includes(resourceType as (typeof VALID_TYPES)[number])) {
    return { error: "Invalid resource type." };
  }
  if (resourceType === "other" && !customResourceName) {
    return { error: "Please specify the custom resource name." };
  }

  const photoPath = (formData.get("photo_path") as string) || undefined;

  try {
    const encodedResourceType =
      resourceType === "other" ? `other:${customResourceName}` : resourceType;

    await addResource({
      building_name: buildingName,
      resource_type: encodedResourceType,
      detailed_location: locationDetail.trim(),
      photo_url: photoPath,
    });
  } catch (err) {
    console.error("[v0] Failed to add contribution to Google Sheets:", err);
    return { error: "Failed to submit contribution. Please try again." };
  }

  revalidatePath("/");
  return { success: true };
}

export async function getContributions(): Promise<Contribution[]> {
  try {
    const resources = await fetchResources();

    const contributions = resources.map((resource, index) => {
      const resourceTypeRaw = resource.resource_type.trim();
      let normalizedType = resourceTypeRaw;
      let customResourceName: string | undefined;

      if (resourceTypeRaw.toLowerCase().startsWith("other:")) {
        normalizedType = "other";
        customResourceName = resourceTypeRaw.slice("other:".length).trim() || undefined;
      }

      const buildingNameKey = resource.building_name.trim().toLowerCase();
      const buildingId =
        BUILDING_ID_BY_NAME.get(buildingNameKey) ??
        buildingNameKey.replace(/[^a-z0-9]+/g, "-");
      const contributedAt = resource.data_date.trim();

      return {
        id: index + 1,
        building_id: buildingId,
        building_name: resource.building_name.trim(),
        resource_type: normalizedType,
        custom_resource_name: customResourceName,
        location_detail: resource.detailed_location.trim(),
        photo_path: resource.photo_url?.trim() || undefined,
        contributed_at: contributedAt,
        created_at: contributedAt,
      };
    });

    return contributions.sort((a, b) =>
      b.contributed_at.localeCompare(a.contributed_at)
    );
  } catch (err) {
    console.error("[v0] Failed to read contributions from Google Sheets:", err);
    return [];
  }
}
