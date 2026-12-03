import React from "react";
import { hasFlag } from "country-flag-icons";

export interface CountryItem {
  code: string;
  name: string;
  dialCode: string;
}

/**
 * Country flag as a static SVG from /flags (copied there at build time).
 * Small cached images keep ~300 KB of flag components out of the JS bundle.
 */
export function FlagIcon({
  code,
  className = "w-5 h-3.5 rounded-[2px] object-cover inline-block shadow-xs flex-shrink-0",
}: {
  code: string;
  className?: string;
}) {
  const upper = code ? code.toUpperCase() : "";

  if (upper && hasFlag(upper)) {
    return React.createElement("img", {
      src: `/flags/${upper}.svg`,
      alt: "",
      "aria-hidden": true,
      width: 30,
      height: 20,
      loading: "lazy",
      decoding: "async",
      draggable: false,
      className: `object-cover ${className}`,
    });
  }

  // Fallback if flag code isn't found
  return React.createElement(
    "span",
    {
      className: `inline-flex items-center justify-center bg-gray-200 text-gray-700 text-[10px] font-bold ${className}`,
    },
    code ? code.slice(0, 2).toUpperCase() : ""
  );
}

// 5 Pinned countries at the top (per requirements: UAE, Russia, UK, US, Germany)
export const PINNED_COUNTRIES: CountryItem[] = [
  { code: "AE", name: "United Arab Emirates", dialCode: "+971" },
  { code: "RU", name: "Russia", dialCode: "+7" },
  { code: "GB", name: "United Kingdom", dialCode: "+44" },
  { code: "US", name: "United States", dialCode: "+1" },
  { code: "DE", name: "Germany", dialCode: "+49" },
];

export const OTHER_COUNTRIES: CountryItem[] = [
  { code: "AF", name: "Afghanistan", dialCode: "+93" },
  { code: "AL", name: "Albania", dialCode: "+355" },
  { code: "DZ", name: "Algeria", dialCode: "+213" },
  { code: "AD", name: "Andorra", dialCode: "+376" },
  { code: "AO", name: "Angola", dialCode: "+244" },
  { code: "AR", name: "Argentina", dialCode: "+54" },
  { code: "AM", name: "Armenia", dialCode: "+374" },
  { code: "AU", name: "Australia", dialCode: "+61" },
  { code: "AT", name: "Austria", dialCode: "+43" },
  { code: "AZ", name: "Azerbaijan", dialCode: "+994" },
  { code: "BH", name: "Bahrain", dialCode: "+973" },
  { code: "BD", name: "Bangladesh", dialCode: "+880" },
  { code: "BY", name: "Belarus", dialCode: "+375" },
  { code: "BE", name: "Belgium", dialCode: "+32" },
  { code: "BR", name: "Brazil", dialCode: "+55" },
  { code: "BG", name: "Bulgaria", dialCode: "+359" },
  { code: "CA", name: "Canada", dialCode: "+1" },
  { code: "CL", name: "Chile", dialCode: "+56" },
  { code: "CN", name: "China", dialCode: "+86" },
  { code: "CO", name: "Colombia", dialCode: "+57" },
  { code: "CR", name: "Costa Rica", dialCode: "+506" },
  { code: "HR", name: "Croatia", dialCode: "+385" },
  { code: "CY", name: "Cyprus", dialCode: "+357" },
  { code: "CZ", name: "Czech Republic", dialCode: "+420" },
  { code: "DK", name: "Denmark", dialCode: "+45" },
  { code: "EG", name: "Egypt", dialCode: "+20" },
  { code: "EE", name: "Estonia", dialCode: "+372" },
  { code: "FI", name: "Finland", dialCode: "+358" },
  { code: "FR", name: "France", dialCode: "+33" },
  { code: "GE", name: "Georgia", dialCode: "+995" },
  { code: "GR", name: "Greece", dialCode: "+30" },
  { code: "HK", name: "Hong Kong", dialCode: "+852" },
  { code: "HU", name: "Hungary", dialCode: "+36" },
  { code: "IS", name: "Iceland", dialCode: "+354" },
  { code: "IN", name: "India", dialCode: "+91" },
  { code: "ID", name: "Indonesia", dialCode: "+62" },
  { code: "IE", name: "Ireland", dialCode: "+353" },
  { code: "IL", name: "Israel", dialCode: "+972" },
  { code: "IT", name: "Italy", dialCode: "+39" },
  { code: "JP", name: "Japan", dialCode: "+81" },
  { code: "JO", name: "Jordan", dialCode: "+962" },
  { code: "KZ", name: "Kazakhstan", dialCode: "+7" },
  { code: "KE", name: "Kenya", dialCode: "+254" },
  { code: "KR", name: "South Korea", dialCode: "+82" },
  { code: "KW", name: "Kuwait", dialCode: "+965" },
  { code: "KG", name: "Kyrgyzstan", dialCode: "+996" },
  { code: "LV", name: "Latvia", dialCode: "+371" },
  { code: "LB", name: "Lebanon", dialCode: "+961" },
  { code: "LT", name: "Lithuania", dialCode: "+370" },
  { code: "LU", name: "Luxembourg", dialCode: "+352" },
  { code: "MY", name: "Malaysia", dialCode: "+60" },
  { code: "MV", name: "Maldives", dialCode: "+960" },
  { code: "MT", name: "Malta", dialCode: "+356" },
  { code: "MX", name: "Mexico", dialCode: "+52" },
  { code: "MD", name: "Moldova", dialCode: "+373" },
  { code: "MC", name: "Monaco", dialCode: "+377" },
  { code: "ME", name: "Montenegro", dialCode: "+382" },
  { code: "MA", name: "Morocco", dialCode: "+212" },
  { code: "NP", name: "Nepal", dialCode: "+977" },
  { code: "NL", name: "Netherlands", dialCode: "+31" },
  { code: "NZ", name: "New Zealand", dialCode: "+64" },
  { code: "NG", name: "Nigeria", dialCode: "+234" },
  { code: "NO", name: "Norway", dialCode: "+47" },
  { code: "OM", name: "Oman", dialCode: "+968" },
  { code: "PK", name: "Pakistan", dialCode: "+92" },
  { code: "PA", name: "Panama", dialCode: "+507" },
  { code: "PE", name: "Peru", dialCode: "+51" },
  { code: "PH", name: "Philippines", dialCode: "+63" },
  { code: "PL", name: "Poland", dialCode: "+48" },
  { code: "PT", name: "Portugal", dialCode: "+351" },
  { code: "QA", name: "Qatar", dialCode: "+974" },
  { code: "RO", name: "Romania", dialCode: "+40" },
  { code: "SA", name: "Saudi Arabia", dialCode: "+966" },
  { code: "RS", name: "Serbia", dialCode: "+381" },
  { code: "SG", name: "Singapore", dialCode: "+65" },
  { code: "SK", name: "Slovakia", dialCode: "+421" },
  { code: "SI", name: "Slovenia", dialCode: "+386" },
  { code: "ZA", name: "South Africa", dialCode: "+27" },
  { code: "ES", name: "Spain", dialCode: "+34" },
  { code: "LK", name: "Sri Lanka", dialCode: "+94" },
  { code: "SE", name: "Sweden", dialCode: "+46" },
  { code: "CH", name: "Switzerland", dialCode: "+41" },
  { code: "TW", name: "Taiwan", dialCode: "+886" },
  { code: "TH", name: "Thailand", dialCode: "+66" },
  { code: "TR", name: "Turkey", dialCode: "+90" },
  { code: "UA", name: "Ukraine", dialCode: "+380" },
  { code: "UZ", name: "Uzbekistan", dialCode: "+998" },
  { code: "VN", name: "Vietnam", dialCode: "+84" },
];

export const ALL_COUNTRIES: CountryItem[] = [
  ...PINNED_COUNTRIES,
  ...OTHER_COUNTRIES.sort((a, b) => a.name.localeCompare(b.name)),
];

export function getCountryByCode(code: string): CountryItem {
  const found = ALL_COUNTRIES.find(
    (c) => c.code.toUpperCase() === code?.toUpperCase()
  );
  if (found) return found;
  return { code: code || "AE", name: code || "UAE", dialCode: "" };
}

const RU_REGION_NAMES =
  typeof Intl !== "undefined" && "DisplayNames" in Intl
    ? new Intl.DisplayNames(["ru"], { type: "region" })
    : null;

/** Country name in the UI language (Russian names come from the platform's ICU data). */
export function countryName(code: string, lang: "en" | "ru" = "en"): string {
  const upper = (code || "").toUpperCase();
  if (lang === "ru" && RU_REGION_NAMES) {
    try {
      const name = RU_REGION_NAMES.of(upper);
      if (name && name !== upper) return name;
    } catch {
      /* unknown code: fall back to English */
    }
  }
  return getCountryByCode(code).name;
}

const RU_SHORT: Record<string, string> = {
  AE: "ОАЭ",
  RU: "Россия",
  GB: "Великобритания",
  US: "США",
  DE: "Германия",
};

export function getCountryShortName(code: string, lang: "en" | "ru" = "en"): string {
  const c = code?.toUpperCase();
  if (lang === "ru") return RU_SHORT[c] ?? countryName(code, "ru");
  if (c === "AE") return "UAE";
  if (c === "RU") return "Russia";
  if (c === "GB") return "UK";
  if (c === "US") return "US";
  if (c === "DE") return "Germany";
  const item = getCountryByCode(code);
  return item.name;
}
