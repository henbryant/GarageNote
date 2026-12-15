export type RootStackParamList = {
  MainTabs: undefined;
  Settings: undefined;
  CarNewsArticle: { url: string };
  VehicleNotes: undefined;
  VehicleForm: { id: string } | undefined;
  RecordImport: undefined;
  FuelLogDetail: { id: string };
  FuelLogCreate: undefined;
  FuelLogEdit: { id: string };
  MaintenanceLogDetail: { id: string };
  MaintenanceLogCreate: undefined;
  MaintenanceLogEdit: { id: string };
  ExpirationEdit: { type?: 'vehicleInspection' | 'insurance' | 'tireReplacement' } | undefined;
};

export type MainTabParamList = {
  HomeTab: undefined;
  LogsTab: undefined;
  ExpirationTab: undefined;
  AnalyticsTab: undefined;
};

export type LogsStackParamList = {
  LogsHome: undefined;
  FuelLogDetail: { id: string };
  MaintenanceLogDetail: { id: string };
};
