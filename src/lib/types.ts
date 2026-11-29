export type CountryCode = "AE" | "RU" | "GB" | "US" | "DE";

export type AppLang = "en" | "ru";
export type SosCardLang = "en" | "ar" | "ru";
export type TabId = "home" | "health" | "sos" | "meds" | "docs" | "profile";

export interface ChildProfile {
  name: string;
  fullName: string;
  dob: string; // YYYY-MM-DD
  placeOfBirth: string;
  nurserySchool: string;
  fromCountry: CountryCode;
  currentCountry: CountryCode;
  photoDataUrl?: string;
  consentRecordedAt?: string;
  consentVersion?: string;
  needsConsentReconfirm?: boolean;
}

export type VaccineStatus = "done" | "due" | "overdue" | "skipped";

export interface VaccineRecord {
  id: string;
  vaccine: string;
  dose: string;
  date: string; // YYYY-MM-DD
  status: VaccineStatus;
  clinic: string;
  batch: string;
  country: string;
  fromSchedule?: boolean;
}

export interface EmergencyCard {
  bloodType: string;
  allergies: string;
  conditions: string;
  medications: string;
  pediatrician: string;
  doctorPhone: string;
  insurance: string;
  policyNumber: string;
  parent: string;
  parentPhone: string;
  secondContact: string;
  secondContactPhone: string;
  notes: string;
}

export interface TrustedPerson {
  id: string;
  name: string;
  role: string;
  access: "emergency" | "full";
}

export interface MedicineItem {
  id: string;
  homeName: string;
  purpose: string;
  ingredient: string;
  category: "OTC" | "Rx" | "formula";
  safetyNote?: string;
  equivalents: Record<CountryCode, string[]>;
}

export type DocCategory =
  | "Identity"
  | "Medical"
  | "School"
  | "Visa"
  | "Insurance"
  | "Other";

export interface DocItem {
  id: string;
  title: string;
  category: DocCategory;
  languages: string;
  expires: string;
  notes?: string;
  fileName?: string;
  fileDataUrl?: string;
}

export interface GrowthMeasurement {
  id: string;
  date: string; // YYYY-MM-DD
  weightKg: number;
  heightCm: number;
}

export interface ActivityLogEntry {
  id: string;
  timestamp: string;
  action: string;
}

export interface KidIdStore {
  lang: AppLang;
  profile: ChildProfile | null;
  vaccines: VaccineRecord[];
  emergencyCard: EmergencyCard;
  trustedCircle: TrustedPerson[];
  medicines: MedicineItem[];
  documents: DocItem[];
  growth: GrowthMeasurement[];
  activityLog: ActivityLogEntry[];
}
