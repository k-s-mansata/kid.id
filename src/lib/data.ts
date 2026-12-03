import {
  AppLang,
  CountryCode,
  EmergencyCard,
  KidIdStore,
  MedicineItem,
  VaccineRecord,
} from "./types";

export interface EmergencyServiceButton {
  kind: "emergency" | "ambulance" | "police" | "fire";
  number: string;
}

export interface CountryMeta {
  code: CountryCode;
  short: string;
  name: string;
  nameRu: string;
  emergencyButtons: EmergencyServiceButton[];
}

export const COUNTRIES: CountryMeta[] = [
  {
    code: "AE",
    short: "UAE",
    name: "UAE",
    nameRu: "ОАЭ",
    emergencyButtons: [
      { kind: "ambulance", number: "998" },
      { kind: "police", number: "999" },
      { kind: "fire", number: "997" },
    ],
  },
  {
    code: "RU",
    short: "RU",
    name: "Russia",
    nameRu: "Россия",
    emergencyButtons: [
      { kind: "emergency", number: "112" },
      { kind: "ambulance", number: "103" },
      { kind: "police", number: "102" },
      { kind: "fire", number: "101" },
    ],
  },
  {
    code: "GB",
    short: "UK",
    name: "United Kingdom",
    nameRu: "Великобритания",
    emergencyButtons: [
      { kind: "emergency", number: "999" },
      { kind: "emergency", number: "112" },
    ],
  },
  {
    code: "US",
    short: "US",
    name: "United States",
    nameRu: "США",
    emergencyButtons: [{ kind: "emergency", number: "911" }],
  },
  {
    code: "DE",
    short: "DE",
    name: "Germany",
    nameRu: "Германия",
    emergencyButtons: [
      { kind: "ambulance", number: "112" },
      { kind: "police", number: "110" },
    ],
  },
];

export const VACCINE_OPTIONS: string[] = [
  "BCG (tuberculosis)",
  "Hepatitis B",
  "DTaP / DTP (diphtheria, tetanus, pertussis)",
  "Polio (IPV)",
  "Hib",
  "Pneumococcal (PCV)",
  "Rotavirus",
  "MMR (measles, mumps, rubella)",
  "Varicella",
  "Hepatitis A",
  "Meningococcal ACWY",
  "Meningococcal B",
  "Influenza",
];

const VACCINE_RU_MAP: Record<string, string> = {
  "BCG (tuberculosis)": "БЦЖ (туберкулёз)",
  "Hepatitis B": "Гепатит B",
  "DTaP / DTP (diphtheria, tetanus, pertussis)": "АКДС / Пентаксим (DTaP)",
  "Polio (IPV)": "Полиомиелит (IPV)",
  Hib: "ХИБ-инфекция (Hib)",
  "Pneumococcal (PCV)": "Пневмококк (PCV)",
  Rotavirus: "Ротавирус",
  "MMR (measles, mumps, rubella)": "Корь, краснуха, паротит (MMR)",
  Varicella: "Ветряная оспа",
  "Hepatitis A": "Гепатит A",
  "Meningococcal ACWY": "Менингококк ACWY",
  "Meningococcal B": "Менингококк B",
  Influenza: "Грипп",
};

export function translateVaccineName(name: string, lang: AppLang): string {
  if (lang === "en") return name;
  return VACCINE_RU_MAP[name] || name;
}

const DOSE_RU: Record<string, string> = {
  "1st": "1-я доза",
  "2nd": "2-я доза",
  "3rd": "3-я доза",
  "4th": "4-я доза",
  booster: "ревакцинация",
  "2nd booster": "2-я ревакцинация",
  "pre-school": "перед школой",
  yearly: "ежегодно",
};

const NONE_RU: Record<string, string> = {
  "none known": "Нет известных",
  none: "Нет",
  "no known allergies": "Нет известных аллергий",
};

/** "None known" / "None" placeholders in the UI language; real values are left as typed. */
export function translateNone(value: string, lang: AppLang): string {
  if (lang === "en" || !value) return value;
  return NONE_RU[value.trim().toLowerCase()] ?? value;
}

/** Schedule age labels ("birth", "2 m", "6 w") in the UI language. */
export function translateAgeLabel(label: string, lang: AppLang): string {
  if (lang === "en") return label;
  if (label === "birth") return "при рождении";
  return label.replace(/ m$/, " мес").replace(/ w$/, " нед");
}

/** True once the parent has entered any of the facts a rescuer needs. */
export function isEmergencyCardStarted(card: EmergencyCard): boolean {
  const blood = (card.bloodType || "").trim();
  return Boolean(
    (blood && blood !== "Unknown") ||
      card.allergies?.trim() ||
      card.conditions?.trim() ||
      card.parentPhone?.trim()
  );
}

/** Schedule dose labels ("1st", "booster") in the UI language; free text is left as typed. */
export function translateDose(dose: string, lang: AppLang): string {
  if (lang === "en" || !dose) return dose;
  return DOSE_RU[dose.trim().toLowerCase()] ?? dose;
}

export function normalizeVaccineKey(name: string): string {
  const n = name.toLowerCase();
  if (n.includes("bcg")) return "bcg";
  if (n.includes("hepatitis b")) return "hepb";
  if (n.includes("dtap") || n.includes("dtp")) return "dtap";
  if (n.includes("polio")) return "polio";
  if (n === "hib" || n.startsWith("hib")) return "hib";
  if (n.includes("pneumococcal")) return "pcv";
  if (n.includes("rotavirus")) return "rota";
  if (n.includes("mmr")) return "mmr";
  if (n.includes("varicella")) return "varicella";
  if (n.includes("hepatitis a")) return "hepa";
  if (n.includes("meningococcal acwy")) return "menacwy";
  if (n.includes("meningococcal b")) return "menb";
  if (n.includes("influenza")) return "flu";
  return n;
}

export interface ScheduleDose {
  vaccine: string;
  dose: string;
  dueMonths: number;
  ageLabel: string;
}

export const NATIONAL_SCHEDULES: Record<CountryCode, ScheduleDose[]> = {
  AE: [
    { vaccine: "Hepatitis B", dose: "1st", dueMonths: 0, ageLabel: "birth" },
    { vaccine: "BCG (tuberculosis)", dose: "1st", dueMonths: 0, ageLabel: "birth" },
    { vaccine: "DTaP / DTP (diphtheria, tetanus, pertussis)", dose: "1st", dueMonths: 2, ageLabel: "2 m" },
    { vaccine: "Polio (IPV)", dose: "1st", dueMonths: 2, ageLabel: "2 m" },
    { vaccine: "Hib", dose: "1st", dueMonths: 2, ageLabel: "2 m" },
    { vaccine: "Hepatitis B", dose: "2nd", dueMonths: 2, ageLabel: "2 m" },
    { vaccine: "Pneumococcal (PCV)", dose: "1st", dueMonths: 2, ageLabel: "2 m" },
    { vaccine: "Rotavirus", dose: "1st", dueMonths: 2, ageLabel: "2 m" },
    { vaccine: "DTaP / DTP (diphtheria, tetanus, pertussis)", dose: "2nd", dueMonths: 4, ageLabel: "4 m" },
    { vaccine: "Polio (IPV)", dose: "2nd", dueMonths: 4, ageLabel: "4 m" },
    { vaccine: "Hib", dose: "2nd", dueMonths: 4, ageLabel: "4 m" },
    { vaccine: "Pneumococcal (PCV)", dose: "2nd", dueMonths: 4, ageLabel: "4 m" },
    { vaccine: "Rotavirus", dose: "2nd", dueMonths: 4, ageLabel: "4 m" },
    { vaccine: "DTaP / DTP (diphtheria, tetanus, pertussis)", dose: "3rd", dueMonths: 6, ageLabel: "6 m" },
    { vaccine: "Polio (IPV)", dose: "3rd", dueMonths: 6, ageLabel: "6 m" },
    { vaccine: "Hib", dose: "3rd", dueMonths: 6, ageLabel: "6 m" },
    { vaccine: "Hepatitis B", dose: "3rd", dueMonths: 6, ageLabel: "6 m" },
    { vaccine: "Rotavirus", dose: "3rd", dueMonths: 6, ageLabel: "6 m" },
    { vaccine: "MMR (measles, mumps, rubella)", dose: "1st", dueMonths: 12, ageLabel: "12 m" },
    { vaccine: "Varicella", dose: "1st", dueMonths: 12, ageLabel: "12 m" },
    { vaccine: "Pneumococcal (PCV)", dose: "booster", dueMonths: 12, ageLabel: "12 m" },
    { vaccine: "Hepatitis A", dose: "1st", dueMonths: 12, ageLabel: "12 m" },
    { vaccine: "DTaP / DTP (diphtheria, tetanus, pertussis)", dose: "booster", dueMonths: 18, ageLabel: "18 m" },
    { vaccine: "Polio (IPV)", dose: "booster", dueMonths: 18, ageLabel: "18 m" },
    { vaccine: "Hib", dose: "booster", dueMonths: 18, ageLabel: "18 m" },
    { vaccine: "MMR (measles, mumps, rubella)", dose: "2nd", dueMonths: 18, ageLabel: "18 m" },
    { vaccine: "Hepatitis A", dose: "2nd", dueMonths: 18, ageLabel: "18 m" },
    { vaccine: "Varicella", dose: "2nd", dueMonths: 24, ageLabel: "24 m" },
    { vaccine: "DTaP / DTP (diphtheria, tetanus, pertussis)", dose: "pre-school", dueMonths: 60, ageLabel: "60 m" },
    { vaccine: "Polio (IPV)", dose: "pre-school", dueMonths: 60, ageLabel: "60 m" },
  ],
  RU: [
    { vaccine: "Hepatitis B", dose: "1st", dueMonths: 0, ageLabel: "birth" },
    { vaccine: "BCG (tuberculosis)", dose: "1st", dueMonths: 0, ageLabel: "birth" },
    { vaccine: "Hepatitis B", dose: "2nd", dueMonths: 1, ageLabel: "1 m" },
    { vaccine: "Pneumococcal (PCV)", dose: "1st", dueMonths: 2, ageLabel: "2 m" },
    { vaccine: "DTaP / DTP (diphtheria, tetanus, pertussis)", dose: "1st", dueMonths: 3, ageLabel: "3 m" },
    { vaccine: "Polio (IPV)", dose: "1st", dueMonths: 3, ageLabel: "3 m" },
    { vaccine: "Hib", dose: "1st", dueMonths: 3, ageLabel: "3 m" },
    { vaccine: "DTaP / DTP (diphtheria, tetanus, pertussis)", dose: "2nd", dueMonths: 4.5, ageLabel: "4.5 m" },
    { vaccine: "Polio (IPV)", dose: "2nd", dueMonths: 4.5, ageLabel: "4.5 m" },
    { vaccine: "Hib", dose: "2nd", dueMonths: 4.5, ageLabel: "4.5 m" },
    { vaccine: "Pneumococcal (PCV)", dose: "2nd", dueMonths: 4.5, ageLabel: "4.5 m" },
    { vaccine: "DTaP / DTP (diphtheria, tetanus, pertussis)", dose: "3rd", dueMonths: 6, ageLabel: "6 m" },
    { vaccine: "Polio (IPV)", dose: "3rd", dueMonths: 6, ageLabel: "6 m" },
    { vaccine: "Hib", dose: "3rd", dueMonths: 6, ageLabel: "6 m" },
    { vaccine: "Hepatitis B", dose: "3rd", dueMonths: 6, ageLabel: "6 m" },
    { vaccine: "MMR (measles, mumps, rubella)", dose: "1st", dueMonths: 12, ageLabel: "12 m" },
    { vaccine: "Pneumococcal (PCV)", dose: "booster", dueMonths: 15, ageLabel: "15 m" },
    { vaccine: "DTaP / DTP (diphtheria, tetanus, pertussis)", dose: "booster", dueMonths: 18, ageLabel: "18 m" },
    { vaccine: "Polio (IPV)", dose: "booster", dueMonths: 18, ageLabel: "18 m" },
    { vaccine: "Hib", dose: "booster", dueMonths: 18, ageLabel: "18 m" },
    { vaccine: "Polio (IPV)", dose: "2nd booster", dueMonths: 20, ageLabel: "20 m" },
  ],
  GB: [
    { vaccine: "DTaP / DTP (diphtheria, tetanus, pertussis)", dose: "1st", dueMonths: 2, ageLabel: "2 m" },
    { vaccine: "Polio (IPV)", dose: "1st", dueMonths: 2, ageLabel: "2 m" },
    { vaccine: "Hib", dose: "1st", dueMonths: 2, ageLabel: "2 m" },
    { vaccine: "Hepatitis B", dose: "1st", dueMonths: 2, ageLabel: "2 m" },
    { vaccine: "Meningococcal B", dose: "1st", dueMonths: 2, ageLabel: "2 m" },
    { vaccine: "Rotavirus", dose: "1st", dueMonths: 2, ageLabel: "2 m" },
    { vaccine: "DTaP / DTP (diphtheria, tetanus, pertussis)", dose: "2nd", dueMonths: 3, ageLabel: "3 m" },
    { vaccine: "Polio (IPV)", dose: "2nd", dueMonths: 3, ageLabel: "3 m" },
    { vaccine: "Hib", dose: "2nd", dueMonths: 3, ageLabel: "3 m" },
    { vaccine: "Pneumococcal (PCV)", dose: "1st", dueMonths: 3, ageLabel: "3 m" },
    { vaccine: "Rotavirus", dose: "2nd", dueMonths: 3, ageLabel: "3 m" },
    { vaccine: "DTaP / DTP (diphtheria, tetanus, pertussis)", dose: "3rd", dueMonths: 4, ageLabel: "4 m" },
    { vaccine: "Polio (IPV)", dose: "3rd", dueMonths: 4, ageLabel: "4 m" },
    { vaccine: "Hib", dose: "3rd", dueMonths: 4, ageLabel: "4 m" },
    { vaccine: "Meningococcal B", dose: "2nd", dueMonths: 4, ageLabel: "4 m" },
    { vaccine: "MMR (measles, mumps, rubella)", dose: "1st", dueMonths: 12, ageLabel: "12 m" },
    { vaccine: "Pneumococcal (PCV)", dose: "booster", dueMonths: 12, ageLabel: "12 m" },
    { vaccine: "Meningococcal ACWY", dose: "1st", dueMonths: 12, ageLabel: "12 m" },
    { vaccine: "Meningococcal B", dose: "booster", dueMonths: 12, ageLabel: "12 m" },
    { vaccine: "Influenza", dose: "yearly", dueMonths: 24, ageLabel: "24 m" },
  ],
  US: [
    { vaccine: "Hepatitis B", dose: "1st", dueMonths: 0, ageLabel: "birth" },
    { vaccine: "Hepatitis B", dose: "2nd", dueMonths: 1, ageLabel: "1 m" },
    { vaccine: "DTaP / DTP (diphtheria, tetanus, pertussis)", dose: "1st", dueMonths: 2, ageLabel: "2 m" },
    { vaccine: "Polio (IPV)", dose: "1st", dueMonths: 2, ageLabel: "2 m" },
    { vaccine: "Hib", dose: "1st", dueMonths: 2, ageLabel: "2 m" },
    { vaccine: "Pneumococcal (PCV)", dose: "1st", dueMonths: 2, ageLabel: "2 m" },
    { vaccine: "Rotavirus", dose: "1st", dueMonths: 2, ageLabel: "2 m" },
    { vaccine: "DTaP / DTP (diphtheria, tetanus, pertussis)", dose: "2nd", dueMonths: 4, ageLabel: "4 m" },
    { vaccine: "Polio (IPV)", dose: "2nd", dueMonths: 4, ageLabel: "4 m" },
    { vaccine: "Hib", dose: "2nd", dueMonths: 4, ageLabel: "4 m" },
    { vaccine: "Pneumococcal (PCV)", dose: "2nd", dueMonths: 4, ageLabel: "4 m" },
    { vaccine: "Rotavirus", dose: "2nd", dueMonths: 4, ageLabel: "4 m" },
    { vaccine: "DTaP / DTP (diphtheria, tetanus, pertussis)", dose: "3rd", dueMonths: 6, ageLabel: "6 m" },
    { vaccine: "Polio (IPV)", dose: "3rd", dueMonths: 6, ageLabel: "6 m" },
    { vaccine: "Hepatitis B", dose: "3rd", dueMonths: 6, ageLabel: "6 m" },
    { vaccine: "Influenza", dose: "yearly", dueMonths: 6, ageLabel: "6 m" },
    { vaccine: "MMR (measles, mumps, rubella)", dose: "1st", dueMonths: 12, ageLabel: "12 m" },
    { vaccine: "Varicella", dose: "1st", dueMonths: 12, ageLabel: "12 m" },
    { vaccine: "Hepatitis A", dose: "1st", dueMonths: 12, ageLabel: "12 m" },
    { vaccine: "DTaP / DTP (diphtheria, tetanus, pertussis)", dose: "booster", dueMonths: 15, ageLabel: "15 m" },
    { vaccine: "Hepatitis A", dose: "2nd", dueMonths: 18, ageLabel: "18 m" },
  ],
  DE: [
    { vaccine: "Rotavirus", dose: "1st", dueMonths: 1.5, ageLabel: "6 w" },
    { vaccine: "DTaP / DTP (diphtheria, tetanus, pertussis)", dose: "1st", dueMonths: 2, ageLabel: "2 m" },
    { vaccine: "Polio (IPV)", dose: "1st", dueMonths: 2, ageLabel: "2 m" },
    { vaccine: "Hib", dose: "1st", dueMonths: 2, ageLabel: "2 m" },
    { vaccine: "Hepatitis B", dose: "1st", dueMonths: 2, ageLabel: "2 m" },
    { vaccine: "Pneumococcal (PCV)", dose: "1st", dueMonths: 2, ageLabel: "2 m" },
    { vaccine: "Rotavirus", dose: "2nd", dueMonths: 3, ageLabel: "3 m" },
    { vaccine: "DTaP / DTP (diphtheria, tetanus, pertussis)", dose: "2nd", dueMonths: 4, ageLabel: "4 m" },
    { vaccine: "Polio (IPV)", dose: "2nd", dueMonths: 4, ageLabel: "4 m" },
    { vaccine: "Hib", dose: "2nd", dueMonths: 4, ageLabel: "4 m" },
    { vaccine: "Hepatitis B", dose: "2nd", dueMonths: 4, ageLabel: "4 m" },
    { vaccine: "Pneumococcal (PCV)", dose: "2nd", dueMonths: 4, ageLabel: "4 m" },
    { vaccine: "DTaP / DTP (diphtheria, tetanus, pertussis)", dose: "3rd", dueMonths: 11, ageLabel: "11 m" },
    { vaccine: "Polio (IPV)", dose: "3rd", dueMonths: 11, ageLabel: "11 m" },
    { vaccine: "Hib", dose: "3rd", dueMonths: 11, ageLabel: "11 m" },
    { vaccine: "Hepatitis B", dose: "3rd", dueMonths: 11, ageLabel: "11 m" },
    { vaccine: "Pneumococcal (PCV)", dose: "booster", dueMonths: 11, ageLabel: "11 m" },
    { vaccine: "MMR (measles, mumps, rubella)", dose: "1st", dueMonths: 11, ageLabel: "11 m" },
    { vaccine: "Varicella", dose: "1st", dueMonths: 11, ageLabel: "11 m" },
    { vaccine: "Meningococcal ACWY", dose: "1st", dueMonths: 12, ageLabel: "12 m" },
    { vaccine: "MMR (measles, mumps, rubella)", dose: "2nd", dueMonths: 15, ageLabel: "15 m" },
    { vaccine: "Varicella", dose: "2nd", dueMonths: 15, ageLabel: "15 m" },
  ],
};

export const PRELOADED_MEDICINES: MedicineItem[] = [
  {
    id: "med-1",
    homeName: "Нурофен детский",
    purpose: "Fever & pain",
    ingredient: "ibuprofen 100 mg/5 ml",
    category: "OTC",
    safetyNote:
      "Same active ingredient. Check concentration on the pack — dosing cups differ.",
    equivalents: {
      AE: ["Nurofen for Children", "Brufen syrup"],
      RU: ["Нурофен детский"],
      GB: ["Nurofen for Children", "Calprofen"],
      US: ["Children's Advil", "Children's Motrin"],
      DE: ["Nurofen Junior", "Ibuflam Kindersaft"],
    },
  },
  {
    id: "med-2",
    homeName: "Панадол детский",
    purpose: "Fever & pain",
    ingredient: "paracetamol 120 mg/5 ml",
    category: "OTC",
    safetyNote:
      "Same active ingredient (called acetaminophen in the US). Check concentration carefully.",
    equivalents: {
      AE: ["Panadol Baby & Infant", "Adol"],
      RU: ["Панадол детский", "Эффералган"],
      GB: ["Calpol"],
      US: ["Children's Tylenol (acetaminophen)"],
      DE: ["Ben-u-ron Saft", "Paracetamol-ratiopharm"],
    },
  },
  {
    id: "med-3",
    homeName: "Зиртек",
    purpose: "Allergy",
    ingredient: "cetirizine drops",
    category: "OTC",
    safetyNote: "Check age minimum on local packaging for drops vs syrup.",
    equivalents: {
      AE: ["Zyrtec drops"],
      RU: ["Зиртек", "Зодак"],
      GB: ["Piriteze", "Zirtek"],
      US: ["Children's Zyrtec"],
      DE: ["Zyrtec Tropfen", "Cetirizin"],
    },
  },
  {
    id: "med-4",
    homeName: "Смекта",
    purpose: "Diarrhoea",
    ingredient: "diosmectite",
    category: "OTC",
    safetyNote:
      "In the UK and US oral rehydration salts are preferred over adsorbents for children.",
    equivalents: {
      AE: ["Smecta"],
      RU: ["Смекта"],
      GB: ["No direct equivalent — ask a pharmacist"],
      US: ["No direct OTC equivalent — ask doctor"],
      DE: ["Smecta"],
    },
  },
  {
    id: "med-5",
    homeName: "Регидрон",
    purpose: "Rehydration",
    ingredient: "oral rehydration salts",
    category: "OTC",
    safetyNote:
      "Prepare strictly with the amount of clean water stated on the local sachet.",
    equivalents: {
      AE: ["ORS sachets", "Hydralyte"],
      RU: ["Регидрон", "Регидрон Био"],
      GB: ["Dioralyte"],
      US: ["Pedialyte"],
      DE: ["Oralpädon", "Elotrans"],
    },
  },
  {
    id: "med-6",
    homeName: "Виферон",
    purpose: "Antiviral suppositories",
    ingredient: "interferon alfa-2b",
    category: "Rx",
    safetyNote:
      "No equivalent in use abroad — a good question for your new pediatrician.",
    equivalents: {
      AE: ["Not sold — consult pediatrician"],
      RU: ["Виферон"],
      GB: ["Not used in UK pediatrics"],
      US: ["Not FDA-approved for routine viral use"],
      DE: ["Not sold — consult pediatrician"],
    },
  },
  {
    id: "med-7",
    homeName: "Нэнни (Nanny)",
    purpose: "Goat-milk infant formula",
    ingredient: "goat-milk based formula",
    category: "formula",
    safetyNote:
      "Introduce any formula switch gradually and confirm stage number by age.",
    equivalents: {
      AE: ["Kabrita", "Bubs Goat"],
      RU: ["Нэнни (Nanny)", "Kabrita"],
      GB: ["Nannycare", "Kendamil Goat"],
      US: ["Kabrita Goat Milk Formula", "Bubs"],
      DE: ["Bambinchen", "Löwenzahn Organics Goat"],
    },
  },
  {
    id: "med-8",
    homeName: "Бепантен",
    purpose: "Nappy rash / skin",
    ingredient: "dexpanthenol 5%",
    category: "OTC",
    safetyNote:
      "Look for ointment (higher barrier protection) rather than light cream for nappy rash.",
    equivalents: {
      AE: ["Bepanthen Baby"],
      RU: ["Бепантен"],
      GB: ["Bepanthen Nappy Care Ointment"],
      US: ["Bepanthen / Aquaphor Baby"],
      DE: ["Bepanthen Wund- und Heilsalbe"],
    },
  },
  {
    id: "med-9",
    homeName: "Аквамарис",
    purpose: "Nasal saline",
    ingredient: "isotonic sea water",
    category: "OTC",
    safetyNote:
      "Use baby-safe low-pressure nozzle or single-dose drops for infants.",
    equivalents: {
      AE: ["Sterimar Baby", "Physiomer"],
      RU: ["Аквамарис", "Аквалор Беби"],
      GB: ["Sterimar Baby", "Calpol Saline"],
      US: ["Little Remedies Saline Spray/Drops"],
      DE: ["Emser Nasenspray Baby", "Otriven Meerwasser"],
    },
  },
  {
    id: "med-10",
    homeName: "Эспумизан",
    purpose: "Colic / gas",
    ingredient: "simethicone drops",
    category: "OTC",
    safetyNote: "Check drop dosage per feed on the local bottle.",
    equivalents: {
      AE: ["Infacol", "Simethicone drops"],
      RU: ["Эспумизан Бэби", "Боботик"],
      GB: ["Infacol", "Dentinox Colic Drops"],
      US: ["Mylicon Infants' Gas Relief"],
      DE: ["Sab Simplex", "Lefax Pump-Liquid"],
    },
  },
];

export const EMPTY_EMERGENCY_CARD: EmergencyCard = {
  bloodType: "",
  allergies: "",
  conditions: "",
  medications: "",
  pediatrician: "",
  doctorPhone: "",
  insurance: "",
  policyNumber: "",
  parent: "",
  parentPhone: "",
  secondContact: "",
  secondContactPhone: "",
  notes: "",
};

function buildDemoStore(): KidIdStore {
  // Ordered newest-first for Recorded doses (21 done), plus 9 overdue + 2 due (UAE schedule)
  const demoVaccines: VaccineRecord[] = [
    { id: "v-21", vaccine: "Polio (IPV)", dose: "2nd booster", date: "2026-05-14", status: "done", clinic: "Children's clinic №12, Moscow", batch: "OPV-88", country: "Russia" },
    { id: "v-20", vaccine: "Hib", dose: "booster", date: "2026-03-14", status: "done", clinic: "Children's clinic №12, Moscow", batch: "PX-410", country: "Russia" },
    { id: "v-19", vaccine: "Polio (IPV)", dose: "booster", date: "2026-03-14", status: "done", clinic: "Children's clinic №12, Moscow", batch: "PX-410", country: "Russia" },
    { id: "v-18", vaccine: "DTaP / DTP (diphtheria, tetanus, pertussis)", dose: "booster", date: "2026-03-14", status: "done", clinic: "Children's clinic №12, Moscow", batch: "PX-410", country: "Russia" },
    { id: "v-17", vaccine: "Pneumococcal (PCV)", dose: "booster", date: "2025-12-14", status: "done", clinic: "Children's clinic №12, Moscow", batch: "PCV-15C", country: "Russia" },
    { id: "v-16", vaccine: "MMR (measles, mumps, rubella)", dose: "1st", date: "2025-09-14", status: "done", clinic: "Children's clinic №12, Moscow", batch: "MMR-77", country: "Russia" },
    { id: "v-15", vaccine: "Hepatitis B", dose: "3rd", date: "2025-03-14", status: "done", clinic: "Children's clinic №12, Moscow", batch: "HB-2503", country: "Russia" },
    { id: "v-14", vaccine: "Hib", dose: "3rd", date: "2025-03-14", status: "done", clinic: "Children's clinic №12, Moscow", batch: "PX-309", country: "Russia" },
    { id: "v-13", vaccine: "Polio (IPV)", dose: "3rd", date: "2025-03-14", status: "done", clinic: "Children's clinic №12, Moscow", batch: "PX-309", country: "Russia" },
    { id: "v-12", vaccine: "DTaP / DTP (diphtheria, tetanus, pertussis)", dose: "3rd", date: "2025-03-14", status: "done", clinic: "Children's clinic №12, Moscow", batch: "PX-309", country: "Russia" },
    { id: "v-11", vaccine: "Pneumococcal (PCV)", dose: "2nd", date: "2025-01-29", status: "done", clinic: "Children's clinic №12, Moscow", batch: "PCV-14B", country: "Russia" },
    { id: "v-10", vaccine: "Hib", dose: "2nd", date: "2025-01-29", status: "done", clinic: "Children's clinic №12, Moscow", batch: "PX-204", country: "Russia" },
    { id: "v-9", vaccine: "Polio (IPV)", dose: "2nd", date: "2025-01-29", status: "done", clinic: "Children's clinic №12, Moscow", batch: "PX-204", country: "Russia" },
    { id: "v-8", vaccine: "DTaP / DTP (diphtheria, tetanus, pertussis)", dose: "2nd", date: "2025-01-29", status: "done", clinic: "Children's clinic №12, Moscow", batch: "PX-204", country: "Russia" },
    { id: "v-7", vaccine: "Hib", dose: "1st", date: "2024-12-14", status: "done", clinic: "Children's clinic №12, Moscow", batch: "PX-101", country: "Russia" },
    { id: "v-6", vaccine: "Polio (IPV)", dose: "1st", date: "2024-12-14", status: "done", clinic: "Children's clinic №12, Moscow", batch: "PX-101", country: "Russia" },
    { id: "v-5", vaccine: "DTaP / DTP (diphtheria, tetanus, pertussis)", dose: "1st", date: "2024-12-14", status: "done", clinic: "Children's clinic №12, Moscow", batch: "PX-101", country: "Russia" },
    { id: "v-4", vaccine: "Pneumococcal (PCV)", dose: "1st", date: "2024-11-14", status: "done", clinic: "Children's clinic №12, Moscow", batch: "PCV-13A", country: "Russia" },
    { id: "v-3", vaccine: "Hepatitis B", dose: "2nd", date: "2024-10-14", status: "done", clinic: "Children's clinic №12, Moscow", batch: "HB-2412", country: "Russia" },
    { id: "v-2", vaccine: "BCG (tuberculosis)", dose: "1st", date: "2024-09-14", status: "done", clinic: "Children's clinic №12, Moscow", batch: "BCG-91", country: "Russia" },
    { id: "v-1", vaccine: "Hepatitis B", dose: "1st", date: "2024-09-14", status: "done", clinic: "Children's clinic №12, Moscow", batch: "HB-2401", country: "Russia" },
    // 9 Overdue + 2 Due from UAE schedule
    { id: "vs-1", vaccine: "Rotavirus", dose: "1st", date: "2024-11-14", status: "overdue", clinic: "", batch: "", country: "AE", fromSchedule: true },
    { id: "vs-2", vaccine: "Rotavirus", dose: "2nd", date: "2025-01-14", status: "overdue", clinic: "", batch: "", country: "AE", fromSchedule: true },
    { id: "vs-3", vaccine: "Rotavirus", dose: "3rd", date: "2025-03-14", status: "overdue", clinic: "", batch: "", country: "AE", fromSchedule: true },
    { id: "vs-4", vaccine: "Varicella", dose: "1st", date: "2025-09-14", status: "overdue", clinic: "", batch: "", country: "AE", fromSchedule: true },
    { id: "vs-5", vaccine: "Hepatitis A", dose: "1st", date: "2025-09-14", status: "overdue", clinic: "", batch: "", country: "AE", fromSchedule: true },
    { id: "vs-6", vaccine: "MMR (measles, mumps, rubella)", dose: "2nd", date: "2026-03-14", status: "overdue", clinic: "", batch: "", country: "AE", fromSchedule: true },
    { id: "vs-7", vaccine: "Hepatitis A", dose: "2nd", date: "2026-03-14", status: "overdue", clinic: "", batch: "", country: "AE", fromSchedule: true },
    { id: "vs-8", vaccine: "Varicella", dose: "2nd", date: "2026-09-14", status: "overdue", clinic: "", batch: "", country: "AE", fromSchedule: true },
    { id: "vs-9", vaccine: "Influenza", dose: "yearly", date: "2026-09-14", status: "overdue", clinic: "", batch: "", country: "AE", fromSchedule: true },
    { id: "vs-10", vaccine: "DTaP / DTP (diphtheria, tetanus, pertussis)", dose: "pre-school", date: "2029-09-14", status: "due", clinic: "", batch: "", country: "AE", fromSchedule: true },
    { id: "vs-11", vaccine: "Polio (IPV)", dose: "pre-school", date: "2029-09-14", status: "due", clinic: "", batch: "", country: "AE", fromSchedule: true },
  ];

  return {
    lang: "en",
    profile: {
      name: "Alisa",
      fullName: "Alisa Ivanova",
      dob: "2024-09-14",
      placeOfBirth: "Moscow, Russia",
      nurserySchool: "Little Stars Nursery, Dubai",
      fromCountry: "RU",
      currentCountry: "AE",
      consentRecordedAt: "2026-11-29",
      consentVersion: "v2026-11-11",
    },
    vaccines: demoVaccines,
    emergencyCard: {
      bloodType: "A (II) Rh+",
      allergies: "None known",
      conditions: "None",
      medications: "",
      pediatrician: "Dr. Example, Mediclinic",
      doctorPhone: "+971 4 555 0100",
      insurance: "Daman",
      policyNumber: "",
      parent: "Mom",
      parentPhone: "+971 50 000 0000",
      secondContact: "",
      secondContactPhone: "",
      notes: "",
    },
    trustedCircle: [
      { id: "tc-1", name: "Dad", role: "Parent", access: "full" },
      { id: "tc-2", name: "Nanny", role: "Nanny", access: "emergency" },
    ],
    medicines: PRELOADED_MEDICINES,
    documents: [
      {
        id: "doc-1",
        title: "Birth certificate",
        category: "Identity",
        languages: "RU + EN",
        expires: "",
        notes: "Moscow · RU + EN translation",
      },
      {
        id: "doc-2",
        title: "Nursery enrollment",
        category: "School",
        languages: "EN",
        expires: "",
      },
      {
        id: "doc-3",
        title: "UAE resident visa",
        category: "Visa",
        languages: "EN + AR",
        expires: "2027-04-10",
      },
      {
        id: "doc-4",
        title: "Health insurance card",
        category: "Insurance",
        languages: "EN",
        expires: "",
        notes: "Daman",
      },
    ],
    growth: [
      { id: "g-1", date: "2026-03-14", weightKg: 10.9, heightCm: 82 },
      { id: "g-2", date: "2025-09-14", weightKg: 9.6, heightCm: 76 },
      { id: "g-3", date: "2025-03-14", weightKg: 7.8, heightCm: 67 },
    ],
    activityLog: [
      {
        id: "act-1",
        timestamp: new Date().toISOString(),
        action: "Consent given",
      },
    ],
  };
}

export function getAgeMonths(dob: string): number {
  const birth = new Date(dob);
  if (Number.isNaN(birth.getTime())) return 24;
  const now = new Date();
  return Math.max(
    0,
    (now.getFullYear() - birth.getFullYear()) * 12 +
      (now.getMonth() - birth.getMonth())
  );
}

export function formatAge(dob: string, lang: AppLang = "en"): string {
  const months = getAgeMonths(dob);
  const y = Math.floor(months / 12);
  const m = months % 12;
  if (lang === "ru") {
    if (y === 0) return `${m} мес`;
    if (m === 0) return `${y} г`;
    return `${y} г ${m} мес`;
  }
  if (y === 0) return `${m}m`;
  if (m === 0) return `${y}y`;
  return `${y}y ${m}m`;
}

export function formatDisplayDate(
  isoDate: string,
  lang: AppLang = "en"
): string {
  if (!isoDate) return "";
  const d = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString(lang === "ru" ? "ru-RU" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

const ACTIVITY_RU: Array<[string, string]> = [
  ["Consent given", "Согласие дано"],
  ["Consent re-confirmed", "Согласие подтверждено повторно"],
  ["Emergency card PDF created", "Создан PDF экстренной карты"],
  ["Emergency card shared", "Экстренная карта отправлена"],
  ["FHIR summary exported", "Экспортирована сводка FHIR"],
  ["Lock-screen card / Medical ID text made", "Создана картинка для экрана блокировки / текст Medical ID"],
  ["Vaccination card PDF created", "Создан PDF прививочной карты"],
  ["Emergency card shown as QR", "Экстренная карта показана как QR"],
  ["Reminders added to calendar", "Напоминания добавлены в календарь"],
];

/** Activity log entries are stored in English; show known ones in the UI language. */
export function translateActivity(action: string, lang: AppLang): string {
  if (lang === "en") return action;
  for (const [en, ru] of ACTIVITY_RU) {
    if (action === en) return ru;
    if (action.startsWith(`${en} · `)) return ru + action.slice(en.length);
  }
  return action;
}

export function formatActivityTimestamp(iso: string, lang: AppLang = "en"): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const locale = lang === "ru" ? "ru-RU" : "en-GB";
  const datePart = d.toLocaleDateString(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const timePart = d.toLocaleTimeString(locale, {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${datePart} · ${timePart}`;
}

export function parseCertificateText(raw: string): Array<{
  id: string;
  vaccine: string;
  dose: string;
  date: string;
}> {
  const text = raw.trim();
  if (!text) return [];

  let detectedDate = new Date().toISOString().slice(0, 10);
  const dotMatch = text.match(/\b(\d{2})\.(\d{2})\.(\d{4})\b/);
  const isoMatch = text.match(/\b(\d{4})-(\d{2})-(\d{2})\b/);
  if (dotMatch) {
    detectedDate = `${dotMatch[3]}-${dotMatch[2]}-${dotMatch[1]}`;
  } else if (isoMatch) {
    detectedDate = isoMatch[0];
  }

  const lower = text.toLowerCase();
  const results: Array<{ id: string; vaccine: string; dose: string; date: string }> = [];
  const pushUnique = (vaccine: string, dose = "1st") => {
    if (!results.some((r) => r.vaccine === vaccine)) {
      results.push({
        id: `imp-${Date.now()}-${results.length}`,
        vaccine,
        dose,
        date: detectedDate,
      });
    }
  };

  if (lower.includes("pentaxim") || lower.includes("пентаксим")) {
    pushUnique("DTaP / DTP (diphtheria, tetanus, pertussis)");
    pushUnique("Hib");
    pushUnique("Polio (IPV)");
  }
  if (lower.includes("infanrix") || lower.includes("инфанрикс")) {
    pushUnique("DTaP / DTP (diphtheria, tetanus, pertussis)");
    if (lower.includes("hexa")) {
      pushUnique("Hib");
      pushUnique("Polio (IPV)");
      pushUnique("Hepatitis B");
    }
  }
  if (lower.includes("mmr") || lower.includes("priorix") || lower.includes("приорикс")) {
    pushUnique("MMR (measles, mumps, rubella)");
  }
  if (lower.includes("bcg") || lower.includes("бцж")) {
    pushUnique("BCG (tuberculosis)");
  }
  if (lower.includes("prevenar") || lower.includes("превенар") || lower.includes("pneumo")) {
    pushUnique("Pneumococcal (PCV)");
  }
  if (lower.includes("varilrix") || lower.includes("varicella")) {
    pushUnique("Varicella");
  }
  if (lower.includes("engerix") || lower.includes("hep b") || lower.includes("hepatitis b")) {
    pushUnique("Hepatitis B");
  }
  if (lower.includes("havrix") || lower.includes("hep a") || lower.includes("hepatitis a")) {
    pushUnique("Hepatitis A");
  }
  if (lower.includes("rotateq") || lower.includes("rotarix") || lower.includes("rotavirus")) {
    pushUnique("Rotavirus");
  }

  for (const v of VACCINE_OPTIONS) {
    if (lower.includes(v.toLowerCase())) {
      pushUnique(v);
    }
  }

  return results;
}

/* -------------------------------------------------------------------------- */
/* Russian display text for the preloaded reference data                      */
/* -------------------------------------------------------------------------- */

const MEDICINE_RU: Record<string, { purpose: string; ingredient: string; safetyNote: string }> = {
  "med-1": {
    purpose: "Жар и боль",
    ingredient: "ибупрофен 100 мг/5 мл",
    safetyNote: "То же действующее вещество. Проверьте концентрацию на упаковке — мерные ложки отличаются.",
  },
  "med-2": {
    purpose: "Жар и боль",
    ingredient: "парацетамол 120 мг/5 мл",
    safetyNote: "То же действующее вещество (в США — ацетаминофен). Внимательно проверьте концентрацию.",
  },
  "med-3": {
    purpose: "Аллергия",
    ingredient: "цетиризин, капли",
    safetyNote: "Минимальный возраст для капель и сиропа разный — проверьте на местной упаковке.",
  },
  "med-4": {
    purpose: "Диарея",
    ingredient: "диосмектит",
    safetyNote: "В Великобритании и США детям обычно рекомендуют регидратационные соли, а не адсорбенты.",
  },
  "med-5": {
    purpose: "Регидратация",
    ingredient: "соли для пероральной регидратации",
    safetyNote: "Разводите строго тем объёмом чистой воды, который указан на местном пакетике.",
  },
  "med-6": {
    purpose: "Противовирусные свечи",
    ingredient: "интерферон альфа-2b",
    safetyNote: "За рубежом аналог не применяется — хороший вопрос для нового педиатра.",
  },
  "med-7": {
    purpose: "Смесь на козьем молоке",
    ingredient: "смесь на основе козьего молока",
    safetyNote: "Переходите на новую смесь постепенно и сверяйте номер ступени с возрастом.",
  },
  "med-8": {
    purpose: "Опрелости / кожа",
    ingredient: "декспантенол 5%",
    safetyNote: "При опрелостях выбирайте мазь (лучше защищает), а не лёгкий крем.",
  },
  "med-9": {
    purpose: "Солевой раствор для носа",
    ingredient: "изотоническая морская вода",
    safetyNote: "Для младенцев — насадка с мягкой струёй или капли в одноразовых тюбиках.",
  },
  "med-10": {
    purpose: "Колики / газы",
    ingredient: "симетикон, капли",
    safetyNote: "Дозировку капель на одно кормление сверяйте с местным флаконом.",
  },
};

const EQUIVALENT_RU: Record<string, string> = {
  "Not sold — consult pediatrician": "Не продаётся — спросите педиатра",
  "Not used in UK pediatrics": "Не применяется в педиатрии Великобритании",
  "Not FDA-approved for routine viral use": "Не одобрен FDA для лечения вирусных инфекций",
};

/**
 * Preloaded medicines carry Russian display text; anything the parent added or
 * edited is shown exactly as typed.
 */
export function localizeMedicine(m: MedicineItem, lang: AppLang): MedicineItem {
  if (lang === "en") return m;
  const ru = MEDICINE_RU[m.id];
  const original = PRELOADED_MEDICINES.find((p) => p.id === m.id);
  if (!ru || !original || original.purpose !== m.purpose) return m;
  const equivalents = Object.fromEntries(
    Object.entries(m.equivalents).map(([cc, names]) => [cc, names.map((n) => EQUIVALENT_RU[n] ?? n)])
  ) as MedicineItem["equivalents"];
  return { ...m, ...ru, equivalents };
}

const DEMO_RU = {
  placeOfBirth: "Москва, Россия",
  docs: {
    "doc-1": { title: "Свидетельство о рождении", notes: "Москва · RU + EN перевод" },
    "doc-2": { title: "Зачисление в детский сад" },
    "doc-3": { title: "Резидентская виза ОАЭ" },
    "doc-4": { title: "Карта медицинской страховки" },
  } as Record<string, { title: string; notes?: string }>,
  people: {
    "tc-1": { name: "Папа", role: "Родитель" },
    "tc-2": { name: "Няня", role: "Няня" },
  } as Record<string, { name: string; role: string }>,
};

/**
 * Demo data in the UI language. Emergency card fields stay in English: the card
 * itself is translated for whoever reads it via the card-language switch.
 */
export function createDemoStore(lang: AppLang = "en"): KidIdStore {
  const demo = buildDemoStore();
  if (lang !== "ru") return demo;
  return {
    ...demo,
    profile: demo.profile ? { ...demo.profile, placeOfBirth: DEMO_RU.placeOfBirth } : demo.profile,
    documents: demo.documents.map((d) => ({ ...d, ...DEMO_RU.docs[d.id] })),
    trustedCircle: demo.trustedCircle.map((p) => ({ ...p, ...DEMO_RU.people[p.id] })),
  };
}
