import { useMemo, useState } from 'react';
import { FlatList, Keyboard, KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Button, EmptyState, Field, Segments } from '../../../shared/components/Controls';
import { Icon } from '../../../shared/components/Icon';
import { colors, ui } from '../../../shared/theme';
import { brandCountryNames, catalogSearchText, type BrandCountry, vehicleBrands } from '../data/vehicleBrands';
import {
  type CatalogVehicle, getCatalogManufacturers, getCatalogModels, getCatalogVariants,
} from '../data/vehicleCatalog';
import { VehicleBrandLogo } from './VehicleBrandLogo';

const originOptions = [
  { value: 'all', label: 'すべて' },
  { value: 'domestic', label: '日本車' },
  { value: 'foreign', label: '外車' },
] as const;

type OriginFilter = (typeof originOptions)[number]['value'];
type CountryFilter = 'all' | Exclude<BrandCountry, 'JP'>;
const primaryCountries: readonly CountryFilter[] = ['all', 'DE', 'IT', 'FR', 'GB', 'US', 'SE'];
const otherCountries = (Object.keys(brandCountryNames) as BrandCountry[]).filter(
  (value): value is Exclude<BrandCountry, 'JP'> => value !== 'JP' && !primaryCountries.includes(value),
);
const countryLabel = (value: CountryFilter) => value === 'all' ? 'すべての国' : brandCountryNames[value];

const variantYearLabel = ({ year, listedYear, publicationMonth, specifications }: CatalogVehicle) => {
  if (specifications?.releaseMonth) return `${specifications.releaseMonth}発売`;
  if (year !== null) return `${year}年`;
  if (listedYear) return `${listedYear}年末掲載`;
  if (publicationMonth) return `${publicationMonth}掲載`;
};

export const VehicleCatalogPicker = ({ onSelect, onManual, onClose }: {
  onSelect: (vehicle: CatalogVehicle) => void;
  onManual: (manufacturer: string, model?: string) => void;
  onClose: () => void;
}) => {
  const [origin, setOrigin] = useState<OriginFilter>('all');
  const [country, setCountry] = useState<CountryFilter>('all');
  const [countryOpen, setCountryOpen] = useState(false);
  const [manufacturer, setManufacturer] = useState<string>();
  const [model, setModel] = useState<string>();
  const [query, setQuery] = useState('');

  const options = useMemo(() => {
    if (countryOpen) {
      return otherCountries.map((value) => ({
        key: value,
        title: countryLabel(value),
        detail: '',
        aliases: [],
        onPress: () => {
          Keyboard.dismiss();
          setCountry(value);
          setCountryOpen(false);
          setQuery('');
        },
      }));
    }
    if (manufacturer && model) {
      return getCatalogVariants(manufacturer, model).map((vehicle) => ({
        key: vehicle.id,
        title: vehicle.modelOnly ? '車種名を使う' : [variantYearLabel(vehicle), vehicle.grade].filter(Boolean).join(' · ') || vehicle.model,
        detail: [
          vehicle.powertrain,
          vehicle.displacementLiters !== null ? `${vehicle.displacementLiters} L` : null,
          vehicle.configuration ?? [vehicle.specifications?.drive, vehicle.specifications?.transmission].filter(Boolean).join(' · '),
          vehicle.specifications?.enginePower ?? vehicle.specifications?.systemPower,
          vehicle.modelOnly ? '詳細諸元は手入力できます' : null,
        ].filter(Boolean).join(' · '),
        onPress: () => onSelect(vehicle),
        aliases: [],
      }));
    }
    const names = manufacturer ? getCatalogModels(manufacturer) : getCatalogManufacturers().filter((name) => {
      const brandCountry = vehicleBrands[name]?.country;
      if (origin === 'domestic') return brandCountry === 'JP';
      if (origin === 'foreign') return !!brandCountry && brandCountry !== 'JP' && (country === 'all' || country === brandCountry);
      return true;
    });
    return names.map((name) => {
      const brand = manufacturer ? undefined : vehicleBrands[name];
      const countryName = brand ? brandCountryNames[brand.country] : '';
      const japaneseAlias = brand?.aliases.find((alias) => /[ァ-ヺ一-龠]/.test(alias));
      return {
        key: name,
        title: name,
        detail: [japaneseAlias, countryName].filter(Boolean).join(' · '),
        aliases: brand ? [...brand.aliases, `${countryName}車`] : [],
        onPress: () => {
          Keyboard.dismiss();
          setQuery('');
          if (manufacturer) setModel(name);
          else setManufacturer(name);
        },
      };
    });
  }, [manufacturer, model, origin, country, countryOpen, onSelect]);

  const title = countryOpen ? '国・地域を選択' : model ? '年式・グレード・型式を選択' : manufacturer ? '車種を選択' : 'メーカーを選択';
  const queryText = catalogSearchText(query);
  const otherCountrySelected = !primaryCountries.includes(country);
  const results = options.filter(({ title, detail, aliases }) => (
    [title, detail, ...aliases].some((text) => catalogSearchText(text).includes(queryText))
  ));

  const goBack = () => {
    Keyboard.dismiss();
    setQuery('');
    if (countryOpen) setCountryOpen(false);
    else if (model) setModel(undefined);
    else if (manufacturer) setManufacturer(undefined);
    else onClose();
  };

  return (
    <Modal transparent animationType="fade" onRequestClose={goBack} supportedOrientations={['portrait', 'landscape']}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessible={false} />
        <View style={[ui.card, styles.dialog]} accessibilityViewIsModal>
          <View style={styles.header}>
            <Text style={ui.section} accessibilityRole="header">{title}</Text>
            {manufacturer && (
              <View style={ui.row}>
                <VehicleBrandLogo source={vehicleBrands[manufacturer]?.logo} />
                <Text style={[ui.label, ui.grow]}>{[manufacturer, model].filter(Boolean).join(' / ')}</Text>
              </View>
            )}
          </View>
          {!manufacturer && !countryOpen && <Segments options={originOptions} selected={origin} onSelect={setOrigin} />}
          {!manufacturer && !countryOpen && origin === 'foreign' && (
            <View style={styles.countries}>
              {primaryCountries.map((value) => {
                const selected = country === value;
                return (
                  <Pressable
                    key={value}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    onPress={() => setCountry(value)}
                    style={({ pressed }) => [styles.country, selected && styles.countrySelected, pressed && ui.pressed]}
                  >
                    <Text style={[ui.label, selected && styles.countrySelectedText]}>{countryLabel(value)}</Text>
                  </Pressable>
                );
              })}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={otherCountrySelected ? `その他の国・地域：${countryLabel(country)}` : 'その他の国・地域'}
                accessibilityState={{ selected: otherCountrySelected }}
                onPress={() => {
                  setQuery('');
                  setCountryOpen(true);
                }}
                style={({ pressed }) => [ui.row, styles.country, otherCountrySelected && styles.countrySelected, pressed && ui.pressed]}
              >
                <Text style={[ui.label, otherCountrySelected && styles.countrySelectedText]}>
                  {otherCountrySelected ? countryLabel(country) : 'その他'}
                </Text>
                <Icon name="right" size={12} color={otherCountrySelected ? colors.surface : colors.olive} />
              </Pressable>
            </View>
          )}
          <Field
            label="候補を絞り込む"
            placeholder={countryOpen ? '国・地域名' : model ? '年式・グレード・型式' : manufacturer ? '車種名' : 'メーカー名'}
            value={query}
            onChangeText={setQuery}
            autoCorrect={false}
            autoCapitalize="none"
          />
          <FlatList
            key={title}
            style={styles.list}
            contentContainerStyle={styles.options}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            data={results}
            keyExtractor={(option) => option.key}
            ListEmptyComponent={<EmptyState icon="car" title={manufacturer && !model && !options.length ? 'このメーカーの車種は手入力できます' : '候補がありません'} />}
            renderItem={({ item: option }) => (
              <Pressable
                accessibilityRole="button"
                accessibilityState={countryOpen ? { selected: option.key === country } : undefined}
                onPress={option.onPress}
                style={({ pressed }) => [ui.row, styles.option, pressed && ui.pressed]}
              >
                {!manufacturer && !countryOpen && <VehicleBrandLogo source={vehicleBrands[option.key]?.logo} />}
                <View style={ui.grow}>
                  <Text style={ui.label}>{option.title}</Text>
                  {!!option.detail && <Text style={ui.muted}>{option.detail}</Text>}
                </View>
                <Icon name="right" size={14} color={colors.muted} />
              </Pressable>
            )}
          />
          <View style={ui.row}>
            {(manufacturer || countryOpen) && <View style={ui.grow}><Button label="戻る" variant="secondary" onPress={goBack} /></View>}
            {!countryOpen && (
              <View style={ui.grow}>
                <Button label="手入力する" variant="secondary" onPress={() => manufacturer ? onManual(manufacturer, model) : onClose()} />
              </View>
            )}
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 12, backgroundColor: '#1A211666' },
  dialog: { width: '100%', maxWidth: 480, height: '88%', maxHeight: 650, gap: 10 },
  header: { gap: 3 },
  countries: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  country: { minHeight: 44, paddingHorizontal: 8, justifyContent: 'center', borderRadius: 12, backgroundColor: colors.soft },
  countrySelected: { backgroundColor: colors.olive },
  countrySelectedText: { color: colors.surface },
  list: { flex: 1 },
  options: { gap: 6 },
  option: { minHeight: 48, borderRadius: 12, padding: 10, backgroundColor: colors.background },
});
