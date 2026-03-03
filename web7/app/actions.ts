"use server";

import {
  getAllContributions,
  insertContribution,
  type ContributionRow,
} from "@/lib/db";
import { revalidatePath } from "next/cache";

export type Contribution = ContributionRow;

export async function submitContribution(formData: FormData) {
  const buildingId = formData.get("building_id") as string;
  const buildingName = formData.get("building_name") as string;
  const resourceType = formData.get("resource_type") as string;
  const customResourceName =
    (formData.get("custom_resource_name") as string)?.trim() || "";
  const locationDetail = formData.get("location_detail") as string;

  if (!buildingId || !buildingName || !resourceType || !locationDetail) {
    return { error: "All fields are required." };
  }

  const validTypes = [
    "gender-neutral-bathroom",
    "menstrual-product",
    "microwave",
    "accessible-entrance",
    "ramp",
    "elevator",
    "fridge",
    "other",
  ];
  if (!validTypes.includes(resourceType)) {
    return { error: "Invalid resource type." };
  }
  if (resourceType === "other" && !customResourceName) {
    return { error: "Please specify the custom resource name." };
  }

  const photoPath = (formData.get("photo_path") as string) || undefined;

  try {
    insertContribution({
      building_id: buildingId,
      building_name: buildingName,
      resource_type: resourceType,
      custom_resource_name:
        resourceType === "other" ? customResourceName : undefined,
      location_detail: locationDetail.trim(),
      photo_path: photoPath,
      contributed_at: new Date().toISOString(),
    });
  } catch (err) {
    console.error("[v0] Failed to insert contribution:", err);
    return { error: "Failed to submit contribution. Please try again." };
  }

  revalidatePath("/");
  return { success: true };
}

export async function getContributions(): Promise<Contribution[]> {
  try {
    return getAllContributions();
  } catch (err) {
    console.error("[v0] Failed to read contributions:", err);
    return [];
  }
}
