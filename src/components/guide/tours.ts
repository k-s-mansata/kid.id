import type { ComponentType } from "react";
import {
  FileText,
  HeartPulse,
  Home,
  LayoutGrid,
  Pill,
  Rocket,
  ShieldAlert,
  UserRound,
} from "lucide-react";
import type { AppLang, TabId } from "@/lib/types";

type L = Record<AppLang, string>;

export type Placement = "top" | "bottom" | "left" | "right" | "center";

export interface GuideStep {
  /** Matches a `data-guide="…"` attribute in the UI. */
  target: string;
  title: L;
  body: L;
  position?: Placement;
}

export interface GuideTour {
  id: string;
  icon: ComponentType<{ className?: string }>;
  /** Tab the tour runs on. `null` = the onboarding (welcome) screen. */
  tab: TabId | null;
  title: L;
  summary: L;
  steps: GuideStep[];
}

export const GUIDE_TOURS: GuideTour[] = [
  {
    id: "welcome",
    icon: Rocket,
    tab: null,
    title: { en: "Getting started", ru: "Первые шаги" },
    summary: {
      en: "Create your child's profile in under a minute.",
      ru: "Создайте профиль ребёнка меньше чем за минуту.",
    },
    steps: [
      {
        target: "welcome.lang",
        title: { en: "Pick your language", ru: "Выберите язык" },
        body: {
          en: "Switch the whole app between English and Russian at any time.",
          ru: "Переключайте всё приложение между русским и английским в любой момент.",
        },
      },
      {
        target: "welcome.demo",
        title: { en: "Just looking? Try sample data", ru: "Просто посмотреть? Загрузите пример" },
        body: {
          en: "Loads a complete example profile so you can explore every screen without typing anything.",
          ru: "Загружает готовый пример профиля — можно изучить все экраны, ничего не вводя.",
        },
      },
      {
        target: "welcome.name",
        title: { en: "Tell us about your child", ru: "Расскажите о ребёнке" },
        body: {
          en: "Write the full name exactly as in the passport so doctors abroad can match records.",
          ru: "Укажите полное имя как в паспорте, чтобы врачи за границей могли сопоставить документы.",
        },
      },
      {
        target: "welcome.countries",
        title: { en: "Where from, where now", ru: "Откуда вы и где сейчас" },
        body: {
          en: "KID.ID uses these to compare vaccination schedules and find local medicines and emergency numbers.",
          ru: "По этим странам KID.ID сравнивает календари прививок, подбирает местные лекарства и номера экстренных служб.",
        },
      },
      {
        target: "welcome.consent",
        title: { en: "Your data stays with you", ru: "Данные остаются у вас" },
        body: {
          en: "Everything is stored only on this device. Confirm both statements to continue.",
          ru: "Всё хранится только на этом устройстве. Подтвердите оба пункта, чтобы продолжить.",
        },
      },
      {
        target: "welcome.start",
        title: { en: "Create the profile", ru: "Создайте профиль" },
        body: {
          en: "Tap Start. You can change any detail later in Profile.",
          ru: "Нажмите «Начать». Любые данные можно изменить позже в Профиле.",
        },
        position: "top",
      },
    ],
  },
  {
    id: "basics",
    icon: LayoutGrid,
    tab: "home",
    title: { en: "App basics", ru: "Основы приложения" },
    summary: {
      en: "Find your way around in four quick steps.",
      ru: "Как ориентироваться в приложении — за четыре шага.",
    },
    steps: [
      {
        target: "nav.tabs",
        title: { en: "Six sections, one tap away", ru: "Шесть разделов в одно касание" },
        body: {
          en: "Home, Health, SOS, Meds, Docs and Profile all live in this bar at the bottom.",
          ru: "Главная, Здоровье, SOS, Лекарства, Документы и Профиль — всё в этой нижней панели.",
        },
        position: "top",
      },
      {
        target: "nav.tab.sos",
        title: { en: "SOS is always red", ru: "SOS всегда красная" },
        body: {
          en: "So you can find the emergency card instantly — it works offline too.",
          ru: "Чтобы экстренная карта находилась мгновенно. Она работает и без интернета.",
        },
        position: "top",
      },
      {
        target: "nav.beta",
        title: { en: "Test version", ru: "Тестовая версия" },
        body: {
          en: "In this web version, data stays only in this browser. Tap for details.",
          ru: "В веб-версии данные хранятся только в этом браузере. Нажмите, чтобы узнать подробнее.",
        },
        position: "bottom",
      },
      {
        target: "nav.guide",
        title: { en: "Help is always here", ru: "Помощь всегда рядом" },
        body: {
          en: "Open the guide anytime to replay a tour or learn another feature.",
          ru: "Откройте гид в любой момент, чтобы повторить тур или изучить другую функцию.",
        },
        position: "bottom",
      },
    ],
  },
  {
    id: "home",
    icon: Home,
    tab: "home",
    title: { en: "Home dashboard", ru: "Главный экран" },
    summary: {
      en: "Everything important about your child on one screen.",
      ru: "Всё самое важное о ребёнке на одном экране.",
    },
    steps: [
      {
        target: "home.hero",
        title: { en: "Your child at a glance", ru: "Ребёнок с первого взгляда" },
        body: {
          en: "Age, the countries you live between, doses done and due, and saved documents. Tap to open the profile.",
          ru: "Возраст, страны переезда, сделанные и предстоящие прививки, документы. Нажмите, чтобы открыть профиль.",
        },
      },
      {
        target: "home.sos",
        title: { en: "Emergency card, one tap away", ru: "Экстренная карта в одно касание" },
        body: {
          en: "Blood type and allergies right on Home. Tap for the full card and its QR code.",
          ru: "Группа крови и аллергии прямо на главной. Нажмите, чтобы открыть карту и QR-код.",
        },
      },
      {
        target: "home.overdue",
        title: { en: "Overdue doses", ru: "Просроченные прививки" },
        body: {
          en: "Doses that should already be done. Tap to review them in Health.",
          ru: "Прививки, которые уже должны быть сделаны. Нажмите, чтобы проверить их в разделе «Здоровье».",
        },
      },
      {
        target: "home.next",
        title: { en: "What's coming up", ru: "Что впереди" },
        body: {
          en: "The next scheduled vaccinations with their dates.",
          ru: "Ближайшие прививки по календарю с датами.",
        },
      },
      {
        target: "home.calendar",
        title: { en: "Never miss a dose", ru: "Не пропустите прививку" },
        body: {
          en: "Adds reminders to your phone's calendar: a week before each vaccination.",
          ru: "Добавляет напоминания в календарь телефона — за неделю до каждой прививки.",
        },
      },
      {
        target: "home.backup",
        title: { en: "Back up from time to time", ru: "Делайте резервные копии" },
        body: {
          en: "Data lives only on this phone. An encrypted backup keeps it safe if you lose or change it.",
          ru: "Данные хранятся только на этом телефоне. Зашифрованная копия сохранит их при потере или смене телефона.",
        },
      },
      {
        target: "home.sections",
        title: { en: "Jump to any section", ru: "Быстрый переход" },
        body: {
          en: "Shortcuts to vaccinations, medicines and documents.",
          ru: "Ярлыки к прививкам, лекарствам и документам.",
        },
      },
    ],
  },
  {
    id: "health",
    icon: HeartPulse,
    tab: "health",
    title: { en: "Vaccinations", ru: "Прививки" },
    summary: {
      en: "Track doses and compare with any country's schedule.",
      ru: "Учёт прививок и сравнение с календарём любой страны.",
    },
    steps: [
      {
        target: "health.card",
        title: { en: "Your vaccination card", ru: "Карта прививок" },
        body: {
          en: "Doses done, due and overdue. The coloured bar shows overall progress.",
          ru: "Сделанные, предстоящие и просроченные прививки. Цветная полоса показывает общий прогресс.",
        },
      },
      {
        target: "health.import",
        title: { en: "Import a certificate", ru: "Импорт сертификата" },
        body: {
          en: "Paste text from a paper or clinic certificate — vaccines and dates are recognised on your device.",
          ru: "Вставьте текст из бумажного или клинического сертификата — прививки и даты распознаются прямо на устройстве.",
        },
      },
      {
        target: "health.pdf",
        title: { en: "Share with a doctor", ru: "Покажите врачу" },
        body: {
          en: "Creates a PDF of the card to print or send.",
          ru: "Создаёт PDF карты, чтобы распечатать или отправить.",
        },
      },
      {
        target: "health.compare",
        title: { en: "Compare with any country", ru: "Сравнение с любой страной" },
        body: {
          en: "Pick a country to see which doses its schedule expects by your child's age but the card doesn't show.",
          ru: "Выберите страну и увидите, какие прививки её календарь ожидает к этому возрасту, но которых нет в карте.",
        },
      },
      {
        target: "health.fill",
        title: { en: "Fill from schedule", ru: "Заполнить по календарю" },
        body: {
          en: "Adds the remaining doses of that schedule as due dates, so you get reminders.",
          ru: "Добавляет оставшиеся прививки календаря как запланированные — с напоминаниями.",
        },
      },
      {
        target: "health.next",
        title: { en: "Due and overdue", ru: "Предстоящие и просроченные" },
        body: {
          en: "Tap any dose to edit it or mark it as done.",
          ru: "Нажмите на прививку, чтобы изменить её или отметить как сделанную.",
        },
      },
      {
        target: "health.add",
        title: { en: "Add a record", ru: "Добавить запись" },
        body: {
          en: "Log a dose with its date, clinic and batch number.",
          ru: "Запишите прививку с датой, клиникой и номером серии.",
        },
        position: "bottom",
      },
    ],
  },
  {
    id: "sos",
    icon: ShieldAlert,
    tab: "sos",
    title: { en: "Emergency card", ru: "Экстренная карта" },
    summary: {
      en: "Vital facts any doctor can read — even offline.",
      ru: "Важные данные, понятные любому врачу, — даже без интернета.",
    },
    steps: [
      {
        target: "sos.language",
        title: { en: "Speak the doctor's language", ru: "На языке врача" },
        body: {
          en: "Switch the card to English, Arabic or Russian for whoever is helping your child.",
          ru: "Переключите карту на английский, арабский или русский — для того, кто помогает ребёнку.",
        },
      },
      {
        target: "sos.critical",
        title: { en: "Critical facts first", ru: "Самое важное — первым" },
        body: {
          en: "Blood type, allergies and conditions are the largest items on the card.",
          ru: "Группа крови, аллергии и заболевания — самые заметные пункты карты.",
        },
      },
      {
        target: "sos.services",
        title: { en: "Local emergency numbers", ru: "Местные экстренные номера" },
        body: {
          en: "Numbers for the country you live in. Tap one to call.",
          ru: "Номера страны, где вы живёте. Нажмите, чтобы позвонить.",
        },
        position: "top",
      },
      {
        target: "sos.qr",
        title: { en: "Share without internet", ru: "Без интернета" },
        body: {
          en: "Shows a QR code any phone camera can read — no app needed.",
          ru: "Показывает QR-код, который считает камера любого телефона, — без приложений.",
        },
      },
      {
        target: "sos.lock",
        title: { en: "On the lock screen", ru: "На экране блокировки" },
        body: {
          en: "Save a wallpaper or Medical ID text so rescuers see vital facts without unlocking your phone.",
          ru: "Сохраните обои или текст для Медкарты — спасатели увидят важное, не разблокируя телефон.",
        },
      },
      {
        target: "sos.actions",
        title: { en: "Edit, share and export", ru: "Изменить, поделиться, экспорт" },
        body: {
          en: "Keep the card up to date, share it, print a trilingual PDF or export a FHIR file for clinics.",
          ru: "Обновляйте карту, делитесь ею, печатайте PDF на трёх языках или выгружайте FHIR-файл для клиник.",
        },
      },
      {
        target: "sos.circle",
        title: { en: "Trusted circle", ru: "Доверенный круг" },
        body: {
          en: "Choose who can see the card — dad, a nanny, grandparents.",
          ru: "Выберите, кто может видеть карту: папа, няня, бабушки и дедушки.",
        },
      },
    ],
  },
  {
    id: "meds",
    icon: Pill,
    tab: "meds",
    title: { en: "Medicines", ru: "Лекарства" },
    summary: {
      en: "Find your child's medicine under its local name.",
      ru: "Найдите лекарство ребёнка под местным названием.",
    },
    steps: [
      {
        target: "meds.country",
        title: { en: "Where are you buying?", ru: "Где вы покупаете?" },
        body: {
          en: "Choose a country and the local equivalents update instantly.",
          ru: "Выберите страну — местные аналоги обновятся сразу.",
        },
      },
      {
        target: "meds.search",
        title: { en: "Search the way you know it", ru: "Ищите привычным способом" },
        body: {
          en: "Type the brand you know from home, or the active ingredient.",
          ru: "Введите привычное название или действующее вещество.",
        },
      },
      {
        target: "meds.card",
        title: { en: "Your medicine", ru: "Ваше лекарство" },
        body: {
          en: "The medicine you know, what it's for, and its active ingredient.",
          ru: "Знакомое лекарство, от чего оно и действующее вещество.",
        },
      },
      {
        target: "meds.equivalent",
        title: { en: "Ask the pharmacist for this", ru: "Спросите в аптеке это" },
        body: {
          en: "Local brands with the same ingredient. Always confirm the dose with a pharmacist.",
          ru: "Местные препараты с тем же веществом. Дозировку всегда уточняйте у фармацевта.",
        },
      },
      {
        target: "meds.add",
        title: { en: "Add your own", ru: "Добавьте своё" },
        body: {
          en: "Save medicines your child uses, with their names in each country.",
          ru: "Сохраните лекарства ребёнка с названиями в разных странах.",
        },
        position: "bottom",
      },
    ],
  },
  {
    id: "docs",
    icon: FileText,
    tab: "docs",
    title: { en: "Documents", ru: "Документы" },
    summary: {
      en: "Passports, visas and certificates in one safe place.",
      ru: "Паспорта, визы и справки в одном надёжном месте.",
    },
    steps: [
      {
        target: "docs.add",
        title: { en: "Add a document", ru: "Добавьте документ" },
        body: {
          en: "Attach a photo or file, its languages and an expiry date.",
          ru: "Прикрепите фото или файл, укажите языки и срок действия.",
        },
        position: "bottom",
      },
      {
        target: "docs.list",
        title: { en: "Organised by type", ru: "По категориям" },
        body: {
          en: "Identity, medical, school, visa and insurance — each with its own colour.",
          ru: "Удостоверения, медицина, школа, визы и страховка — у каждой категории свой цвет.",
        },
      },
      {
        target: "docs.item",
        title: { en: "Expiry at a glance", ru: "Срок действия на виду" },
        body: {
          en: "Languages and expiry dates show on every document. Tap to view or delete it.",
          ru: "Языки и срок действия видны у каждого документа. Нажмите, чтобы открыть или удалить.",
        },
      },
      {
        target: "docs.privacy",
        title: { en: "Stored only here", ru: "Хранится только здесь" },
        body: {
          en: "Files stay encrypted on this device and are never uploaded.",
          ru: "Файлы зашифрованы на этом устройстве и никуда не загружаются.",
        },
        position: "top",
      },
    ],
  },
  {
    id: "profile",
    icon: UserRound,
    tab: "profile",
    title: { en: "Profile & privacy", ru: "Профиль и приватность" },
    summary: {
      en: "Growth, backups and control over your data.",
      ru: "Рост, резервные копии и контроль над данными.",
    },
    steps: [
      {
        target: "profile.card",
        title: { en: "Child profile", ru: "Профиль ребёнка" },
        body: {
          en: "Name, birth details, countries and nursery. Tap Edit to change them, or the camera to add a photo.",
          ru: "Имя, данные о рождении, страны и детский сад. «Изменить» — для правки, камера — чтобы добавить фото.",
        },
      },
      {
        target: "profile.growth",
        title: { en: "Growth", ru: "Рост и вес" },
        body: {
          en: "Log weight and height at each check-up.",
          ru: "Записывайте вес и рост на каждом осмотре.",
        },
      },
      {
        target: "profile.language",
        title: { en: "App language", ru: "Язык приложения" },
        body: {
          en: "English or Russian — change it any time.",
          ru: "Русский или английский — можно сменить в любой момент.",
        },
      },
      {
        target: "profile.backup",
        title: { en: "Encrypted backups", ru: "Зашифрованные копии" },
        body: {
          en: "Export a password-protected backup, then restore it on a new phone.",
          ru: "Сохраните копию под паролем и восстановите её на новом телефоне.",
        },
      },
      {
        target: "profile.activity",
        title: { en: "Activity log", ru: "Журнал действий" },
        body: {
          en: "Every time data left this phone — PDF, QR, calendar or FHIR — is listed here.",
          ru: "Здесь видно каждый раз, когда данные покидали телефон: PDF, QR, календарь или FHIR.",
        },
      },
      {
        target: "profile.privacy",
        title: { en: "How we protect your data", ru: "Как мы защищаем данные" },
        body: {
          en: "Read exactly how encryption and local storage work.",
          ru: "Подробно о шифровании и хранении данных на устройстве.",
        },
      },
      {
        target: "profile.delete",
        title: { en: "Delete in one step", ru: "Удаление в один шаг" },
        body: {
          en: "Erase the profile and all data from this device whenever you choose.",
          ru: "Удалите профиль и все данные с устройства, когда захотите.",
        },
        position: "top",
      },
    ],
  },
];

export const GUIDE_COPY: Record<
  AppLang,
  {
    guide: string;
    hubTitle: string;
    hubSubtitle: string;
    progress: (done: number, total: number) => string;
    steps: (n: number) => string;
    completed: string;
    start: string;
    replay: string;
    sampleNote: string;
    resetProgress: string;
    stepOf: (i: number, n: number) => string;
    back: string;
    next: string;
    done: string;
    nextTour: (title: string) => string;
    introTitle: string;
    introBody: string;
    introOpen: string;
    introLater: string;
    laterToast: string;
    exitTitle: string;
    exitBody: string;
    exitConfirm: string;
    exitCancel: string;
    completeToast: (title: string) => string;
    sampleToast: string;
    rowLabel: string;
    rowSub: string;
  }
> = {
  en: {
    guide: "Guide",
    hubTitle: "Product guide",
    hubSubtitle: "Short, step-by-step tours of every feature.",
    progress: (d, t) => `${d} of ${t} tours completed`,
    steps: (n) => `${n} steps`,
    completed: "Completed",
    start: "Start",
    replay: "Replay",
    sampleNote:
      "Feature tours open with sample records (Alisa), so you can explore safely before adding your own child.",
    resetProgress: "Reset progress",
    stepOf: (i, n) => `Step ${i} of ${n}`,
    back: "Back",
    next: "Next",
    done: "Done",
    nextTour: (t) => `Next: ${t}`,
    introTitle: "New here? Start with the guide",
    introBody:
      "Short tours show how each feature works, step by step. Open the guide anytime from this button.",
    introOpen: "Open guide",
    introLater: "Maybe later",
    laterToast: "The guide is always one tap away in the header",
    exitTitle: "Exit the tour?",
    exitBody: "You can restart it anytime from the Guide button.",
    exitConfirm: "Exit tour",
    exitCancel: "Keep going",
    completeToast: (t) => `Tour complete: ${t}`,
    sampleToast: "Sample records loaded for the tour",
    rowLabel: "Product guide",
    rowSub: "Step-by-step tours of every feature",
  },
  ru: {
    guide: "Гид",
    hubTitle: "Гид по приложению",
    hubSubtitle: "Короткие пошаговые туры по каждой функции.",
    progress: (d, t) => `Пройдено туров: ${d} из ${t}`,
    steps: (n) => `Шагов: ${n}`,
    completed: "Пройдено",
    start: "Начать",
    replay: "Ещё раз",
    sampleNote:
      "Туры по функциям открываются на примере (Алиса) — можно спокойно всё изучить до добавления своего ребёнка.",
    resetProgress: "Сбросить прогресс",
    stepOf: (i, n) => `Шаг ${i} из ${n}`,
    back: "Назад",
    next: "Далее",
    done: "Готово",
    nextTour: (t) => `Далее: ${t}`,
    introTitle: "Впервые здесь? Начните с гида",
    introBody:
      "Короткие туры шаг за шагом покажут, как работает каждая функция. Гид всегда открывается этой кнопкой.",
    introOpen: "Открыть гид",
    introLater: "Позже",
    laterToast: "Гид всегда доступен в верхней панели",
    exitTitle: "Выйти из тура?",
    exitBody: "Его можно запустить снова кнопкой «Гид».",
    exitConfirm: "Выйти",
    exitCancel: "Продолжить",
    completeToast: (t) => `Тур пройден: ${t}`,
    sampleToast: "Для тура загружен пример данных",
    rowLabel: "Гид по приложению",
    rowSub: "Пошаговые туры по всем функциям",
  },
};
