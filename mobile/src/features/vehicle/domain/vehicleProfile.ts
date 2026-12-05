import type { VehicleSpecifications } from './vehicleSpecifications';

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
  specifications: VehicleSpecifications;
};

export type VehicleProfile = Omit<VehicleInput, 'specifications'> & {
  id: string;
  photoUri: string | null;
  specifications: VehicleSpecifications | null;
};

export const vehicleTitle = (vehicle: Pick<VehicleInput, 'name' | 'manufacturer' | 'model' | 'grade'>) =>
  vehicle.name || [vehicle.manufacturer, vehicle.model, vehicle.grade].filter(Boolean).join(' ') || '車両資料';
