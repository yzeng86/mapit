"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export interface Contribution {
  id: string;
  building_id: string;
  building_name: string;
  resource_type: string;
  location_detail: string;
  contributed_at: string;
  created_at: string;
}

export async function submitContribution(formData: FormData) {
  const buildingId = formData.get("building_id") as string;
  const buildingName = formData.get("building_name") as string;
  const resourceType = formData.get("resource_type") as string;
  const locationDetail = formData.get("location_detail") as string;

  if (!buildingId || !buildingName || !resourceType || !locationDetail) {
    return { error: "All fields are required." };
  }

  const validTypes = [
    "gender-neutral-bathroom",
    "menstrual-product",
    "microwave",
    "accessible-entrance",
  ];
  if (!validTypes.includes(resourceType)) {
    return { error: "Invalid resource type." };
  }

  const supabase = await createClient();

  const { error } = await supabase.from("contributions").insert({
    building_id: buildingId,
    building_name: buildingName,
    resource_type: resourceType,
    location_detail: locationDetail.trim(),
    contributed_at: new Date().toISOString(),
  });

  if (error) {
    return { error: "Failed to submit contribution. Please try again." };
  }

  revalidatePath("/");
  return { success: true };
}

export async function getContributions(): Promise<Contribution[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("contributions")
    .select("*")
    .order("contributed_at", { ascending: false });

  if (error) {
    return [];
  }

  return (data ?? []) as Contribution[];
}
