import type { ImageSourcePropType } from 'react-native';

import { type BrandCountry, vehicleBrandDirectory } from './vehicleBrandDirectory';

export { brandCountryNames, type BrandCountry } from './vehicleBrandDirectory';

type VehicleBrand = {
  country: BrandCountry;
  aliases: readonly string[];
  logo?: ImageSourcePropType;
};

// 国は日本向け車両の製造地ではなく、ブランドの発祥国。
const brandsWithLogos: Record<string, VehicleBrand> = {
  Abarth: { country: 'IT', aliases: ['アバルト'], logo: require('../../../../assets/vehicle-brands/abarth.png') },
  'Alfa Romeo': { country: 'IT', aliases: ['アルファロメオ'], logo: require('../../../../assets/vehicle-brands/alfaromeo.png') },
  Audi: { country: 'DE', aliases: ['アウディ'], logo: require('../../../../assets/vehicle-brands/audi.png') },
  BMW: { country: 'DE', aliases: ['ビーエムダブリュー'], logo: require('../../../../assets/vehicle-brands/bmw.png') },
  Citroën: { country: 'FR', aliases: ['シトロエン'], logo: require('../../../../assets/vehicle-brands/citroen.png') },
  DS: { country: 'FR', aliases: ['DS Automobiles', 'DSオートモビル', 'ディーエス'], logo: require('../../../../assets/vehicle-brands/dsautomobiles.png') },
  Fiat: { country: 'IT', aliases: ['フィアット'], logo: require('../../../../assets/vehicle-brands/fiat.png') },
  Honda: { country: 'JP', aliases: ['ホンダ', '本田'], logo: require('../../../../assets/vehicle-brands/honda.png') },
  Jaguar: { country: 'GB', aliases: ['ジャガー'], logo: require('../../../../assets/vehicle-brands/jaguar.png') },
  Jeep: { country: 'US', aliases: ['ジープ'], logo: require('../../../../assets/vehicle-brands/jeep.png') },
  'Land Rover': { country: 'GB', aliases: ['ランドローバー'], logo: require('../../../../assets/vehicle-brands/landrover.png') },
  Lexus: { country: 'JP', aliases: ['レクサス'], logo: require('../../../../assets/vehicle-brands/lexus.png') },
  'Mercedes-Benz': { country: 'DE', aliases: ['メルセデス・ベンツ', 'メルセデス', 'ベンツ'], logo: require('../../../../assets/vehicle-brands/mercedesbenz.png') },
  Peugeot: { country: 'FR', aliases: ['プジョー'], logo: require('../../../../assets/vehicle-brands/peugeot.png') },
  Porsche: { country: 'DE', aliases: ['ポルシェ'], logo: require('../../../../assets/vehicle-brands/porsche.png') },
  Renault: { country: 'FR', aliases: ['ルノー'], logo: require('../../../../assets/vehicle-brands/renault.png') },
  Volkswagen: { country: 'DE', aliases: ['フォルクスワーゲン', 'VW'], logo: require('../../../../assets/vehicle-brands/volkswagen.png') },
  Volvo: { country: 'SE', aliases: ['ボルボ'], logo: require('../../../../assets/vehicle-brands/volvo.png') },
  スズキ: { country: 'JP', aliases: ['Suzuki'], logo: require('../../../../assets/vehicle-brands/suzuki.png') },
  スバル: { country: 'JP', aliases: ['Subaru'], logo: require('../../../../assets/vehicle-brands/subaru.png') },
  ダイハツ: { country: 'JP', aliases: ['Daihatsu'], logo: require('../../../../assets/vehicle-brands/daihatsu.png') },
  トヨタ: { country: 'JP', aliases: ['Toyota'], logo: require('../../../../assets/vehicle-brands/toyota.png') },
  マツダ: { country: 'JP', aliases: ['Mazda'], logo: require('../../../../assets/vehicle-brands/mazda.png') },
  三菱: { country: 'JP', aliases: ['三菱自動車', 'Mitsubishi'], logo: require('../../../../assets/vehicle-brands/mitsubishi.png') },
  日産: { country: 'JP', aliases: ['Nissan', 'ニッサン'], logo: require('../../../../assets/vehicle-brands/nissan.png') },
};

const directoryEntries = (Object.entries(vehicleBrandDirectory) as [BrandCountry, (typeof vehicleBrandDirectory)[BrandCountry]][])
  .flatMap(([country, entries]) => entries.map(([name, ...aliases]) => [name, { country, aliases }] as const));

export const vehicleBrands: Readonly<Record<string, VehicleBrand | undefined>> = {
  ...Object.fromEntries(directoryEntries),
  ...brandsWithLogos,
};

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
