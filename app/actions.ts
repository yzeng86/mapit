"use server";

import { addResource } from "@/lib/google-sheets";
import { revalidatePath } from "next/cache";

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
