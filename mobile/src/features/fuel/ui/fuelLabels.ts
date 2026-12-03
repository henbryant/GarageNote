import { fuelTypes, type FuelType } from '../domain/types';

export const fuelLabels: Record<FuelType, string> = {
  regular: 'レギュラー',
  premium: 'ハイオク',
  diesel: '軽油',
};

export const fuelOptions = fuelTypes.map((value) => ({ value, label: fuelLabels[value] }));
