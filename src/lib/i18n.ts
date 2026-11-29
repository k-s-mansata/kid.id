import { AppLang, DocCategory, SosCardLang } from "./types";

export const UI_COPY: Record<
  AppLang,
  {
    banner: string;
    tabs: {
      home: string;
      health: string;
      sos: string;
      meds: string;
      docs: string;
      profile: string;
    };
    welcome: {
      title: string;
      subtitle: string;
      childName: string;
      fullName: string;
      dob: string;
      dobHint: string;
      pob: string;
      from: string;
      nowIn: string;
      beforeStart: string;
      consent1: string;
      consent2: string;
      privacyLink: string;
      start: string;
      loadDemo: string;
      footerNotice: string;
    };
    home: {
      emergencyCard: string;
      saveBackup: string;
      saveBackupDesc: string;
      overdue: string;
      nextVaccinations: string;
      allDone: string;
      pendingNote: string;
      addToCalendar: string;
      calendarHint: string;
      sections: string;
      vaccinations: string;
      doneWord: string;
      dueWord: string;
      medicines: string;
      medicinesDesc: string;
      documents: string;
      disclaimer: string;
    };
    health: {
      heading: string;
      cardLabel: string;
      done: string;
      due: string;
      overdue: string;
      importBtn: string;
      sharePdf: string;
      compareWith: string;
      expectsHeader: (countryName: string) => string;
      missingLabel: string;
      noGaps: (countryName: string) => string;
      pediatricianNote: string;
      nextVaccinations: string;
      recordedDoses: string;
      fillFromSchedule: string;
      addRecord: string;
    };
    sos: {
      heading: string;
      dobPrefix: string;
      emergencyServices: string;
      ambulance: string;
      police: string;
      fire: string;
      emergency: string;
      edit: string;
      showQr: string;
      lockScreen: string;
      share: string;
      pdfTrilingual: string;
      fhir: string;
      helper: string;
      trustedCircle: string;
      emptyCircle: string;
      addPerson: string;
      tapToRemove: string;
      footer1: string;
      footer2: string;
    };
    meds: {
      heading: string;
      subtitle: string;
      searchPlaceholder: string;
      activeIngredient: string;
      disclaimer: string;
      addMedicine: string;
    };
    docs: {
      heading: string;
      addDocument: string;
      expiresPrefix: string;
      privacyNote: string;
      categories: Record<DocCategory, string>;
    };
    profile: {
      heading: string;
      photo: string;
      edit: string;
      growth: string;
      measurements: string;
      addMeasurement: string;
      settings: string;
      language: string;
      exportBackup: string;
      restoreBackup: string;
      activityLog: string;
      activityLogSub: string;
      howWeProtect: string;
      biometric: string;
      biometricSub: string;
      loadDemo: string;
      deleteAll: string;
    };
  }
> = {
  en: {
    banner:
      "Test version: data stays in this browser. For real records, use the phone app.",
    tabs: {
      home: "Home",
      health: "Health",
      sos: "SOS",
      meds: "Meds",
      docs: "Docs",
      profile: "Profile",
    },
    welcome: {
      title: "Welcome to KID.ID",
      subtitle:
        "Your child's health and documents — in one place, readable by a doctor in any country.",
      childName: "Child's name",
      fullName: "Full name (as in passport)",
      dob: "Date of birth",
      dobHint: "Year-month-day, e.g. 2024-09-14",
      pob: "Place of birth",
      from: "from",
      nowIn: "now in",
      beforeStart: "Before we start",
      consent1:
        "I am 18 or older and the parent or legal guardian of this child.",
      consent2:
        "I understand that KID.ID stores the data I enter on this device only, does not send it anywhere, and never uses it for advertising. I can delete everything at any time in Profile.",
      privacyLink: "How we protect your data",
      start: "Start",
      loadDemo: "Load demo data",
      footerNotice:
        "Data is encrypted and stays on this phone only: we cannot see it and never upload it. So save an encrypted backup in Profile from time to time, so nothing is lost when you change phones.",
    },
    home: {
      emergencyCard: "Emergency card",
      saveBackup: "Save a backup",
      saveBackupDesc:
        "Data lives only on this phone. If you lose or change it, without a backup the data is gone. The backup is encrypted with your password.",
      overdue: "Overdue",
      nextVaccinations: "Next vaccinations",
      allDone: "All recorded doses are done. Next on the schedule",
      pendingNote: "Scheduled doses based on your current schedule",
      addToCalendar: "Add to calendar",
      calendarHint:
        "Your phone will remind you: a week before a vaccination, a month before a document expires. Events contain only the vaccine or document name and the date.",
      sections: "Sections",
      vaccinations: "Vaccinations",
      doneWord: "done",
      dueWord: "due",
      medicines: "Medicines",
      medicinesDesc:
        "Find the local name of your child's medicine in any country.",
      documents: "Documents",
      disclaimer:
        "KID.ID stores information you enter. It is not medical advice — decisions are always made with your doctor.",
    },
    health: {
      heading: "Vaccinations",
      cardLabel: "VACCINATION CARD",
      done: "Done",
      due: "Due",
      overdue: "Overdue",
      importBtn: "Import",
      sharePdf: "Share as PDF",
      compareWith: "Compare with schedule of",
      expectsHeader: (c) =>
        `The ${c} schedule expects by this age, but the card doesn't show:`,
      missingLabel: "missing",
      noGaps: (c) => `No gaps against the ${c} schedule`,
      pediatricianNote:
        "Show this list to your pediatrician — they decide whether to catch up.",
      nextVaccinations: "Next vaccinations",
      recordedDoses: "Recorded doses",
      fillFromSchedule: "Fill from schedule",
      addRecord: "Add record",
    },
    sos: {
      heading: "Emergency card",
      dobPrefix: "Date of birth",
      emergencyServices: "EMERGENCY SERVICES",
      ambulance: "Ambulance",
      police: "Police",
      fire: "Fire",
      emergency: "Emergency",
      edit: "Edit",
      showQr: "Show QR",
      lockScreen: "Lock screen",
      share: "Share",
      pdfTrilingual: "PDF · EN AR RU",
      fhir: "FHIR · for clinics",
      helper: "Show this screen to a doctor, nanny or teacher. Works offline.",
      trustedCircle: "Trusted circle",
      emptyCircle: "Add dad, nanny, grandma — who can see the card.",
      addPerson: "Add person",
      tapToRemove: "Tap to remove",
      footer1:
        "Show the card on screen or send the PDF or QR to whoever is with your child.",
      footer2:
        "FHIR is the international patient summary format (IPS) with CVX vaccine codes. A clinic can load the file into its system.",
    },
    meds: {
      heading: "Medicines",
      subtitle: "Find the local name of your child's medicine in any country.",
      searchPlaceholder: "Search by name or ingredient",
      activeIngredient: "Active ingredient:",
      disclaimer:
        "Reference information. Ask a doctor or pharmacist before switching a medicine.",
      addMedicine: "Add medicine",
    },
    docs: {
      heading: "Documents",
      addDocument: "Add document",
      expiresPrefix: "Expires",
      privacyNote:
        "Data is encrypted and stays on this phone only: we cannot see it and never upload it. So save an encrypted backup in Profile from time to time, so nothing is lost when you change phones.",
      categories: {
        Identity: "IDENTITY",
        Medical: "MEDICAL",
        School: "SCHOOL",
        Visa: "VISA",
        Insurance: "INSURANCE",
        Other: "OTHER",
      },
    },
    profile: {
      heading: "Profile",
      photo: "Photo",
      edit: "Edit",
      growth: "Growth",
      measurements: "measurements",
      addMeasurement: "Add measurement",
      settings: "Settings",
      language: "Language",
      exportBackup: "Export backup",
      restoreBackup: "Restore from backup",
      activityLog: "Activity log",
      activityLogSub: "When data was shared from this phone",
      howWeProtect: "How we protect your data",
      biometric: "Face ID / fingerprint",
      biometricSub: "Not available on this device or in the web version.",
      loadDemo: "Load demo data",
      deleteAll: "Delete child profile and all data",
    },
  },
  ru: {
    banner:
      "Тестовая версия: данные остаются в этом браузере. Для реальных записей используйте мобильное приложение.",
    tabs: {
      home: "Главная",
      health: "Здоровье",
      sos: "SOS",
      meds: "Лекарства",
      docs: "Документы",
      profile: "Профиль",
    },
    welcome: {
      title: "Добро пожаловать в KID.ID",
      subtitle:
        "Здоровье и документы вашего ребёнка — в одном месте, понятном врачу в любой стране.",
      childName: "Имя ребёнка",
      fullName: "Полное имя (как в паспорте)",
      dob: "Дата рождения",
      dobHint: "Год-месяц-день, напр. 2024-09-14",
      pob: "Место рождения",
      from: "откуда",
      nowIn: "сейчас в",
      beforeStart: "Перед началом",
      consent1:
        "Мне 18 лет или больше, и я являюсь родителем или законным представителем ребёнка.",
      consent2:
        "Я понимаю, что KID.ID хранит данные только на этом устройстве, никуда их не отправляет и не использует для рекламы. Всё можно удалить в любой момент в Профиле.",
      privacyLink: "Как мы защищаем данные",
      start: "Начать",
      loadDemo: "Загрузить демо-данные",
      footerNotice:
        "Данные зашифрованы и хранятся только на этом устройстве. Периодически сохраняйте зашифрованную резервную копию в Профиле.",
    },
    home: {
      emergencyCard: "Экстренная карта",
      saveBackup: "Сохранить резервную копию",
      saveBackupDesc:
        "Данные хранятся только на этом устройстве. Без резервной копии при потере устройства они исчезнут.",
      overdue: "Просрочено",
      nextVaccinations: "Ближайшие прививки",
      allDone: "Все записанные прививки сделаны. Следующие по календарю",
      pendingNote: "Запланированные дозы по вашему текущему календарю",
      addToCalendar: "Добавить в календарь",
      calendarHint:
        "Телефон напомнит: за неделю до прививки, за месяц до окончания срока документа.",
      sections: "Разделы",
      vaccinations: "Прививки",
      doneWord: "сделано",
      dueWord: "к выполнению",
      medicines: "Лекарства",
      medicinesDesc: "Найдите местное название лекарства в любой стране.",
      documents: "Документы",
      disclaimer:
        "KID.ID хранит введённую вами информацию. Это не медицинская рекомендация — решения принимаются с врачом.",
    },
    health: {
      heading: "Прививки",
      cardLabel: "СЕРТИФИКАТ ПРИВИВОК",
      done: "Сделано",
      due: "Скоро",
      overdue: "Просрочено",
      importBtn: "Импорт",
      sharePdf: "Экспорт в PDF",
      compareWith: "Сравнить с календарём",
      expectsHeader: (c) =>
        `По календарю (${c}) к этому возрасту ожидаются, но в карте нет:`,
      missingLabel: "пропущено",
      noGaps: (c) => `Нет пропусков по календарю (${c})`,
      pediatricianNote:
        "Покажите этот список педиатру — врач определит схему догоняющей вакцинации.",
      nextVaccinations: "Ближайшие прививки",
      recordedDoses: "Записанные дозы",
      fillFromSchedule: "Заполнить по календарю",
      addRecord: "Добавить запись",
    },
    sos: {
      heading: "Экстренная карта",
      dobPrefix: "Дата рождения",
      emergencyServices: "ЭКСТРЕННЫЕ СЛУЖБЫ",
      ambulance: "Скорая",
      police: "Полиция",
      fire: "Пожарные",
      emergency: "Экстренная",
      edit: "Изменить",
      showQr: "Показать QR",
      lockScreen: "Экран блокировки",
      share: "Поделиться",
      pdfTrilingual: "PDF · EN AR RU",
      fhir: "FHIR · для клиник",
      helper: "Покажите этот экран врачу, няне или воспитателю. Работает офлайн.",
      trustedCircle: "Доверенный круг",
      emptyCircle: "Добавьте папу, няню, бабушку — кто может видеть карту.",
      addPerson: "Добавить человека",
      tapToRemove: "Нажмите, чтобы удалить",
      footer1:
        "Покажите карту на экране или отправьте PDF / QR тому, кто с ребёнком.",
      footer2:
        "FHIR — международный стандарт медицинской сводки (IPS) с кодами вакцин CVX.",
    },
    meds: {
      heading: "Лекарства",
      subtitle: "Найдите местное название лекарства в любой стране.",
      searchPlaceholder: "Поиск по названию или веществу",
      activeIngredient: "Действующее вещество:",
      disclaimer:
        "Справочная информация. Проконсультируйтесь с врачом или фармацевтом.",
      addMedicine: "Добавить лекарство",
    },
    docs: {
      heading: "Документы",
      addDocument: "Добавить документ",
      expiresPrefix: "Действует до",
      privacyNote:
        "Данные зашифрованы и хранятся только на этом устройстве. Сохраняйте резервную копию в Профиле.",
      categories: {
        Identity: "ЛИЧНЫЕ",
        Medical: "МЕДИЦИНА",
        School: "ШКОЛА/САД",
        Visa: "ВИЗА",
        Insurance: "СТРАХОВКА",
        Other: "ДРУГОЕ",
      },
    },
    profile: {
      heading: "Профиль",
      photo: "Фото",
      edit: "Изменить",
      growth: "Рост и вес",
      measurements: "измерений",
      addMeasurement: "Добавить измерение",
      settings: "Настройки",
      language: "Язык",
      exportBackup: "Экспорт копии",
      restoreBackup: "Восстановить из копии",
      activityLog: "Журнал действий",
      activityLogSub: "Когда данные передавались с устройства",
      howWeProtect: "Как мы защищаем данные",
      biometric: "Face ID / отпечаток",
      biometricSub: "Недоступно на этом устройстве или в веб-версии.",
      loadDemo: "Загрузить демо-данные",
      deleteAll: "Удалить профиль и все данные",
    },
  },
};

export const SOS_CARD_LABELS: Record<
  SosCardLang,
  {
    dir: "ltr" | "rtl";
    dob: string;
    bloodType: string;
    allergies: string;
    conditions: string;
    medications: string;
    pediatrician: string;
    doctorPhone: string;
    parent: string;
    parentPhone: string;
    secondContact: string;
    secondContactPhone: string;
    insurance: string;
    policyNumber: string;
    notes: string;
    emergencyServices: string;
    ambulance: string;
    police: string;
    fire: string;
    emergency: string;
  }
> = {
  en: {
    dir: "ltr",
    dob: "Date of birth",
    bloodType: "BLOOD TYPE",
    allergies: "ALLERGIES",
    conditions: "MEDICAL CONDITIONS",
    medications: "REGULAR MEDICATIONS",
    pediatrician: "PEDIATRICIAN",
    doctorPhone: "DOCTOR PHONE",
    parent: "PARENT",
    parentPhone: "PARENT PHONE",
    secondContact: "SECOND CONTACT",
    secondContactPhone: "SECOND CONTACT PHONE",
    insurance: "INSURANCE",
    policyNumber: "POLICY NUMBER",
    notes: "NOTES",
    emergencyServices: "EMERGENCY SERVICES",
    ambulance: "Ambulance",
    police: "Police",
    fire: "Fire",
    emergency: "Emergency",
  },
  ar: {
    dir: "rtl",
    dob: "تاريخ الميلاد",
    bloodType: "فصيلة الدم",
    allergies: "الحساسية",
    conditions: "الحالات الطبية",
    medications: "الأدوية المنتظمة",
    pediatrician: "طبيب الأطفال",
    doctorPhone: "هاتف الطبيب",
    parent: "ولي الأمر",
    parentPhone: "هاتف ولي الأمر",
    secondContact: "جهة اتصال ثانية",
    secondContactPhone: "هاتف جهة الاتصال الثانية",
    insurance: "التأمين",
    policyNumber: "رقم البوليصة",
    notes: "ملاحظات",
    emergencyServices: "خدمات الطوارئ",
    ambulance: "الإسعاف",
    police: "الشرطة",
    fire: "الدفاع المدني",
    emergency: "الطوارئ",
  },
  ru: {
    dir: "ltr",
    dob: "Дата рождения",
    bloodType: "ГРУППА КРОВИ",
    allergies: "АЛЛЕРГИИ",
    conditions: "ХРОНИЧЕСКИЕ СОСТОЯНИЯ",
    medications: "РЕГУЛЯРНЫЕ ЛЕКАРСТВА",
    pediatrician: "ПЕДИАТР",
    doctorPhone: "ТЕЛЕФОН ВРАЧА",
    parent: "РОДИТЕЛЬ",
    parentPhone: "ТЕЛЕФОН РОДИТЕЛЯ",
    secondContact: "ДОП. КОНТАКТ",
    secondContactPhone: "ТЕЛЕФОН ДОП. КОНТАКТА",
    insurance: "СТРАХОВАЯ",
    policyNumber: "НОМЕР ПОЛИСА",
    notes: "ЗАМЕТКИ",
    emergencyServices: "ЭКСТРЕННЫЕ СЛУЖБЫ",
    ambulance: "Скорая",
    police: "Полиция",
    fire: "Пожарные",
    emergency: "Экстренная",
  },
};
