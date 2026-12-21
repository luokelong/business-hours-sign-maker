import type { PaperSize, ThemeId } from './print';

export type ScheduleMode = 'daily' | 'grouped';

export type EmblemId =
  | 'none'
  | 'clock'
  | 'coffee'
  | 'storefront'
  | 'scissors'
  | 'leaf'
  | 'clinic'
  | 'studio';

export interface HoursRow {
  id: string;
  label: string;
  isClosed: boolean;
  openTime: string;
  closeTime: string;
  hasBreak: boolean;
  secondOpen: string;
  secondClose: string;
}

export interface BusinessHoursFormState extends Record<string, unknown> {
  businessName: string;
  signHeading: string;
  tagline: string;
  emblemId: EmblemId;
  scheduleMode: ScheduleMode;
  writeInBlankMode: boolean;
  closedLabel: string;
  dailyHours: HoursRow[];
  groupedHours: HoursRow[];
  showContact: boolean;
  phone: string;
  website: string;
  address: string;
  showNotice: boolean;
  noticeText: string;
  paperSize: PaperSize;
  themeId: ThemeId;
}

export const DAY_IDS = [
  { id: 'mon', label: 'Monday', short: 'Mon' },
  { id: 'tue', label: 'Tuesday', short: 'Tue' },
  { id: 'wed', label: 'Wednesday', short: 'Wed' },
  { id: 'thu', label: 'Thursday', short: 'Thu' },
  { id: 'fri', label: 'Friday', short: 'Fri' },
  { id: 'sat', label: 'Saturday', short: 'Sat' },
  { id: 'sun', label: 'Sunday', short: 'Sun' },
] as const;

export const VALID_EMBLEM_IDS = new Set<EmblemId>([
  'none',
  'clock',
  'coffee',
  'storefront',
  'scissors',
  'leaf',
  'clinic',
  'studio',
]);

export const DEFAULT_DAILY_HOURS: HoursRow[] = [
  {
    id: 'mon',
    label: 'Monday',
    isClosed: false,
    openTime: '8:00 AM',
    closeTime: '6:00 PM',
    hasBreak: false,
    secondOpen: '2:00 PM',
    secondClose: '6:00 PM',
  },
  {
    id: 'tue',
    label: 'Tuesday',
    isClosed: false,
    openTime: '8:00 AM',
    closeTime: '6:00 PM',
    hasBreak: false,
    secondOpen: '2:00 PM',
    secondClose: '6:00 PM',
  },
  {
    id: 'wed',
    label: 'Wednesday',
    isClosed: false,
    openTime: '8:00 AM',
    closeTime: '6:00 PM',
    hasBreak: false,
    secondOpen: '2:00 PM',
    secondClose: '6:00 PM',
  },
  {
    id: 'thu',
    label: 'Thursday',
    isClosed: false,
    openTime: '8:00 AM',
    closeTime: '6:00 PM',
    hasBreak: false,
    secondOpen: '2:00 PM',
    secondClose: '6:00 PM',
  },
  {
    id: 'fri',
    label: 'Friday',
    isClosed: false,
    openTime: '8:00 AM',
    closeTime: '7:00 PM',
    hasBreak: false,
    secondOpen: '2:00 PM',
    secondClose: '7:00 PM',
  },
  {
    id: 'sat',
    label: 'Saturday',
    isClosed: false,
    openTime: '9:00 AM',
    closeTime: '5:00 PM',
    hasBreak: false,
    secondOpen: '2:00 PM',
    secondClose: '5:00 PM',
  },
  {
    id: 'sun',
    label: 'Sunday',
    isClosed: true,
    openTime: '10:00 AM',
    closeTime: '4:00 PM',
    hasBreak: false,
    secondOpen: '2:00 PM',
    secondClose: '5:00 PM',
  },
];

export const DEFAULT_GROUPED_HOURS: HoursRow[] = [
  {
    id: 'grp-1',
    label: 'Monday – Thursday',
    isClosed: false,
    openTime: '8:00 AM',
    closeTime: '6:00 PM',
    hasBreak: false,
    secondOpen: '2:00 PM',
    secondClose: '6:00 PM',
  },
  {
    id: 'grp-2',
    label: 'Friday',
    isClosed: false,
    openTime: '8:00 AM',
    closeTime: '7:00 PM',
    hasBreak: false,
    secondOpen: '2:00 PM',
    secondClose: '7:00 PM',
  },
  {
    id: 'grp-3',
    label: 'Saturday',
    isClosed: false,
    openTime: '9:00 AM',
    closeTime: '5:00 PM',
    hasBreak: false,
    secondOpen: '2:00 PM',
    secondClose: '5:00 PM',
  },
  {
    id: 'grp-4',
    label: 'Sunday',
    isClosed: true,
    openTime: '10:00 AM',
    closeTime: '4:00 PM',
    hasBreak: false,
    secondOpen: '2:00 PM',
    secondClose: '5:00 PM',
  },
];

export const DEFAULT_FORM_STATE: BusinessHoursFormState = {
  businessName: 'Cedar & Grain Bakery',
  signHeading: 'BUSINESS HOURS',
  tagline: 'Walk-ins Welcome · Fresh Baked Daily',
  emblemId: 'clock',
  scheduleMode: 'daily',
  writeInBlankMode: false,
  closedLabel: 'Closed',
  dailyHours: DEFAULT_DAILY_HOURS,
  groupedHours: DEFAULT_GROUPED_HOURS,
  showContact: true,
  phone: '(503) 555-0194',
  website: 'cedarandgrain.com',
  address: '418 NW Oak Street, Portland, OR',
  showNotice: true,
  noticeText: 'Holiday hours may vary. Call ahead for custom orders or private appointments.',
  paperSize: 'letter',
  themeId: 'ink-saver',
};

function rowScheduleSignature(row: HoursRow): string {
  if (row.isClosed) {
    return 'CLOSED';
  }
  const primary = `${row.openTime.trim()}|${row.closeTime.trim()}`;
  const secondary = row.hasBreak
    ? `|${row.secondOpen.trim()}|${row.secondClose.trim()}`
    : '';
  return `OPEN|${primary}${secondary}`;
}

/**
 * Collapses consecutive identical daily rows (Mon–Sun) into clean grouped rows
 * such as "Monday – Thursday", "Friday", "Saturday", "Sunday".
 */
export function buildGroupedFromDaily(dailyRows: HoursRow[]): HoursRow[] {
  if (dailyRows.length === 0) {
    return DEFAULT_GROUPED_HOURS.map((row) => ({ ...row }));
  }

  const groups: HoursRow[] = [];
  let startIdx = 0;

  while (startIdx < dailyRows.length) {
    const baseRow = dailyRows[startIdx];
    const sig = rowScheduleSignature(baseRow);
    let endIdx = startIdx;

    while (
      endIdx + 1 < dailyRows.length &&
      rowScheduleSignature(dailyRows[endIdx + 1]) === sig
    ) {
      endIdx += 1;
    }

    const startDay = dailyRows[startIdx].label;
    const endDay = dailyRows[endIdx].label;
    const label = startIdx === endIdx ? startDay : `${startDay} – ${endDay}`;

    groups.push({
      id: `grp-${groups.length + 1}`,
      label: label.slice(0, 28),
      isClosed: baseRow.isClosed,
      openTime: baseRow.openTime,
      closeTime: baseRow.closeTime,
      hasBreak: baseRow.hasBreak,
      secondOpen: baseRow.secondOpen,
      secondClose: baseRow.secondClose,
    });

    startIdx = endIdx + 1;
  }

  return groups.slice(0, 6);
}

export function sanitizeHoursRow(
  raw: unknown,
  fallback: HoursRow,
  fixedLabel?: string
): HoursRow {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ...fallback };
  }
  const obj = raw as Record<string, unknown>;
  const id =
    typeof obj.id === 'string' && obj.id.trim().length > 0
      ? obj.id.slice(0, 24)
      : fallback.id;
  const label =
    fixedLabel ??
    (typeof obj.label === 'string' ? obj.label.slice(0, 28) : fallback.label);
  const isClosed =
    typeof obj.isClosed === 'boolean' ? obj.isClosed : fallback.isClosed;
  const openTime =
    typeof obj.openTime === 'string' ? obj.openTime.slice(0, 14) : fallback.openTime;
  const closeTime =
    typeof obj.closeTime === 'string' ? obj.closeTime.slice(0, 14) : fallback.closeTime;
  const hasBreak =
    typeof obj.hasBreak === 'boolean' ? obj.hasBreak : fallback.hasBreak;
  const secondOpen =
    typeof obj.secondOpen === 'string'
      ? obj.secondOpen.slice(0, 14)
      : fallback.secondOpen;
  const secondClose =
    typeof obj.secondClose === 'string'
      ? obj.secondClose.slice(0, 14)
      : fallback.secondClose;

  return {
    id,
    label,
    isClosed,
    openTime,
    closeTime,
    hasBreak,
    secondOpen,
    secondClose,
  };
}
