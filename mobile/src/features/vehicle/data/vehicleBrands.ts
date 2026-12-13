import type { ImageSourcePropType } from 'react-native';

import { type BrandCountry, vehicleBrandDirectory } from './vehicleBrandDirectory';
import { vehicleBrandLogos } from './vehicleBrandLogos';

export { brandCountryNames, type BrandCountry } from './vehicleBrandDirectory';

type VehicleBrand = {
  country: BrandCountry;
  aliases: readonly string[];
  logo?: ImageSourcePropType;
};

// 国は日本向け車両の製造地ではなく、ブランドの発祥国。
const primaryBrands: Record<string, Omit<VehicleBrand, 'logo'>> = {
  Abarth: { country: 'IT', aliases: ['アバルト'] },
  'Alfa Romeo': { country: 'IT', aliases: ['アルファロメオ'] },
  Audi: { country: 'DE', aliases: ['アウディ'] },
  BMW: { country: 'DE', aliases: ['ビーエムダブリュー'] },
  Citroën: { country: 'FR', aliases: ['シトロエン'] },
  DS: { country: 'FR', aliases: ['DS Automobiles', 'DSオートモビル', 'ディーエス'] },
  Fiat: { country: 'IT', aliases: ['フィアット'] },
  Honda: { country: 'JP', aliases: ['ホンダ', '本田'] },
  Jaguar: { country: 'GB', aliases: ['ジャガー'] },
  Jeep: { country: 'US', aliases: ['ジープ'] },
  'Land Rover': { country: 'GB', aliases: ['ランドローバー'] },
  Lexus: { country: 'JP', aliases: ['レクサス'] },
  'Mercedes-Benz': { country: 'DE', aliases: ['メルセデス・ベンツ', 'メルセデス', 'ベンツ'] },
  Peugeot: { country: 'FR', aliases: ['プジョー'] },
  Porsche: { country: 'DE', aliases: ['ポルシェ'] },
  Renault: { country: 'FR', aliases: ['ルノー'] },
  Volkswagen: { country: 'DE', aliases: ['フォルクスワーゲン', 'VW'] },
  Volvo: { country: 'SE', aliases: ['ボルボ'] },
  スズキ: { country: 'JP', aliases: ['Suzuki'] },
  スバル: { country: 'JP', aliases: ['Subaru'] },
  ダイハツ: { country: 'JP', aliases: ['Daihatsu'] },
  トヨタ: { country: 'JP', aliases: ['Toyota'] },
  マツダ: { country: 'JP', aliases: ['Mazda'] },
  三菱: { country: 'JP', aliases: ['三菱自動車', 'Mitsubishi'] },
  日産: { country: 'JP', aliases: ['Nissan', 'ニッサン'] },
};

const directoryEntries = (Object.entries(vehicleBrandDirectory) as [BrandCountry, (typeof vehicleBrandDirectory)[BrandCountry]][])
  .flatMap(([country, entries]) => entries.map(([name, ...aliases]) => [name, { country, aliases }] as const));

const brandDetails = { ...Object.fromEntries(directoryEntries), ...primaryBrands };

export const vehicleBrands: Readonly<Record<string, VehicleBrand | undefined>> = Object.fromEntries(
  Object.entries(brandDetails).map(([name, details]) => [name, { ...details, logo: vehicleBrandLogos[name] }]),
);

export const catalogSearchText = (value: string) => value.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f\s・'’\-‐‑]+/g, '');

export const findVehicleBrand = (manufacturer: string | null, displayName: string) => {
  const input = catalogSearchText(manufacturer || displayName);
  if (!input) return undefined;

  for (const [name, brand] of Object.entries(vehicleBrands)) {
    if (brand && [name, ...brand.aliases].some((alias) => {
      const candidate = catalogSearchText(alias);
      return manufacturer ? candidate === input : input.startsWith(candidate);
    })) return brand;
  }
};
