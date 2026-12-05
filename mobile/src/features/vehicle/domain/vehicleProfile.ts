export type VehicleInput = {
  name: string | null;
  manufacturer: string | null;
  model: string | null;
  year: number | null;
  grade: string | null;
  powertrain: string | null;
  displacementLiters: number | null;
  notes: string | null;
  catalogId: string | null;
};

export type VehicleProfile = VehicleInput & {
  id: string;
  photoUri: string | null;
};

export const vehicleTitle = (vehicle: Pick<VehicleInput, 'name' | 'manufacturer' | 'model' | 'grade'>) =>
  vehicle.name || [vehicle.manufacturer, vehicle.model, vehicle.grade].filter(Boolean).join(' ') || '車両資料';
