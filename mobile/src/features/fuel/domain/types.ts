export const fuelTypes = ['regular', 'premium', 'diesel'] as const;
export type FuelType = (typeof fuelTypes)[number];
export type FuelUnit = 'kmPerL' | 'lPer100km';

export const isFuelType = (value: string): value is FuelType => fuelTypes.some((type) => type === value);

export type FuelLog = {
  id: string;
  date: string;
  mileage: number | null;
  tripDistance: number | null;
  fuelAmount: number;
  fuelCost: number;
  fuelType: FuelType;
  fuelEfficiency?: number | null;
  reportedEfficiency?: number | null;
  meterEfficiency?: number | null;
  unitPrice?: number | null;
  wasPartialFill?: boolean;
  createdAt: string;
};

export type FuelLogInput = Pick<FuelLog, 'date' | 'tripDistance' | 'fuelAmount' | 'fuelCost' | 'fuelType'> & {
  unitPrice: number | null;
};

export type FuelLogCreateInput = FuelLogInput & Partial<Pick<FuelLog,
  'mileage' | 'wasPartialFill' | 'reportedEfficiency' | 'meterEfficiency'
>>;
