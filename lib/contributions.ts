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
