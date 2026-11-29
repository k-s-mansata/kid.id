# KID.ID — Application Documentation

**URL:** `http://kidid.tilda.ws/`  
**Platform / Stack:** Single-page React Native Web application hosted on Tilda (`KID.ID beta`)  
**Policy / Version Observed:** `Policy version 2026-11-11`

---

## 1. What KID.ID Does

**KID.ID** is a local-first, parent-managed pediatric health and document wallet designed for families living abroad or traveling between countries (*"Your child's health and documents — in one place, readable by a doctor in any country."*).

### Core Capabilities
1. **Local-First Encrypted Storage:** All child data (profile, vaccinations, growth measurements, documents, emergency card, trusted circle, and activity log) is stored locally in the browser (or on-device in the mobile app) without a backend server.
2. **Vaccination Tracking & Cross-Country Schedule Comparison:** Tracks recorded doses, imports certificates from text/codes, generates `.ics` calendar reminders and vaccination PDFs, and compares a child's history against national immunization schedules for **UAE, Russia, UK, US, and Germany**—identifying gaps and auto-populating due/overdue doses.
3. **Multilingual Offline Emergency Card (`SOS`):** Displays critical medical facts (blood type, allergies, conditions, pediatrician, parent contacts, insurance) with instant switching between **English**, **العربية (Arabic)**, and **Русский (Russian)**, plus country-specific emergency numbers, QR code generation, lock-screen wallpaper image download, Medical ID text copy, trilingual PDF export, and clinic FHIR export.
4. **Cross-Country Pediatric Medicine Lookup (`Meds`):** Maps home-country pediatric medicines (name + active ingredient) to local brand equivalents across **UAE, Russia, UK, US, and Germany**, with live search and custom medicine entry.
5. **Document Vault (`Docs`):** Categorizes child documents (`Identity`, `Medical`, `School`, `Visa`, `Insurance`, `Other`) with language tags, expiration dates, and file/gallery attachments.
6. **Growth Tracking & Encrypted Backups (`Profile`):** Logs weight/height measurements, provides password-encrypted text backup/restore, tracks all local share/export events in an Activity Log, and supports one-step deletion of all data.

---

## 2. Architecture & Screen Count Summary

- **Total Distinct Screens / Views:** **7**
  1. **Welcome / Onboarding Screen** (`KID.ID`) — shown before a profile exists or demo data is loaded
  2. **Home** (`Home` tab)
  3. **Health / Vaccinations** (`Health` tab)
  4. **SOS / Emergency Card** (`SOS` tab)
  5. **Meds / Medicines** (`Meds` tab)
  6. **Docs / Documents** (`Docs` tab)
  7. **Profile** (`Profile` tab)
- **Total In-App Bottom-Sheet Modals:** **16** (including 1 two-step confirmation flow inside `Import certificate`)
- **Native Browser Dialogs & File Actions:** 2 `confirm()` dialogs, 1 `alert()` dialog, 2 file downloads (`KIDID_reminders.ics`, `KIDID_lockscreen_Alisa.png`), print-to-PDF actions, and OS file choosers.

### Global Persistent Elements
- **Top Amber Banner (all screens):** `"Test version: data stays in this browser. For real records, use the phone app."`
- **Bottom 6-Tab Navigation Bar (all 6 post-onboarding screens):** `Home` · `Health` · `SOS` · `Meds` · `Docs` · `Profile`
- **Footer Link (outside app frame):** `"Made on Tilda"` (`https://tilda.cc/`)

---

## 3. Screen-by-Screen Breakdown

---

### Screen 1: Welcome / Onboarding (`KID.ID`)
**When shown:** Initial visit before creating a child profile or loading demo data.  
**Purpose:** Collects child identity, origin/current country context, and parental consent—or loads the built-in demo dataset.

#### Elements & Functionality
| Element | Type | Behavior / Details |
| :--- | :--- | :--- |
| `EN` / `RU` | Language pills | Switches the entire app UI language between English (default) and Russian. |
| `Child's name` | Text input | Short/first name (placeholder: `Alisa`). |
| `Full name (as in passport)` | Text input | Legal full name (placeholder: `Alisa Ivanova`). |
| `Date of birth` | Text input | Format `YYYY-MM-DD` (placeholder: `2024-09-14`; helper: `"Year-month-day, e.g. 2024-09-14"`). |
| `Place of birth` | Text input | City/country (placeholder: `Moscow, Russia`). |
| `from` (5 country pills) | Pill selector | `🇦🇪 UAE`, `🇷🇺 Russia`, `🇬🇧 United Kingdom`, `🇺🇸 United States`, `🇩🇪 Germany`. Sets origin country. |
| `now in` (5 country pills) | Pill selector | Same 5 countries. Sets current residence country (drives emergency numbers and default schedules). |
| Consent Checkbox 1 | Checkbox | `"I am 18 or older and the parent or legal guardian of this child."` |
| Consent Checkbox 2 | Checkbox | `"I understand that KID.ID stores the data I enter on this device only, does not send it anywhere, and never uses it for advertising. I can delete everything at any time in Profile."` |
| `How we protect your data` | Link / Button | Opens **Modal 1 (`How we protect your data`)**. |
| `Start` | Primary button | Creates the child profile from entered fields + consent and navigates to **Home**. |
| `Load demo data` | Secondary button | Populates browser storage with demo child **Alisa Ivanova** (born `2024-09-14`, `Russia → UAE`, 21 vaccines, 4 documents, 3 growth measurements, emergency card, 2 trusted circle members) and transitions directly to **Home**. |
| Encryption footer notice | Static text | Reminds user that data is encrypted on-device and to save encrypted backups in Profile. |

#### Modal 1: `How we protect your data` (Bottom Sheet)
Opened from Welcome screen or `Profile → Settings → How we protect your data`.
- **Controls:** Close button (`X`), drag handle bar.
- **Content (8 privacy items):**
  1. *Your data stays on your phone* (no server yet; stored only on device)
  2. *Encrypted* (AES-256; iOS Keychain / Android Keystore on mobile; browser key in web version)
  3. *Face ID / fingerprint* (biometric lock; re-locks after 1 minute in background)
  4. *You decide what to share* (nothing leaves unless Share, PDF, QR, or FHIR export is pressed; logged locally)
  5. *Backups with a password* (PBKDF2 + AES-256 + integrity check)
  6. *No ads, no selling* (for parents/legal guardians only)
  7. *Delete in one step* (`Profile → "Delete child profile and all data"`)
  8. *What will change* (future cloud sync / doctor link via licensed UAE health cloud under UAE PDPL and ICT Health Law, with fresh consent)
- **Footer:** `"Policy version 2026-11-11 · KID.ID beta · kidid.tilda.ws"`

---

### Screen 2: Home (`Home` Tab)
**Purpose:** Central dashboard summarizing the child, emergency info, backup reminder, upcoming vaccinations, and navigation shortcuts.

#### Elements & Functionality (with Demo Data Loaded)
| Element | Type | Behavior / Details |
| :--- | :--- | :--- |
| Child summary card | Clickable card | Displays avatar `A`, `Alisa`, `2y 2m · 🇷🇺 → 🇦🇪 UAE`. Clicking navigates to **Profile**. |
| Emergency card banner | Clickable banner | Displays `Emergency card`, `A (II) Rh+ · None known`, and a QR icon. Clicking navigates to **SOS**. |
| Save a backup banner | Clickable banner | Displays `Save a backup` and encryption/data-loss warning. Clicking navigates to **Profile**. |
| Next vaccinations card | Clickable card | Shows subtitle `"All recorded doses are done. Next on the UAE schedule"` and upcoming items (`DTaP / DTP` and `Polio (IPV)`, both `pre-school · 14 Sept 2029 · schedule`). Clicking navigates to **Health**. |
| `Add to calendar (2)` | Button (inside Next vaccinations) | Downloads `KIDID_reminders.ics` (`text/calendar`, 1062 bytes) containing only vaccine/document names and dates (reminders 1 week before vaccines, 1 month before document expiry). Logs `Reminders added to calendar · 2` in Activity log. |
| `Vaccinations` section card | Clickable card | Shows `21 done · 0 due`. Clicking navigates to **Health**. |
| `Medicines` section card | Clickable card | Shows `"Find the local name of your child’s medicine in any country."` Clicking navigates to **Meds**. |
| `Documents` section card | Clickable card | Shows `4`. Clicking navigates to **Docs**. |
| Medical disclaimer | Static text | `"KID.ID stores information you enter. It is not medical advice — decisions are always made with your doctor."` |

---

### Screen 3: Health / Vaccinations (`Health` Tab)
**Heading:** `Vaccinations`  
**Purpose:** Manages recorded vaccination doses, imports certificates, exports vaccination PDFs, compares against 5 national immunization schedules, and auto-fills due/overdue doses.

#### Elements & Functionality
| Element | Type | Behavior / Details |
| :--- | :--- | :--- |
| Dark Vaccination Card | Summary header | Displays `VACCINATION CARD`, `Alisa Ivanova`, `14 Sept 2024 · Moscow, Russia`, and live counters (`21 Done`, `0 Due`, `0 Overdue` initially). |
| `Import` | Button (on dark card) | Opens **Modal 2 (`Import certificate`)**. |
| `Share as PDF` | Button (on dark card) | Triggers vaccination card PDF generation/print dialog and logs `Vaccination card PDF created` in Activity log. |
| `Compare with schedule of` (5 pills) | Country pills | `🇦🇪 UAE` (default), `🇷🇺 RU`, `🇬🇧 UK`, `🇺🇸 US`, `🇩🇪 DE`. Dynamically computes missing doses for Alisa's age (`2y 2m`) against the selected country's schedule:<br>• **UAE:** 8 missing (`Rotavirus 1st/2nd/3rd`, `Varicella 1st/2nd`, `Hepatitis A 1st/2nd`, `MMR 2nd`)<br>• **RU:** `"No gaps against the Russia schedule"`<br>• **UK:** 7 missing (`Meningococcal B 1st/2nd/booster`, `Rotavirus 1st/2nd`, `Meningococcal ACWY 1st`, `Influenza yearly`)<br>• **US:** 6 missing (`Rotavirus 1st/2nd`, `Influenza yearly`, `Varicella 1st`, `Hepatitis A 1st/2nd`)<br>• **DE:** 6 missing (`Rotavirus 1st/2nd`, `Varicella 1st/2nd`, `Meningococcal ACWY 1st`, `MMR 2nd`) |
| `Next vaccinations` list | Interactive list | Appears after `Fill from schedule` is used; lists generated `Overdue` and `Due` doses. Clicking any row opens **Modal 4 (`Edit`)**. |
| `Recorded doses` list | Interactive list | Displays all 21 demo doses (Hepatitis B, BCG, Pneumococcal PCV, DTaP/DTP, Polio IPV, Hib, MMR across 2024–2026) with vaccine name, dose, date, clinic (`Children's clinic №12, Moscow`), and green checkmark. Clicking any row opens **Modal 4 (`Edit`)**. |
| `Fill from schedule · <country>` | Action button | Label updates to match the active comparison country (e.g., `Fill from schedule · 🇦🇪 UAE`). Clicking populates missing/upcoming doses into `Next vaccinations` and updates `Due`/`Overdue` counters (e.g., `21 Done · 2 Due · 9 Overdue` for UAE). |
| `+ Add record` | Action button | Opens **Modal 3 (`Add vaccination record`)**. |

#### Modal 2: `Import certificate` (2-Step Bottom Sheet)
- **Step 1 (Input):**
  - Header + `X` close button, `"Two ways"` instructions, multiline textarea (`"Paste certificate text or code…"`), `Recognise` button, and privacy note.
- **Step 2 (Confirmation):**
  - Prompt: `"Check the list. Tap a row to exclude it."`
  - Lists parsed vaccines/dates (e.g., pasting `"Pentaxim 12.05.2025"` parses `DTaP / DTP`, `Hib`, and `Polio (IPV)` for `12 May 2025`). Tapping a row toggles its inclusion.
  - Buttons: `Add <N> records` (count updates dynamically) and `Back`.

#### Modal 3: `Add vaccination record` (`Vaccinations` Bottom Sheet)
- **Controls:** Header + `X` close button; 13 selectable vaccine pills (`BCG`, `Hepatitis B`, `DTaP / DTP`, `Polio`, `Hib`, `Pneumococcal`, `Rotavirus`, `MMR`, `Varicella`, `Hepatitis A`, `Meningococcal ACWY`, `Meningococcal B`, `Influenza`); `Dose` input (default `1st`); `Date` input (YYYY-MM-DD, defaults to today); 3 `Status` pills (`Done`, `Due`, `Skipped`); `Clinic` input; `Batch / lot` input; `Country` input (`"Where the dose was given"`); `Save` button.

#### Modal 4: `Edit` (Vaccination Record Bottom Sheet)
- **Opened by:** Clicking any row in `Recorded doses` or `Next vaccinations`.
- **Controls:** Same fields as Modal 3 pre-filled with the selected record, plus a red `Delete` button below `Save`.

---

### Screen 4: SOS / Emergency Card (`SOS` Tab)
**Heading:** `Emergency card`  
**Purpose:** Provides an offline-ready, multilingual emergency medical card, quick-dial emergency numbers, sharing/export tools, and trusted circle management.

#### Elements & Functionality
| Element | Type | Behavior / Details |
| :--- | :--- | :--- |
| Child header | Display | `Alisa Ivanova`, `Date of birth: 14 Sept 2024 · 2y 2m`. |
| Card language pills (3) | Language toggle | `English` (default), `العربية`, `Русский`. Translates all card field labels, DOB prefix, and Emergency Services labels live into Arabic or Russian (user-entered values remain as entered). |
| Medical & Contact Fields | Display card | `BLOOD TYPE` (`A (II) Rh+`), `ALLERGIES` (`None known`), `MEDICAL CONDITIONS` (`None`), `PEDIATRICIAN` (`Dr. Example, Mediclinic`), `DOCTOR PHONE` (`+971 4 000 0000`), `PARENT` (`Mom`), `PARENT PHONE` (`+971 50 000 0000`), `INSURANCE` (`Daman`). |
| `Emergency Services` (3 buttons) | Quick-call buttons | Country-specific for `now in` UAE: `Ambulance 998`, `Police 999`, `Fire 997`. |
| `Edit` | Action button | Opens **Modal 5 (`Edit Emergency card`)**. |
| `Show QR` | Action button | Opens **Modal 6 (`Show QR`)** and logs `Emergency card shown as QR · EN` in Activity log. |
| `Lock screen` | Action button | Opens **Modal 7 (`Card without unlocking`)**. |
| `Share` | Action button | Invokes native share API (no modal on desktop browsers). |
| `PDF · EN AR RU` | Action button | Generates trilingual (English / Arabic / Russian) emergency PDF via print/export dialog. |
| `FHIR · for clinics` | Action button | Exports International Patient Summary (IPS) FHIR format with CVX vaccine codes. *(Note: in the web version, clicking triggered a JS `alert("Could not export the file")` while still logging `FHIR summary exported` in Activity log.)* |
| `Trusted circle` list | Interactive list | Demo members: `Dad` (`Parent · Full access`), `Nanny` (`Nanny · Emergency card only`). **Note:** Clicking an existing member row immediately removes them without a confirmation dialog. When empty, shows `"Add dad, nanny, grandma — who can see the card."` |
| `Add person` | Button | Opens **Modal 8 (`Trusted circle`)**. |

#### Modal 5: `Emergency card` (Edit Bottom Sheet)
- **Controls:** Header + `X` close button, 13 text inputs (`Blood type`, `Allergies`, `Conditions`, `Regular medications`, `Pediatrician`, `Doctor phone`, `Insurance`, `Policy number`, `Parent`, `Parent phone`, `Second contact`, `Second contact phone`, `Notes`), and `Save` button.

#### Modal 6: `Emergency card` (`Show QR` Bottom Sheet)
- **Content:** Header + `X`, generated QR code graphic, and explanation: *"Any phone camera reads it without internet or an app. The QR holds only emergency facts — blood type, allergies, medicines, contacts — no insurance or notes."*

#### Modal 7: `Card without unlocking` (Bottom Sheet)
- **Content:** Header + `X` and two sections:
  1. **Lock-screen wallpaper:** `Download picture` button downloads `KIDID_lockscreen_Alisa.png` and logs `Lock-screen card / Medical ID text made` in Activity log.
  2. **Your Medical ID:** iOS (`Health → Medical ID`) and Android (`Settings → Safety & emergency`) instructions, pre-formatted English medical text block, and `Copy text` button.

#### Modal 8: `Trusted circle` (Bottom Sheet)
- **Controls:** Header + `X`, `Name` input, `Role` input, 2 access level pills (`Emergency card only`, `Full access`), `Save` button.

---

### Screen 5: Meds / Medicines (`Meds` Tab)
**Heading:** `Medicines`  
**Purpose:** Helps parents find local brand equivalents of pediatric medicines across countries by brand name or active ingredient.

#### Elements & Functionality
| Element | Type | Behavior / Details |
| :--- | :--- | :--- |
| Country pills (5) | Country selector | `🇦🇪 UAE` (default), `🇷🇺 RU`, `🇬🇧 UK`, `🇺🇸 US`, `🇩🇪 DE`. Updates every medicine card's local equivalent brand names live (e.g., `Нурофен детский` displays `Nurofen for Children · Brufen syrup` for UAE, `Nurofen for Children · Calprofen` for UK, `Children's Advil · Children's Motrin` for US, `Nurofen Junior · Ibuflam Kindersaft` for DE). |
| Search box | Text filter | Placeholder: `"Search by name or ingredient"`. Filters medicine cards live. |
| Medicine cards (10 preloaded) | Display cards (non-clickable) | 1. `Нурофен детский` (*Fever & pain*, ibuprofen 100 mg/5 ml, `OTC`)<br>2. `Панадол детский` (*Fever & pain*, paracetamol 120 mg/5 ml, `OTC`)<br>3. `Зиртек` (*Allergy*, cetirizine drops, `OTC`)<br>4. `Смекта` (*Diarrhoea*, diosmectite, `OTC`)<br>5. `Регидрон` (*Rehydration*, oral rehydration salts, `OTC`)<br>6. `Виферон` (*Antiviral suppositories*, interferon alfa-2b, `Rx`)<br>7. `Нэнни (Nanny)` (*Goat-milk infant formula*, goat-milk based formula, `formula`)<br>8. `Бепантен` (*Nappy rash / skin*, dexpanthenol 5%, `OTC`)<br>9. `Аквамарис` (*Nasal saline*, isotonic sea water, `OTC`)<br>10. `Эспумизан` (*Colic / gas*, simethicone drops, `OTC`) |
| Disclaimer | Static text | `"Reference information. Ask a doctor or pharmacist before switching a medicine."` |
| `+ Add medicine` | Action button | Opens **Modal 9 (`Add medicine`)**. |

#### Modal 9: `Add medicine` (Bottom Sheet)
- **Controls:** Header + `X`, 8 text inputs (`At home`, `Purpose`, `Active ingredient`, `🇦🇪 UAE`, `🇷🇺 Russia`, `🇬🇧 United Kingdom`, `🇺🇸 United States`, `🇩🇪 Germany` — country fields accept comma-separated names), and `Save` button.

---

### Screen 6: Docs / Documents (`Docs` Tab)
**Heading:** `Documents`  
**Purpose:** Stores categorized child documents locally with language tags and expiration dates.

#### Elements & Functionality
| Element | Type | Behavior / Details |
| :--- | :--- | :--- |
| Document cards (4 in demo) | Clickable cards | • `IDENTITY`: `Birth certificate` (`RU + EN · Moscow · RU + EN translation`)<br>• `SCHOOL`: `Nursery enrollment` (`EN`)<br>• `VISA`: `UAE resident visa` (`EN + AR · Expires 10 Apr 2027`)<br>• `INSURANCE`: `Health insurance card` (`EN · Daman`)<br>Clicking any card opens **Modal 10 (`Document detail`)**. |
| Encryption notice | Static text | Reminds user data stays on-device and to save encrypted backups in Profile. |
| `+ Add document` | Action button | Opens **Modal 11 (`Add document`)**. |

#### Modal 10: Document Detail (Bottom Sheet)
- **Controls:** Header (document title) + `X` close button, metadata line (`Category: <category> · Languages: <languages>`), and red `Delete` button.

#### Modal 11: `Add document` (Bottom Sheet)
- **Controls:** Header + `X`, `Title` input, 6 `Category` pills (`Identity`, `Medical`, `School`, `Visa`, `Insurance`, `Other`), `Languages` input (default `EN`), `Expires` input (YYYY-MM-DD), `Choose from gallery` button (file chooser), `Choose file` button (file chooser), and `Save` button.

---

### Screen 7: Profile (`Profile` Tab)
**Heading:** `Profile`  
**Purpose:** Manages child profile details, growth measurements, app language, encrypted backups, activity log, privacy policy, demo data reset, and full data deletion.

#### Elements & Functionality
| Element | Type | Behavior / Details |
| :--- | :--- | :--- |
| Child Profile Card | Display + actions | Shows avatar `A`, `Alisa Ivanova`, `14 Sept 2024 · 2y 2m`, `Moscow, Russia`, `🇷🇺 Russia → 🇦🇪 UAE · Little Stars Nursery, Dubai`. |
| `Photo` | Button (on avatar) | Opens single-file chooser to set child's profile photo. |
| `Edit` | Button (on profile card) | Opens **Modal 12 (`Edit child profile`)**. |
| Growth Card | Display + history | Latest stats (`10.9 kg · 14 Mar 2026`, `82 cm · 3 measurements`) and non-interactive history rows (`10.9 kg · 82 cm`, `9.6 kg · 76 cm`, `7.8 kg · 67 cm`). |
| `+ Add measurement` | Button | Opens **Modal 13 (`Measurement`)**. |
| `Language` (`EN` / `RU`) | Settings row + pills | Switches UI language between English and Russian. *(Note: the row wrapper had a `disabled` attribute in the DOM blocking normal clicks, though pointer/force-clicking `RU`/`EN` switches the language.)* |
| `Export backup` | Settings row | Opens **Modal 14 (`Backup`)**. |
| `Restore from backup` | Settings row | Opens **Modal 15 (`Restore`)**. |
| `Activity log` | Settings row | Opens **Modal 16 (`Activity log`)**. |
| `How we protect your data` | Settings row | Opens **Modal 1 (`How we protect your data`)**. |
| `Face ID / fingerprint` | Disabled toggle | Displays `"Not available on this device or in the web version."` |
| `Load demo data` | Settings row | Triggers native JS `confirm`: `"Load demo data\n\nReplace current data with the demo set?"`. Accepting reloads demo data and shows a parental-consent prompt below Settings (`"The child profile has changed. Confirm you are the parent or legal guardian of Alisa."` with an `I confirm` button). |
| `Delete child profile and all data` | Destructive row | Triggers native JS `confirm`: `"Delete child profile and all data\n\nDelete the child's profile, vaccinations, documents and emergency card from this device? This cannot be undone."` |
| Consent & Footer Card | Display | Shows browser-encryption note, `"Parental consent recorded (Alisa): 29 Nov 2026 · v2026-11-11"`, beta cloud-sync note, and `"KID.ID beta · Feedback: @ler_chirk"` (`@ler_chirk` is clickable text without an `href`). |

#### Modal 12: `Profile` (Edit Child Profile Bottom Sheet)
- **Controls:** Header + `X`, `Child's name`, `Full name (as in passport)`, `Date of birth` (`YYYY-MM-DD`), `Place of birth`, `Nursery / school`, `from` (5 country pills), `now in` (5 country pills), `Save` button.

#### Modal 13: `Measurement` (Bottom Sheet)
- **Controls:** Header + `X`, `Date` (defaults to current date), `Weight, kg`, `Height, cm`, `Save` button.

#### Modal 14: `Backup` (Bottom Sheet)
- **Controls:** Header + `X`, explanation (*"Choose a password — without it nobody can read the backup, including us. Then send the text to yourself (notes, email). Document photos are not included."*), `Password (min. 6 characters)` masked input, `Repeat password` masked input, `Encrypt backup` button.

#### Modal 15: `Restore` (Bottom Sheet)
- **Controls:** Header + `X`, explanation (*"Paste the backup text and enter its password. Current data will be replaced."*), multiline textarea for backup text, `Backup password (if set)` masked input, `Restore` button.

#### Modal 16: `Activity log` (Bottom Sheet)
- **Content:** Header + `X`, subtitle `"Kept only on this phone, encrypted with the rest of the data."`, and reverse-chronological timestamped log of local consent, sharing, and export events (e.g., `Consent given`, `Reminders added to calendar · 2`, `Vaccination card PDF created`, `Emergency card shown as QR · EN`, `Lock-screen card / Medical ID text made`, `FHIR summary exported`).
