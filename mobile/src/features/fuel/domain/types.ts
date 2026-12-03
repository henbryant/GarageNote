export type FuelType = 'regular' | 'premium' | 'diesel';

export type FuelLog = {
  id: string;
  date: string;
  mileage: number | null;
  fuelAmount: number;
  fuelCost: number;
  fuelType: FuelType;
  fuelEfficiency?: number | null;
  reportedEfficiency?: number | null;
  meterEfficiency?: number | null;
  unitPrice?: number | null;
  createdAt: string;
};

export type FuelLogInput = Omit<FuelLog, 'id' | 'createdAt' | 'fuelEfficiency' | 'reportedEfficiency' | 'meterEfficiency' | 'unitPrice'>;
