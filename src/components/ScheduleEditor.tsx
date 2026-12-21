import { Copy, Plus, RefreshCw, Trash2 } from 'lucide-react';
import type { HoursRow, ScheduleMode } from '../types/businessHours';

interface ScheduleEditorProps {
  scheduleMode: ScheduleMode;
  writeInBlankMode: boolean;
  closedLabel: string;
  dailyHours: HoursRow[];
  groupedHours: HoursRow[];
  onChangeMode: (mode: ScheduleMode) => void;
  onToggleWriteInBlank: (enabled: boolean) => void;
  onChangeClosedLabel: (value: string) => void;
  onUpdateRow: (mode: ScheduleMode, index: number, patch: Partial<HoursRow>) => void;
  onCopyMonToWeekdays: () => void;
  onSyncGroupedFromDaily: () => void;
  onAddGroupedRow: () => void;
  onRemoveGroupedRow: (index: number) => void;
}

export function ScheduleEditor({
  scheduleMode,
  writeInBlankMode,
  closedLabel,
  dailyHours,
  groupedHours,
  onChangeMode,
  onToggleWriteInBlank,
  onChangeClosedLabel,
  onUpdateRow,
  onCopyMonToWeekdays,
  onSyncGroupedFromDaily,
  onAddGroupedRow,
  onRemoveGroupedRow,
}: ScheduleEditorProps) {
  const rows = scheduleMode === 'daily' ? dailyHours : groupedHours;

  return (
    <section aria-labelledby="section-schedule" className="space-y-3.5">
      <div className="flex items-center justify-between gap-2">
        <h2 id="section-schedule" className="text-xs font-semibold text-slate-900">
          2. Hours Schedule
        </h2>
        <span className="text-[11px] text-slate-500 font-tabular whitespace-nowrap">
          {rows.length} {rows.length === 1 ? 'row' : 'rows'}
        </span>
      </div>

      {/* Mode Switcher: Daily vs Grouped */}
      <div
        role="group"
        aria-label="Schedule display mode"
        className="grid grid-cols-2 gap-1 p-1 bg-slate-100 border border-slate-200/80 rounded-xl"
      >
        {(
          [
            { id: 'daily', label: 'Daily (Mon–Sun)' },
            { id: 'grouped', label: 'Grouped' },
          ] as const
        ).map((option) => {
          const isSelected = scheduleMode === option.id;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onChangeMode(option.id)}
              className={`min-h-[34px] px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                isSelected
                  ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      {/* Blank Write-In Mode Switch */}
      <label className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:border-slate-300 transition-colors cursor-pointer">
        <div className="min-w-0">
          <span className="text-xs font-medium text-slate-900 block leading-snug">
            Blank Write-In Mode
          </span>
          <span className="text-[11px] text-slate-500 block leading-snug mt-0.5">
            Print clean blank lines to hand-write hours
          </span>
        </div>
        <input
          type="checkbox"
          checked={writeInBlankMode}
          onChange={(e) => onToggleWriteInBlank(e.target.checked)}
          className="h-4 w-4 rounded border-slate-300 accent-slate-900 shrink-0 cursor-pointer"
        />
      </label>

      {/* Quick Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {scheduleMode === 'daily' ? (
          <button
            type="button"
            onClick={onCopyMonToWeekdays}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:text-slate-900 hover:border-slate-300 hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900"
          >
            <Copy className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
            <span>Apply Mon to Mon–Fri</span>
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={onSyncGroupedFromDaily}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:text-slate-900 hover:border-slate-300 hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900"
            >
              <RefreshCw className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
              <span>Sync from Daily</span>
            </button>
            <button
              type="button"
              onClick={onAddGroupedRow}
              disabled={groupedHours.length >= 6}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:text-slate-900 hover:border-slate-300 hover:bg-slate-50 disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900"
            >
              <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Add Row</span>
            </button>
          </>
        )}
      </div>

      {/* Rows List */}
      <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl bg-white overflow-hidden">
        {rows.map((row, index) => (
          <div key={`${scheduleMode}-${row.id}-${index}`} className="p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              {scheduleMode === 'daily' ? (
                <span className="text-xs font-semibold text-slate-900 whitespace-nowrap">
                  {row.label}
                </span>
              ) : (
                <input
                  type="text"
                  value={row.label}
                  maxLength={28}
                  aria-label={`Row ${index + 1} day label`}
                  onChange={(e) =>
                    onUpdateRow('grouped', index, { label: e.target.value })
                  }
                  placeholder="Monday – Friday"
                  className="min-w-0 flex-1 min-h-[34px] px-2.5 py-1 text-base lg:text-sm font-medium text-slate-900 bg-slate-50/70 border border-slate-200 rounded-lg placeholder:text-slate-400 focus:bg-white focus:border-slate-900 focus:outline-none transition-colors"
                />
              )}

              <div className="flex items-center gap-1.5 shrink-0">
                <div
                  role="group"
                  aria-label={`${row.label || `Row ${index + 1}`} open status`}
                  className="inline-flex items-center p-0.5 bg-slate-100 rounded-lg border border-slate-200/80"
                >
                  <button
                    type="button"
                    aria-pressed={!row.isClosed}
                    onClick={() => onUpdateRow(scheduleMode, index, { isClosed: false })}
                    className={`px-2 py-1 rounded-md text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      !row.isClosed
                        ? 'bg-white text-slate-900 shadow-2xs'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    Open
                  </button>
                  <button
                    type="button"
                    aria-pressed={row.isClosed}
                    onClick={() => onUpdateRow(scheduleMode, index, { isClosed: true })}
                    className={`px-2 py-1 rounded-md text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      row.isClosed
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    Closed
                  </button>
                </div>

                {scheduleMode === 'grouped' && groupedHours.length > 1 ? (
                  <button
                    type="button"
                    onClick={() => onRemoveGroupedRow(index)}
                    aria-label={`Remove ${row.label || `row ${index + 1}`}`}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                ) : null}
              </div>
            </div>

            {!row.isClosed ? (
              writeInBlankMode ? (
                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <span className="text-[11px] text-slate-500">
                    {row.hasBreak
                      ? 'Two blank write-in lines (split shift)'
                      : 'Single blank write-in line'}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateRow(scheduleMode, index, { hasBreak: !row.hasBreak })
                    }
                    className="text-[11px] font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap cursor-pointer"
                  >
                    {row.hasBreak ? '1 line' : '+ 2nd line'}
                  </button>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={row.openTime}
                      maxLength={14}
                      aria-label={`${row.label} opening time`}
                      onChange={(e) =>
                        onUpdateRow(scheduleMode, index, { openTime: e.target.value })
                      }
                      placeholder="9:00 AM"
                      className="w-full min-w-0 min-h-[34px] px-2.5 py-1 text-base lg:text-sm font-tabular text-slate-900 bg-slate-50/70 border border-slate-200 rounded-lg placeholder:text-slate-400 focus:bg-white focus:border-slate-900 focus:outline-none transition-colors"
                    />
                    <span className="text-xs text-slate-400 shrink-0" aria-hidden="true">
                      –
                    </span>
                    <input
                      type="text"
                      value={row.closeTime}
                      maxLength={14}
                      aria-label={`${row.label} closing time`}
                      onChange={(e) =>
                        onUpdateRow(scheduleMode, index, { closeTime: e.target.value })
                      }
                      placeholder="6:00 PM"
                      className="w-full min-w-0 min-h-[34px] px-2.5 py-1 text-base lg:text-sm font-tabular text-slate-900 bg-slate-50/70 border border-slate-200 rounded-lg placeholder:text-slate-400 focus:bg-white focus:border-slate-900 focus:outline-none transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateRow(scheduleMode, index, {
                          hasBreak: !row.hasBreak,
                          closeTime:
                            !row.hasBreak && row.closeTime === '6:00 PM'
                              ? '12:30 PM'
                              : row.closeTime,
                        })
                      }
                      className={`px-2 py-1.5 rounded-lg text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                        row.hasBreak
                          ? 'bg-slate-900 text-white hover:bg-slate-800'
                          : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'
                      }`}
                    >
                      {row.hasBreak ? '− Split' : '+ Split'}
                    </button>
                  </div>

                  {row.hasBreak ? (
                    <div className="flex items-center gap-1.5 pl-2 border-l border-slate-200">
                      <span className="text-[11px] text-slate-400 whitespace-nowrap shrink-0">
                        2nd
                      </span>
                      <input
                        type="text"
                        value={row.secondOpen}
                        maxLength={14}
                        aria-label={`${row.label} second shift opening time`}
                        onChange={(e) =>
                          onUpdateRow(scheduleMode, index, {
                            secondOpen: e.target.value,
                          })
                        }
                        placeholder="2:00 PM"
                        className="w-full min-w-0 min-h-[34px] px-2.5 py-1 text-base lg:text-sm font-tabular text-slate-900 bg-slate-50/70 border border-slate-200 rounded-lg placeholder:text-slate-400 focus:bg-white focus:border-slate-900 focus:outline-none transition-colors"
                      />
                      <span className="text-xs text-slate-400 shrink-0" aria-hidden="true">
                        –
                      </span>
                      <input
                        type="text"
                        value={row.secondClose}
                        maxLength={14}
                        aria-label={`${row.label} second shift closing time`}
                        onChange={(e) =>
                          onUpdateRow(scheduleMode, index, {
                            secondClose: e.target.value,
                          })
                        }
                        placeholder="6:00 PM"
                        className="w-full min-w-0 min-h-[34px] px-2.5 py-1 text-base lg:text-sm font-tabular text-slate-900 bg-slate-50/70 border border-slate-200 rounded-lg placeholder:text-slate-400 focus:bg-white focus:border-slate-900 focus:outline-none transition-colors"
                      />
                    </div>
                  ) : null}
                </div>
              )
            ) : null}
          </div>
        ))}
      </div>

      {/* Closed Label Customization */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="closed-label" className="text-xs font-medium text-slate-700">
            Closed Day Label
          </label>
          <span className="text-[11px] text-slate-400 font-mono font-tabular">
            {closedLabel.length}/24
          </span>
        </div>
        <input
          id="closed-label"
          type="text"
          value={closedLabel}
          maxLength={24}
          onChange={(e) => onChangeClosedLabel(e.target.value)}
          placeholder="Closed"
          className="w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
        />
      </div>
    </section>
  );
}
