import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Ban,
  Clock,
  Coffee,
  Diamond,
  Download,
  HeartPulse,
  Leaf,
  Loader2,
  Lock,
  Scissors,
  Store,
} from 'lucide-react';
import { WorkspaceLayout } from './components/WorkspaceLayout';
import { BusinessHoursCanvas, THEME_OPTIONS } from './components/BusinessHoursCanvas';
import { ScheduleEditor } from './components/ScheduleEditor';
import type { HostContext, HostTier, PaperSize, ThemeId, ToastNotice } from './types/print';
import {
  DAY_IDS,
  DEFAULT_DAILY_HOURS,
  DEFAULT_FORM_STATE,
  DEFAULT_GROUPED_HOURS,
  VALID_EMBLEM_IDS,
  buildGroupedFromDaily,
  sanitizeHoursRow,
  type BusinessHoursFormState,
  type EmblemId,
  type HoursRow,
  type ScheduleMode,
} from './types/businessHours';
import {
  DEFAULT_HOST_CONTEXT,
  EXPORT_FALLBACK_TIMEOUT_MS,
  PAPER_CONFIGS,
  createExportRequestId,
  exportSvgStream,
  formatBytes,
  hasReceivedHostInit,
  isStandaloneWindow,
  subscribeExportComplete,
  subscribeHostInit,
} from './utils/printBridge';
import { buildStorageKey, usePersistedFormState } from './utils/formStorage';

const TOOL_TITLE = 'Business Hours Sign Maker';
const TOOL_SUBTITLE = 'Customize hours, store details, emblem & print themes';
const TOOL_SLUG = 'business-hours-sign-maker';
const FORM_STORAGE_KEY = buildStorageKey(TOOL_SLUG, 1);
const SHEET_PAGE_COUNT = 1;

const VALID_THEME_IDS = new Set<ThemeId>(THEME_OPTIONS.map((option) => option.id));

const EMBLEM_OPTIONS: {
  id: EmblemId;
  label: string;
  Icon: typeof Clock;
}[] = [
  { id: 'none', label: 'None', Icon: Ban },
  { id: 'clock', label: 'Clock', Icon: Clock },
  { id: 'coffee', label: 'Cafe', Icon: Coffee },
  { id: 'storefront', label: 'Shop', Icon: Store },
  { id: 'scissors', label: 'Salon', Icon: Scissors },
  { id: 'leaf', label: 'Wellness', Icon: Leaf },
  { id: 'clinic', label: 'Clinic', Icon: HeartPulse },
  { id: 'studio', label: 'Studio', Icon: Diamond },
];

function sanitizeFormState(
  raw: Record<string, unknown>,
  defaults: BusinessHoursFormState
): BusinessHoursFormState {
  const businessName =
    typeof raw.businessName === 'string'
      ? raw.businessName.slice(0, 52)
      : defaults.businessName;
  const signHeading =
    typeof raw.signHeading === 'string'
      ? raw.signHeading.slice(0, 36)
      : defaults.signHeading;
  const tagline =
    typeof raw.tagline === 'string' ? raw.tagline.slice(0, 64) : defaults.tagline;
  const emblemId: EmblemId =
    typeof raw.emblemId === 'string' && VALID_EMBLEM_IDS.has(raw.emblemId as EmblemId)
      ? (raw.emblemId as EmblemId)
      : defaults.emblemId;
  const scheduleMode: ScheduleMode =
    raw.scheduleMode === 'daily' || raw.scheduleMode === 'grouped'
      ? raw.scheduleMode
      : defaults.scheduleMode;
  const writeInBlankMode =
    typeof raw.writeInBlankMode === 'boolean'
      ? raw.writeInBlankMode
      : defaults.writeInBlankMode;
  const closedLabel =
    typeof raw.closedLabel === 'string'
      ? raw.closedLabel.slice(0, 24)
      : defaults.closedLabel;

  const rawDaily = Array.isArray(raw.dailyHours) ? raw.dailyHours : [];
  const dailyHours: HoursRow[] = DAY_IDS.map((day, idx) =>
    sanitizeHoursRow(rawDaily[idx], DEFAULT_DAILY_HOURS[idx], day.label)
  );

  const rawGrouped = Array.isArray(raw.groupedHours) ? raw.groupedHours : [];
  const groupedHours: HoursRow[] =
    rawGrouped.length > 0
      ? rawGrouped.slice(0, 6).map((item, idx) =>
          sanitizeHoursRow(
            item,
            DEFAULT_GROUPED_HOURS[idx] ?? {
              id: `grp-${idx + 1}`,
              label: `Group ${idx + 1}`,
              isClosed: false,
              openTime: '9:00 AM',
              closeTime: '5:00 PM',
              hasBreak: false,
              secondOpen: '2:00 PM',
              secondClose: '6:00 PM',
            }
          )
        )
      : defaults.groupedHours.map((row) => ({ ...row }));

  const showContact =
    typeof raw.showContact === 'boolean' ? raw.showContact : defaults.showContact;
  const phone =
    typeof raw.phone === 'string' ? raw.phone.slice(0, 32) : defaults.phone;
  const website =
    typeof raw.website === 'string' ? raw.website.slice(0, 48) : defaults.website;
  const address =
    typeof raw.address === 'string' ? raw.address.slice(0, 72) : defaults.address;
  const showNotice =
    typeof raw.showNotice === 'boolean' ? raw.showNotice : defaults.showNotice;
  const noticeText =
    typeof raw.noticeText === 'string'
      ? raw.noticeText.slice(0, 110)
      : defaults.noticeText;

  const paperSize: PaperSize =
    raw.paperSize === 'letter' || raw.paperSize === 'a4'
      ? raw.paperSize
      : defaults.paperSize;
  const themeId: ThemeId =
    typeof raw.themeId === 'string' && VALID_THEME_IDS.has(raw.themeId as ThemeId)
      ? (raw.themeId as ThemeId)
      : defaults.themeId;

  return {
    businessName,
    signHeading,
    tagline,
    emblemId,
    scheduleMode,
    writeInBlankMode,
    closedLabel,
    dailyHours,
    groupedHours,
    showContact,
    phone,
    website,
    address,
    showNotice,
    noticeText,
    paperSize,
    themeId,
  };
}

function toSafeFilename(rawName: string): string {
  const slug = rawName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 42);
  return slug ? `${slug}-business-hours.pdf` : `${TOOL_SLUG}.pdf`;
}

export default function App() {
  const [formState, setFormState] = usePersistedFormState(
    FORM_STORAGE_KEY,
    DEFAULT_FORM_STATE,
    sanitizeFormState
  );
  const {
    businessName,
    signHeading,
    tagline,
    emblemId,
    scheduleMode,
    writeInBlankMode,
    closedLabel,
    dailyHours,
    groupedHours,
    showContact,
    phone,
    website,
    address,
    showNotice,
    noticeText,
    paperSize,
    themeId,
  } = formState;
  const pageCount = SHEET_PAGE_COUNT;

  const updateFormField = useCallback(
    <K extends keyof BusinessHoursFormState>(
      field: K,
      value: BusinessHoursFormState[K]
    ) => {
      setFormState((prev) =>
        prev[field] === value ? prev : { ...prev, [field]: value }
      );
    },
    [setFormState]
  );

  const [hostContext, setHostContext] = useState<HostContext>(DEFAULT_HOST_CONTEXT);
  const showDevTierToggle = useMemo(
    () => import.meta.env.DEV && isStandaloneWindow(),
    []
  );
  const [devTierOverride, setDevTierOverride] = useState<HostTier | null>(null);
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const svgRefs = useRef<(SVGSVGElement | null)[]>([]);
  const toastTimerRef = useRef<number | null>(null);
  const isExportingRef = useRef(false);
  const activeExportRef = useRef<{
    requestId: string;
    filename: string;
    pageCount: number;
    paperLabel: string;
  } | null>(null);
  const exportTimerRef = useRef<number | null>(null);
  const exportRafRef = useRef<number | null>(null);
  const afterPrintCleanupRef = useRef<(() => void) | null>(null);

  const clearExportPending = useCallback(() => {
    if (exportTimerRef.current !== null) {
      window.clearTimeout(exportTimerRef.current);
      exportTimerRef.current = null;
    }
    if (exportRafRef.current !== null) {
      window.cancelAnimationFrame(exportRafRef.current);
      exportRafRef.current = null;
    }
    if (afterPrintCleanupRef.current) {
      afterPrintCleanupRef.current();
      afterPrintCleanupRef.current = null;
    }
  }, []);

  useEffect(() => {
    return subscribeHostInit((incoming) => {
      setHostContext(incoming);
    });
  }, []);

  useEffect(() => {
    svgRefs.current.length = pageCount;
  }, [pageCount]);

  useEffect(() => {
    return () => {
      clearExportPending();
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [clearExportPending]);

  const showToast = useCallback((notice: Omit<ToastNotice, 'id'>) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), ...notice });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 5500);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const finishExport = useCallback(
    (notice?: Omit<ToastNotice, 'id'>) => {
      clearExportPending();
      activeExportRef.current = null;
      isExportingRef.current = false;
      setIsExporting(false);
      if (notice) {
        showToast(notice);
      }
    },
    [clearExportPending, showToast]
  );

  useEffect(() => {
    return subscribeExportComplete((event) => {
      if (!isExportingRef.current) {
        return;
      }
      const active = activeExportRef.current;
      if (event.requestId && active?.requestId && event.requestId !== active.requestId) {
        return;
      }

      if (event.status === 'error') {
        finishExport({
          tone: 'error',
          title: 'PDF export failed',
          detail:
            event.message ?? 'Unable to generate your vector PDF. Please try again.',
        });
        return;
      }

      if (event.status === 'cancelled') {
        finishExport(
          event.message
            ? {
                tone: 'info',
                title: 'Export cancelled',
                detail: event.message,
              }
            : undefined
        );
        return;
      }

      const pageWord = active?.pageCount === 1 ? 'page' : 'pages';
      finishExport({
        tone: 'success',
        title: 'Vector PDF downloaded',
        detail:
          event.message ??
          (active
            ? `${active.filename} · ${active.pageCount} ${pageWord} · ${active.paperLabel}`
            : 'Your vector PDF is ready.'),
      });
    });
  }, [finishExport]);

  const handleRegisterSvg = useCallback((pageIndex: number, el: SVGSVGElement | null) => {
    svgRefs.current[pageIndex] = el;
  }, []);

  const handleUpdateScheduleRow = useCallback(
    (mode: ScheduleMode, index: number, patch: Partial<HoursRow>) => {
      setFormState((prev) => {
        const key = mode === 'daily' ? 'dailyHours' : 'groupedHours';
        const nextRows = prev[key].map((row, rowIdx) =>
          rowIdx === index ? { ...row, ...patch } : row
        );
        return { ...prev, [key]: nextRows };
      });
    },
    [setFormState]
  );

  const handleCopyMonToWeekdays = useCallback(() => {
    setFormState((prev) => {
      const monday = prev.dailyHours[0];
      if (!monday) {
        return prev;
      }
      const nextDaily = prev.dailyHours.map((row, idx) =>
        idx >= 1 && idx <= 4
          ? {
              ...row,
              isClosed: monday.isClosed,
              openTime: monday.openTime,
              closeTime: monday.closeTime,
              hasBreak: monday.hasBreak,
              secondOpen: monday.secondOpen,
              secondClose: monday.secondClose,
            }
          : row
      );
      return { ...prev, dailyHours: nextDaily };
    });
    showToast({
      tone: 'info',
      title: 'Weekday hours updated',
      detail: 'Copied Monday schedule to Tuesday through Friday.',
    });
  }, [setFormState, showToast]);

  const handleSyncGroupedFromDaily = useCallback(() => {
    setFormState((prev) => ({
      ...prev,
      groupedHours: buildGroupedFromDaily(prev.dailyHours),
    }));
    showToast({
      tone: 'info',
      title: 'Grouped schedule synced',
      detail: 'Combined matching daily hours into compact grouped rows.',
    });
  }, [setFormState, showToast]);

  const handleAddGroupedRow = useCallback(() => {
    setFormState((prev) => {
      if (prev.groupedHours.length >= 6) {
        return prev;
      }
      const nextRow: HoursRow = {
        id: `grp-${Date.now()}`,
        label: 'Holidays',
        isClosed: true,
        openTime: '10:00 AM',
        closeTime: '4:00 PM',
        hasBreak: false,
        secondOpen: '2:00 PM',
        secondClose: '5:00 PM',
      };
      return { ...prev, groupedHours: [...prev.groupedHours, nextRow] };
    });
  }, [setFormState]);

  const handleRemoveGroupedRow = useCallback(
    (index: number) => {
      setFormState((prev) => {
        if (prev.groupedHours.length <= 1) {
          return prev;
        }
        return {
          ...prev,
          groupedHours: prev.groupedHours.filter((_, idx) => idx !== index),
        };
      });
    },
    [setFormState]
  );

  const handleReset = useCallback(() => {
    setFormState(DEFAULT_FORM_STATE);
    showToast({
      tone: 'info',
      title: 'Workspace reset',
      detail: 'Restored default storefront sign, schedule, US Letter paper, and Ink Saver theme.',
    });
  }, [setFormState, showToast]);

  const paper = PAPER_CONFIGS[paperSize];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const effectiveTier: HostTier =
    showDevTierToggle && devTierOverride !== null ? devTierOverride : hostContext.tier;
  const showProLock = activeTheme.isPro && effectiveTier === 'free';

  const handleExport = () => {
    if (isExportingRef.current) {
      return;
    }

    const requestId = createExportRequestId();
    const filename = toSafeFilename(businessName);
    const activePaper = paper;
    const isProTheme = activeTheme.isPro;

    isExportingRef.current = true;
    setIsExporting(true);
    activeExportRef.current = {
      requestId,
      filename,
      pageCount,
      paperLabel: activePaper.shortLabel,
    };

    exportRafRef.current = window.requestAnimationFrame(() => {
      exportRafRef.current = window.requestAnimationFrame(() => {
        exportRafRef.current = null;
        if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
          return;
        }

        let result;
        try {
          const activeRefs = svgRefs.current.slice(0, pageCount);
          result = exportSvgStream(activeRefs, {
            pageSize: activePaper.id,
            widthPt: activePaper.widthPt,
            heightPt: activePaper.heightPt,
            filename,
            isProTheme,
            requestId,
          });
        } catch {
          finishExport({
            tone: 'error',
            title: 'PDF export failed',
            detail: 'Unable to serialize vector sign for export. Please try again.',
          });
          return;
        }

        if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
          return;
        }

        if (result.pageCount === 0) {
          finishExport({
            tone: 'error',
            title: 'No printable vector sheets found',
            detail: 'Unable to serialize SVG stream from the preview stage.',
          });
          return;
        }

        const sizeLabel = formatBytes(result.totalBytes);
        const proFlag = isProTheme ? 'Pro theme' : 'Free theme';
        const pageWord = result.pageCount === 1 ? 'page' : 'pages';

        const shouldUseDevPdfDownload =
          import.meta.env.DEV &&
          (result.mode === 'standalone' ||
            (result.mode === 'iframe' && !hasReceivedHostInit()));

        if (import.meta.env.DEV && shouldUseDevPdfDownload) {
          void (async () => {
            try {
              const { exportDevVectorPdf } = await import('./utils/devPdfExport');
              const pdfResult = await exportDevVectorPdf(result.payload);
              if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
                return;
              }
              finishExport({
                tone: 'success',
                title: 'Vector PDF downloaded',
                detail: `${pdfResult.filename} · ${pdfResult.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${formatBytes(pdfResult.pdfBytes)}`,
              });
            } catch {
              if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
                return;
              }
              finishExport({
                tone: 'error',
                title: 'PDF export failed',
                detail: 'Unable to compile your vector PDF in dev mode. Please try again.',
              });
            }
          })();
          return;
        }

        if (result.mode === 'standalone') {
          const completeStandalone = () => {
            finishExport({
              tone: 'success',
              title: 'Vector SVG stream generated',
              detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${proFlag} · ${sizeLabel}`,
            });
          };

          const handleAfterPrint = () => {
            completeStandalone();
          };
          window.addEventListener('afterprint', handleAfterPrint, { once: true });
          afterPrintCleanupRef.current = () => {
            window.removeEventListener('afterprint', handleAfterPrint);
          };

          if (typeof window.print === 'function') {
            window.print();
          }

          exportTimerRef.current = window.setTimeout(() => {
            completeStandalone();
          }, 500);
          return;
        }

        const bridgeTitle =
          result.mode === 'iframe'
            ? 'Sent to PrintReady host'
            : result.mode === 'android'
              ? 'Sent to Android print bridge'
              : 'Sent to iOS print bridge';

        exportTimerRef.current = window.setTimeout(() => {
          finishExport({
            tone: 'info',
            title: bridgeTitle,
            detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${sizeLabel}`,
          });
        }, EXPORT_FALLBACK_TIMEOUT_MS);
      });
    });
  };

  const headerActions = (
    <>
      <span className="text-xs font-medium text-slate-500 sm:hidden">Paper Size</span>

      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {showDevTierToggle ? (
          <div
            role="group"
            aria-label="Simulate host tier"
            className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
          >
            {(['free', 'pro'] as const).map((tierValue) => {
              const active = effectiveTier === tierValue;
              return (
                <button
                  key={tierValue}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setDevTierOverride(tierValue)}
                  className={`min-h-[28px] sm:min-h-[30px] px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    active
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tierValue}
                </button>
              );
            })}
          </div>
        ) : null}

        {/* Paper Size Selector */}
        <div
          role="group"
          aria-label="Paper size"
          className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
        >
          {(['letter', 'a4'] as PaperSize[]).map((sizeKey) => {
            const cfg = PAPER_CONFIGS[sizeKey];
            const isSelected = paperSize === sizeKey;
            return (
              <button
                key={sizeKey}
                type="button"
                aria-pressed={isSelected}
                onClick={() => updateFormField('paperSize', sizeKey)}
                className={`min-h-[28px] sm:min-h-[30px] px-2.5 sm:px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cfg.shortLabel}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );

  const primaryAction = (
    <button
      type="button"
      onClick={handleExport}
      disabled={isExporting}
      aria-busy={isExporting}
      className="w-full lg:w-auto lg:min-w-[204px] min-h-[42px] lg:min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 active:bg-slate-950 disabled:bg-slate-900/75 disabled:text-white/90 disabled:hover:bg-slate-900/75 disabled:cursor-not-allowed shadow-xs transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap touch-manipulation cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
    >
      {isExporting ? (
        <Loader2 className="w-4 h-4 text-slate-200 shrink-0 animate-spin" aria-hidden="true" />
      ) : showProLock ? (
        <Lock className="w-4 h-4 text-slate-300 shrink-0" aria-hidden="true" />
      ) : (
        <Download className="w-4 h-4 text-slate-200 shrink-0" aria-hidden="true" />
      )}
      <span className="truncate">
        {isExporting ? 'Generating PDF...' : 'Download Vector PDF'}
      </span>
    </button>
  );

  const controls = (
    <>
      {/* 1. Sign Header & Emblem */}
      <section aria-labelledby="section-header" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-header" className="text-xs font-semibold text-slate-900">
            1. Sign Header &amp; Emblem
          </h2>
          <button
            type="button"
            onClick={handleReset}
            className="text-xs font-medium text-slate-400 hover:text-slate-900 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded px-1 py-0.5"
          >
            Reset
          </button>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="business-name" className="text-xs font-medium text-slate-700">
              Business Name
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {businessName.length}/52
            </span>
          </div>
          <input
            id="business-name"
            type="text"
            value={businessName}
            maxLength={52}
            onChange={(e) => updateFormField('businessName', e.target.value)}
            placeholder="Cedar & Grain Bakery"
            className="w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="sign-heading" className="text-xs font-medium text-slate-700">
              Sign Heading
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {signHeading.length}/36
            </span>
          </div>
          <input
            id="sign-heading"
            type="text"
            value={signHeading}
            maxLength={36}
            onChange={(e) => updateFormField('signHeading', e.target.value)}
            placeholder="BUSINESS HOURS"
            className="w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="sign-tagline" className="text-xs font-medium text-slate-700">
              Tagline (Optional)
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {tagline.length}/64
            </span>
          </div>
          <input
            id="sign-tagline"
            type="text"
            value={tagline}
            maxLength={64}
            onChange={(e) => updateFormField('tagline', e.target.value)}
            placeholder="Walk-ins Welcome · Fresh Daily"
            className="w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
          />
        </div>

        <div className="space-y-1.5">
          <span className="text-xs font-medium text-slate-700 block">Top Emblem</span>
          <div
            role="radiogroup"
            aria-label="Top vector emblem"
            className="grid grid-cols-4 gap-1.5"
          >
            {EMBLEM_OPTIONS.map(({ id, label, Icon }) => {
              const isSelected = emblemId === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => updateFormField('emblemId', id)}
                  className={`min-h-[44px] px-2 py-1.5 rounded-xl border text-center flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    isSelected
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="text-[11px] font-medium leading-none whitespace-nowrap">
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 2. Hours Schedule */}
      <ScheduleEditor
        scheduleMode={scheduleMode}
        writeInBlankMode={writeInBlankMode}
        closedLabel={closedLabel}
        dailyHours={dailyHours}
        groupedHours={groupedHours}
        onChangeMode={(mode) => updateFormField('scheduleMode', mode)}
        onToggleWriteInBlank={(enabled) => updateFormField('writeInBlankMode', enabled)}
        onChangeClosedLabel={(val) => updateFormField('closedLabel', val)}
        onUpdateRow={handleUpdateScheduleRow}
        onCopyMonToWeekdays={handleCopyMonToWeekdays}
        onSyncGroupedFromDaily={handleSyncGroupedFromDaily}
        onAddGroupedRow={handleAddGroupedRow}
        onRemoveGroupedRow={handleRemoveGroupedRow}
      />

      <div className="border-t border-slate-100" />

      {/* 3. Contact & Notice */}
      <section aria-labelledby="section-contact" className="space-y-3.5">
        <h2 id="section-contact" className="text-xs font-semibold text-slate-900">
          3. Contact &amp; Notice
        </h2>

        {/* Contact Details Toggle + Fields */}
        <div className="space-y-2.5">
          <label className="flex items-center justify-between gap-3 cursor-pointer">
            <span className="text-xs font-medium text-slate-700">
              Show Contact Details
            </span>
            <input
              type="checkbox"
              checked={showContact}
              onChange={(e) => updateFormField('showContact', e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 accent-slate-900 shrink-0 cursor-pointer"
            />
          </label>

          {showContact ? (
            <div className="space-y-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <label htmlFor="contact-phone" className="text-xs font-medium text-slate-600 block">
                    Phone
                  </label>
                  <input
                    id="contact-phone"
                    type="text"
                    value={phone}
                    maxLength={32}
                    onChange={(e) => updateFormField('phone', e.target.value)}
                    placeholder="(503) 555-0194"
                    className="w-full min-h-[40px] px-3 py-2 text-base lg:text-sm font-tabular text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="contact-website" className="text-xs font-medium text-slate-600 block">
                    Website or Social
                  </label>
                  <input
                    id="contact-website"
                    type="text"
                    value={website}
                    maxLength={48}
                    onChange={(e) => updateFormField('website', e.target.value)}
                    placeholder="yourshop.com"
                    className="w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="contact-address" className="text-xs font-medium text-slate-600">
                    Street Address
                  </label>
                  <span className="text-[11px] text-slate-400 font-mono font-tabular">
                    {address.length}/72
                  </span>
                </div>
                <input
                  id="contact-address"
                  type="text"
                  value={address}
                  maxLength={72}
                  onChange={(e) => updateFormField('address', e.target.value)}
                  placeholder="418 NW Oak Street, Portland, OR"
                  className="w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
                />
              </div>
            </div>
          ) : null}
        </div>

        <div className="border-t border-slate-100" />

        {/* Bottom Notice Toggle + Textarea */}
        <div className="space-y-2">
          <label className="flex items-center justify-between gap-3 cursor-pointer">
            <span className="text-xs font-medium text-slate-700">
              Show Footer Notice
            </span>
            <input
              type="checkbox"
              checked={showNotice}
              onChange={(e) => updateFormField('showNotice', e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 accent-slate-900 shrink-0 cursor-pointer"
            />
          </label>

          {showNotice ? (
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="notice-text" className="text-xs font-medium text-slate-600">
                  Holiday or Appointment Note
                </label>
                <span className="text-[11px] text-slate-400 font-mono font-tabular">
                  {noticeText.length}/110
                </span>
              </div>
              <textarea
                id="notice-text"
                rows={2}
                value={noticeText}
                maxLength={110}
                onChange={(e) => updateFormField('noticeText', e.target.value)}
                placeholder="Holiday hours may vary. Call ahead for appointments."
                className="w-full px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors resize-none"
              />
            </div>
          ) : null}
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 4. Print Themes */}
      <section aria-labelledby="section-theme" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-theme" className="text-xs font-semibold text-slate-900">
            4. Print Themes
          </h2>
          <span className="text-[11px] text-slate-500 whitespace-nowrap">
            Live preview
          </span>
        </div>

        <div role="radiogroup" aria-label="Print theme" className="space-y-2.5">
          {THEME_OPTIONS.map((option) => {
            const isSelected = themeId === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => updateFormField('themeId', option.id)}
                className={`w-full p-3 rounded-xl border-2 text-left transition-colors flex items-center gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'border-slate-900 bg-slate-50/90 shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                }`}
              >
                {/* Left Swatch Preview Tile */}
                <div
                  className="w-10 h-10 rounded-lg border border-slate-200 bg-white flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <div className="flex items-center gap-1">
                    {option.swatchClasses.map((bgClass, idx) => (
                      <span
                        key={idx}
                        className={`w-2 h-5 rounded-xs border border-slate-900/10 block ${bgClass}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-900 whitespace-nowrap">
                      {option.name}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span
                      className={`text-[11px] font-medium whitespace-nowrap ${
                        option.isPro ? 'text-slate-700' : 'text-slate-500'
                      }`}
                    >
                      {option.isPro ? 'Pro' : 'Free'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500 leading-snug">
                    {option.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );

  const proNotice = showProLock ? (
    <div className="bg-amber-50/90 border-b border-amber-200/90 px-4 sm:px-6 py-2 flex items-center gap-2 text-xs text-amber-950">
      <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0" aria-hidden="true" />
      <p className="leading-snug min-w-0">
        <span className="font-semibold">Pro Theme</span>
        <span aria-hidden="true" className="mx-1.5 text-amber-400">
          ·
        </span>
        <span>Free to preview, Pro required to download.</span>
      </p>
    </div>
  ) : undefined;

  const printGuide = (
    <section
      aria-labelledby="print-guide-heading"
      className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 text-xs text-slate-600"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
        <h2 id="print-guide-heading" className="text-sm font-semibold text-slate-900">
          Print &amp; Display Guide
        </h2>
        <span className="text-[11px] text-slate-500 font-tabular">
          Recommended · 65–80 lb (176–216 gsm) cardstock
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 leading-relaxed">
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            1. Print at 100% / Actual Size
          </strong>
          Disable &ldquo;Fit to Page&rdquo; or &ldquo;Shrink to Fit&rdquo; so the 36 pt
          safe border and storefront proportions stay sharp and centered.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            2. Laminate or Frame for Glass
          </strong>
          Slide your printed sign into a clear acrylic door holder or laminate it—perfect
          for dry-erase updates when using Blank Write-In Mode.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            3. Street-Readable Vector Type
          </strong>
          Every emblem, hairline border, and schedule line exports as pure vector paths so
          customers can read hours clearly from outside.
        </div>
      </div>
    </section>
  );

  return (
    <WorkspaceLayout
      toolTitle={TOOL_TITLE}
      toolSubtitle={TOOL_SUBTITLE}
      paper={paper}
      pageCount={pageCount}
      controls={controls}
      headerActions={headerActions}
      primaryAction={primaryAction}
      proNotice={proNotice}
      printGuide={printGuide}
      toast={toast}
      onDismissToast={dismissToast}
      renderPreview={(sheetWidthClass) => (
        <BusinessHoursCanvas
          formState={formState}
          paper={paper}
          hostTier={effectiveTier}
          sheetWidthClass={sheetWidthClass}
          onRegisterSvg={handleRegisterSvg}
        />
      )}
    />
  );
}
