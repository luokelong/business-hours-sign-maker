import React from 'react';
import type { HostTier, PaperConfig, ThemeId, ThemeOption } from '../types/print';
import type { BusinessHoursFormState, EmblemId, HoursRow } from '../types/businessHours';

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'ink-saver',
    name: 'Ink Saver',
    description: 'Crisp black & white minimalist storefront frame',
    isPro: false,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#111111]', 'bg-[#737373]'],
  },
  {
    id: 'warm-boutique',
    name: 'Warm Boutique',
    description: 'Soft linen paper with terracotta & espresso accents',
    isPro: true,
    swatchClasses: ['bg-[#FAF5EE]', 'bg-[#B85D43]', 'bg-[#2F241F]'],
  },
  {
    id: 'classic-navy',
    name: 'Classic Navy Serif',
    description: 'Navy double-rule border with antique gold & serif type',
    isPro: true,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#1B365D]', 'bg-[#A6864B]'],
  },
  {
    id: 'bold-storefront',
    name: 'Bold Storefront',
    description: 'High-contrast charcoal banner for street-side visibility',
    isPro: true,
    swatchClasses: ['bg-[#18181B]', 'bg-[#B45309]', 'bg-[#FFFFFF]'],
  },
];

interface ThemeVectorPalette {
  pageFill: string;
  frameStroke: string;
  frameWidth: number;
  innerFrameStroke: string | null;
  topAccentBarFill: string | null;
  headerBandFill: string | null;
  headerBandTitleFill: string;
  headerBandSubFill: string;
  headerBandEmblemStroke: string;
  headerBandDividerFill: string;
  headingFill: string;
  kickerFill: string;
  taglineFill: string;
  emblemStroke: string;
  emblemRingStroke: string;
  accentRuleStroke: string;
  dayFill: string;
  hoursFill: string;
  closedFill: string;
  rowDividerStroke: string;
  writeInLineStroke: string;
  contactFill: string;
  contactMutedFill: string;
  noticeBgFill: string | null;
  noticeTextFill: string;
  titleFont: string;
  bodyFont: string;
  metaFont: string;
}

const THEME_PALETTES: Record<ThemeId, ThemeVectorPalette> = {
  'ink-saver': {
    pageFill: '#FFFFFF',
    frameStroke: '#111111',
    frameWidth: 1.1,
    innerFrameStroke: null,
    topAccentBarFill: null,
    headerBandFill: null,
    headerBandTitleFill: '#111111',
    headerBandSubFill: '#4A4A4A',
    headerBandEmblemStroke: '#111111',
    headerBandDividerFill: '#111111',
    headingFill: '#111111',
    kickerFill: '#333333',
    taglineFill: '#555555',
    emblemStroke: '#111111',
    emblemRingStroke: '#D4D4D8',
    accentRuleStroke: '#111111',
    dayFill: '#111111',
    hoursFill: '#111111',
    closedFill: '#6B6B6B',
    rowDividerStroke: '#E4E4E7',
    writeInLineStroke: '#737373',
    contactFill: '#1A1A1A',
    contactMutedFill: '#525252',
    noticeBgFill: null,
    noticeTextFill: '#404040',
    titleFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    metaFont: '"Helvetica", Arial, sans-serif',
  },
  'warm-boutique': {
    pageFill: '#FAF6F0',
    frameStroke: '#DDD1C2',
    frameWidth: 0.75,
    innerFrameStroke: null,
    topAccentBarFill: null,
    headerBandFill: null,
    headerBandTitleFill: '#2F241F',
    headerBandSubFill: '#7A5B4B',
    headerBandEmblemStroke: '#B06249',
    headerBandDividerFill: '#B06249',
    headingFill: '#2F241F',
    kickerFill: '#B06249',
    taglineFill: '#756055',
    emblemStroke: '#B06249',
    emblemRingStroke: '#E4D6C7',
    accentRuleStroke: '#C47B61',
    dayFill: '#2F241F',
    hoursFill: '#3D2E27',
    closedFill: '#A35840',
    rowDividerStroke: '#EAE0D4',
    writeInLineStroke: '#C2B09E',
    contactFill: '#3D2E27',
    contactMutedFill: '#756055',
    noticeBgFill: '#F3ECE2',
    noticeTextFill: '#5B463B',
    titleFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    metaFont: '"Helvetica", Arial, sans-serif',
  },
  'classic-navy': {
    pageFill: '#FFFFFF',
    frameStroke: '#1B365D',
    frameWidth: 1.5,
    innerFrameStroke: '#1B365D',
    topAccentBarFill: null,
    headerBandFill: null,
    headerBandTitleFill: '#1B365D',
    headerBandSubFill: '#495D7A',
    headerBandEmblemStroke: '#A6864B',
    headerBandDividerFill: '#A6864B',
    headingFill: '#1B365D',
    kickerFill: '#A6864B',
    taglineFill: '#4A5E7A',
    emblemStroke: '#1B365D',
    emblemRingStroke: '#D5C3A1',
    accentRuleStroke: '#A6864B',
    dayFill: '#1B365D',
    hoursFill: '#1E293B',
    closedFill: '#786239',
    rowDividerStroke: '#DCE3EC',
    writeInLineStroke: '#8EA0B8',
    contactFill: '#1B365D',
    contactMutedFill: '#4A5E7A',
    noticeBgFill: '#F5F7FA',
    noticeTextFill: '#3A4D68',
    titleFont: '"Times", Georgia, serif',
    bodyFont: '"Times", Georgia, serif',
    metaFont: '"Times", Georgia, serif',
  },
  'bold-storefront': {
    pageFill: '#FFFFFF',
    frameStroke: '#18181B',
    frameWidth: 1.35,
    innerFrameStroke: null,
    topAccentBarFill: null,
    headerBandFill: '#18181B',
    headerBandTitleFill: '#FFFFFF',
    headerBandSubFill: '#D4D4D8',
    headerBandEmblemStroke: '#F59E0B',
    headerBandDividerFill: '#B45309',
    headingFill: '#18181B',
    kickerFill: '#F59E0B',
    taglineFill: '#D4D4D8',
    emblemStroke: '#F59E0B',
    emblemRingStroke: '#3F3F46',
    accentRuleStroke: '#B45309',
    dayFill: '#18181B',
    hoursFill: '#111111',
    closedFill: '#B45309',
    rowDividerStroke: '#E4E4E7',
    writeInLineStroke: '#52525B',
    contactFill: '#18181B',
    contactMutedFill: '#52525B',
    noticeBgFill: '#F4F4F5',
    noticeTextFill: '#27272A',
    titleFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    metaFont: '"Helvetica", Arial, sans-serif',
  },
};

function clampText(text: string, maxChars: number): string {
  const cleaned = text.trim();
  if (cleaned.length <= maxChars) {
    return cleaned;
  }
  return `${cleaned.slice(0, maxChars - 1).trimEnd()}…`;
}

function wrapIntoLines(text: string, maxCharsPerLine: number, maxLines = 2): string[] {
  const cleaned = text.trim().replace(/\s+/g, ' ');
  if (!cleaned) {
    return [];
  }
  const words = cleaned.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxCharsPerLine) {
      current = candidate;
    } else {
      if (current) {
        lines.push(current);
        current = word;
      } else {
        lines.push(word.slice(0, maxCharsPerLine));
        current = word.slice(maxCharsPerLine);
      }
      if (lines.length === maxLines - 1) {
        break;
      }
    }
  }

  const consumedLength = lines.join(' ').length;
  if (lines.length < maxLines) {
    if (current) {
      lines.push(clampText(current, maxCharsPerLine));
    }
  } else if (consumedLength < cleaned.length) {
    const remainder = cleaned.slice(consumedLength).trim();
    if (remainder) {
      lines[lines.length - 1] = clampText(
        `${lines[lines.length - 1]} ${remainder}`,
        maxCharsPerLine
      );
    }
  }

  return lines.slice(0, maxLines);
}

function formatTimeRange(open: string, close: string): string {
  const a = open.trim();
  const b = close.trim();
  if (a && b) {
    return `${a} – ${b}`;
  }
  return a || b || '—';
}

function renderVectorEmblem(
  emblemId: EmblemId,
  cx: number,
  cy: number,
  stroke: string,
  ringStroke: string
): React.ReactNode {
  if (emblemId === 'none') {
    return null;
  }

  const tx = cx - 12;
  const ty = cy - 12;

  return (
    <g>
      <circle
        cx={cx}
        cy={cy}
        r={18}
        fill="none"
        stroke={ringStroke}
        strokeWidth={1}
      />
      <g
        transform={`translate(${tx}, ${ty})`}
        fill="none"
        stroke={stroke}
        strokeWidth={1.65}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {emblemId === 'clock' ? (
          <>
            <circle cx={12} cy={12} r={8.5} />
            <polyline points="12 7.5 12 12 15.5 13.8" />
          </>
        ) : emblemId === 'coffee' ? (
          <>
            <path d="M5.5 9.5 H15.5 V15 C15.5 17.2 13.7 19 11.5 19 H9.5 C7.3 19 5.5 17.2 5.5 15 Z" />
            <path d="M15.5 10.5 H17.5 C18.9 10.5 20 11.6 20 13 C20 14.4 18.9 15.5 17.5 15.5 H15.5" />
            <line x1={8.5} y1={5} x2={8.5} y2={7} />
            <line x1={12.5} y1={5} x2={12.5} y2={7} />
          </>
        ) : emblemId === 'storefront' ? (
          <>
            <path d="M4.5 9.5 L6 5.5 H18 L19.5 9.5" />
            <path d="M4.5 9.5 C4.5 11.1 5.8 12 7 12 C8.3 12 9.5 11.1 9.5 9.5 C9.5 11.1 10.7 12 12 12 C13.3 12 14.5 11.1 14.5 9.5 C14.5 11.1 15.7 12 17 12 C18.2 12 19.5 11.1 19.5 9.5" />
            <path d="M6 12 V19 H18 V12" />
            <rect x={10} y={14.5} width={4} height={4.5} />
          </>
        ) : emblemId === 'scissors' ? (
          <>
            <circle cx={7.5} cy={7.5} r={2.4} />
            <circle cx={7.5} cy={16.5} r={2.4} />
            <line x1={9.4} y1={9.1} x2={18.5} y2={16.5} />
            <line x1={9.4} y1={14.9} x2={18.5} y2={7.5} />
          </>
        ) : emblemId === 'leaf' ? (
          <>
            <path d="M18.5 5.5 C11.5 5.5 6.5 9.5 6.5 16.5 C13.5 16.5 18.5 12.5 18.5 5.5 Z" />
            <line x1={6.5} y1={18.5} x2={14.5} y2={10.5} />
          </>
        ) : emblemId === 'clinic' ? (
          <>
            <rect x={4.5} y={4.5} width={15} height={15} rx={3} />
            <line x1={12} y1={8} x2={12} y2={16} />
            <line x1={8} y1={12} x2={16} y2={12} />
          </>
        ) : (
          /* studio */
          <>
            <polygon points="12 4.5 19.5 12 12 19.5 4.5 12" />
            <circle cx={12} cy={12} r={2.2} />
          </>
        )}
      </g>
    </g>
  );
}

export interface BusinessHoursCanvasProps {
  formState: BusinessHoursFormState;
  paper: PaperConfig;
  hostTier?: HostTier;
  sheetWidthClass?: string;
  onRegisterSvg: (pageIndex: number, el: SVGSVGElement | null) => void;
}

export function BusinessHoursCanvas({
  formState,
  paper,
  hostTier = 'free',
  sheetWidthClass = 'sheet-fit-letter',
  onRegisterSvg,
}: BusinessHoursCanvasProps) {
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
    themeId,
  } = formState;

  const palette = THEME_PALETTES[themeId];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const showFreeWatermark = hostTier !== 'pro' && !activeTheme.isPro;

  const { widthPt, heightPt, marginPt } = paper;
  const innerX = marginPt;
  const innerY = marginPt;
  const innerW = widthPt - marginPt * 2;
  const innerH = heightPt - marginPt * 2;
  const contentPad = 42;
  const contentX = innerX + contentPad;
  const contentW = innerW - contentPad * 2;
  const centerX = widthPt / 2;

  const cleanBusinessName = clampText(businessName, 52);
  const cleanSignHeading = clampText(signHeading, 36);
  const cleanTagline = clampText(tagline, 64);
  const cleanClosedLabel = clampText(closedLabel || 'Closed', 24);
  const hasEmblem = emblemId !== 'none';
  const hasBusinessName = cleanBusinessName.length > 0;
  const hasSignHeading = cleanSignHeading.length > 0;
  const hasTagline = cleanTagline.length > 0;

  // Dynamic font size for business name so long titles never clip
  const businessNameFontSize =
    cleanBusinessName.length > 36
      ? 18
      : cleanBusinessName.length > 26
        ? 21.5
        : themeId === 'classic-navy'
          ? 27
          : 25.5;

  const activeRows: HoursRow[] =
    scheduleMode === 'daily' ? dailyHours : groupedHours;

  // --- Header Geometry Calculation ---
  const isDarkHeader = palette.headerBandFill !== null;
  let headerCursorY = isDarkHeader ? innerY + 26 : innerY + 30;
  const emblemCenterY = hasEmblem ? headerCursorY + 18 : 0;
  if (hasEmblem) {
    headerCursorY += 48;
  }

  let businessNameY = 0;
  if (hasBusinessName) {
    businessNameY = headerCursorY + 22;
    headerCursorY += 32;
  }

  let signHeadingY = 0;
  if (hasSignHeading) {
    signHeadingY = headerCursorY + (hasBusinessName ? 15 : 23);
    headerCursorY += hasBusinessName ? 24 : 34;
  } else if (!hasBusinessName) {
    // Fallback heading if both business name and heading are cleared
    signHeadingY = headerCursorY + 23;
    headerCursorY += 34;
  }

  let taglineY = 0;
  if (hasTagline) {
    taglineY = headerCursorY + 13;
    headerCursorY += 22;
  }

  const headerBandHeight = isDarkHeader ? headerCursorY + 18 - innerY : 0;
  const headerAccentRuleY = isDarkHeader
    ? innerY + headerBandHeight
    : headerCursorY + 10;
  const scheduleRegionTop = isDarkHeader
    ? headerAccentRuleY + 22
    : headerAccentRuleY + 26;

  // --- Footer Geometry Calculation (bottom-up inside safe frame) ---
  let footerCursorY = innerY + innerH - 14;
  const watermarkY = showFreeWatermark ? footerCursorY : 0;
  if (showFreeWatermark) {
    footerCursorY -= 18;
  } else {
    footerCursorY -= 6;
  }

  const noticeLines = showNotice ? wrapIntoLines(noticeText, 60, 2) : [];
  let noticeTopY = 0;
  let noticeBoxH = 0;
  if (noticeLines.length > 0) {
    noticeBoxH = noticeLines.length * 14.5 + 20;
    noticeTopY = footerCursorY - noticeBoxH;
    footerCursorY = noticeTopY - 12;
  }

  const contactLine1Parts = [clampText(phone, 32), clampText(website, 48)].filter(Boolean);
  const contactLine1 = contactLine1Parts.join('   ·   ');
  const contactLine2 = clampText(address, 72);
  const hasContactBlock =
    showContact && (contactLine1.length > 0 || contactLine2.length > 0);
  const contactLineCount =
    (contactLine1.length > 0 ? 1 : 0) + (contactLine2.length > 0 ? 1 : 0);

  let contactDividerY = 0;
  let contactLine1Y = 0;
  let contactLine2Y = 0;
  if (hasContactBlock) {
    const contactBlockH = contactLineCount * 17 + 16;
    const contactTopY = footerCursorY - contactBlockH;
    contactDividerY = contactTopY;
    let cy = contactTopY + 18;
    if (contactLine1.length > 0) {
      contactLine1Y = cy;
      cy += 17;
    }
    if (contactLine2.length > 0) {
      contactLine2Y = cy;
    }
    footerCursorY = contactTopY - 14;
  }

  const scheduleRegionBottom = footerCursorY;
  const availableScheduleH = Math.max(180, scheduleRegionBottom - scheduleRegionTop);

  // --- Adaptive Row Layout ---
  const rowWeights = activeRows.map((row) =>
    !row.isClosed && row.hasBreak ? 1.38 : 1.0
  );
  const totalWeight = rowWeights.reduce((sum, w) => sum + w, 0) || 1;
  const maxUnitH = activeRows.length <= 4 ? 64 : 54;
  const unitH = Math.min(maxUnitH, availableScheduleH / totalWeight);
  const totalScheduleH = unitH * totalWeight;
  const scheduleStartY =
    scheduleRegionTop + Math.max(0, (availableScheduleH - totalScheduleH) / 2);

  // Scale schedule typography slightly larger when fewer grouped rows are shown
  const isCompactGrouped = activeRows.length <= 4;
  const dayFontSize = isCompactGrouped ? 15.5 : 14;
  const hoursFontSize = isCompactGrouped ? 15.5 : 14;
  const splitHoursFontSize = isCompactGrouped ? 13.5 : 12.5;

  const aspectClass =
    paper.id === 'a4' ? 'aspect-[595.28/841.89]' : 'aspect-[612/792]';
  const ariaTitle = cleanBusinessName || cleanSignHeading || 'Business Hours Sign';

  let runningRowY = scheduleStartY;
  const positionedRows = activeRows.map((row, index) => {
    const h = unitH * rowWeights[index];
    const topY = runningRowY;
    runningRowY += h;
    return { row, topY, height: h };
  });

  const writeInLineWidth = Math.min(205, contentW * 0.48);
  const writeInLineStartX = contentX + contentW - writeInLineWidth;
  const writeInLineEndX = contentX + contentW;

  return (
    <div
      className={`print-sheet-frame mx-auto shrink-0 overflow-hidden ${aspectClass} ${sheetWidthClass} bg-white shadow-[0_12px_32px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/8`}
    >
      <svg
        ref={(el) => onRegisterSvg(0, el)}
        xmlns="http://www.w3.org/2000/svg"
        width={widthPt}
        height={heightPt}
        viewBox={`0 0 ${widthPt} ${heightPt}`}
        preserveAspectRatio="xMidYMid meet"
        className="w-full h-auto block"
        role="img"
        aria-label={`${ariaTitle} printable vector sign`}
      >
        {/* Full-bleed flat page backdrop */}
        <rect x={0} y={0} width={widthPt} height={heightPt} fill={palette.pageFill} />

        {/* Warm Boutique subtle top accent strip inside safe margin */}
        {palette.topAccentBarFill ? (
          <rect
            x={innerX}
            y={innerY}
            width={innerW}
            height={5}
            fill={palette.topAccentBarFill}
          />
        ) : null}

        {/* Bold Storefront high-contrast architectural header band */}
        {palette.headerBandFill ? (
          <g>
            <rect
              x={innerX}
              y={innerY}
              width={innerW}
              height={headerBandHeight}
              fill={palette.headerBandFill}
            />
            <rect
              x={innerX}
              y={innerY + headerBandHeight}
              width={innerW}
              height={3.2}
              fill={palette.headerBandDividerFill}
            />
          </g>
        ) : null}

        {/* Safe margin outer border (36pt inset on all sides) */}
        <rect
          x={innerX}
          y={innerY}
          width={innerW}
          height={innerH}
          fill="none"
          stroke={palette.frameStroke}
          strokeWidth={palette.frameWidth}
        />

        {/* Classic Navy Serif double-rule inset border */}
        {palette.innerFrameStroke ? (
          <rect
            x={innerX + 4.5}
            y={innerY + 4.5}
            width={innerW - 9}
            height={innerH - 9}
            fill="none"
            stroke={palette.innerFrameStroke}
            strokeWidth={0.6}
          />
        ) : null}

        {/* Sign Header: Emblem + Business Name + Sign Heading + Tagline */}
        <g>
          {hasEmblem
            ? renderVectorEmblem(
                emblemId,
                centerX,
                emblemCenterY,
                isDarkHeader ? palette.headerBandEmblemStroke : palette.emblemStroke,
                palette.emblemRingStroke
              )
            : null}

          {hasBusinessName ? (
            <text
              x={centerX}
              y={businessNameY}
              fill={isDarkHeader ? palette.headerBandTitleFill : palette.headingFill}
              fontFamily={palette.titleFont}
              fontSize={businessNameFontSize}
              fontWeight={700}
              letterSpacing={themeId === 'classic-navy' ? 0.6 : 0.2}
              textAnchor="middle"
              dominantBaseline="alphabetic"
            >
              {cleanBusinessName}
            </text>
          ) : null}

          {hasSignHeading || !hasBusinessName ? (
            <text
              x={centerX}
              y={signHeadingY}
              fill={
                hasBusinessName
                  ? palette.kickerFill
                  : isDarkHeader
                    ? palette.headerBandTitleFill
                    : palette.headingFill
              }
              fontFamily={palette.bodyFont}
              fontSize={hasBusinessName ? 12 : 24}
              fontWeight={700}
              letterSpacing={hasBusinessName ? 2.8 : 1.4}
              textAnchor="middle"
              dominantBaseline="alphabetic"
            >
              {hasSignHeading ? cleanSignHeading : 'BUSINESS HOURS'}
            </text>
          ) : null}

          {hasTagline ? (
            <text
              x={centerX}
              y={taglineY}
              fill={isDarkHeader ? palette.headerBandSubFill : palette.taglineFill}
              fontFamily={palette.bodyFont}
              fontSize={10.5}
              fontWeight={400}
              textAnchor="middle"
              dominantBaseline="alphabetic"
            >
              {cleanTagline}
            </text>
          ) : null}

          {/* Minimalist centered horizontal rule for light-header themes */}
          {!isDarkHeader ? (
            <line
              x1={centerX - 32}
              y1={headerAccentRuleY}
              x2={centerX + 32}
              y2={headerAccentRuleY}
              stroke={palette.accentRuleStroke}
              strokeWidth={themeId === 'classic-navy' ? 1.25 : 1.5}
            />
          ) : null}
        </g>

        {/* Hours Schedule Table */}
        <g>
          {positionedRows.map(({ row, topY, height }, index) => {
            const isLastRow = index === positionedRows.length - 1;
            const showSplit = !row.isClosed && row.hasBreak;
            const midY = topY + height / 2;
            const labelText = clampText(row.label || `Group ${index + 1}`, 28);
            const dividerY = topY + height;

            return (
              <g key={`${row.id}-${index}`}>
                {/* Day / Group Label (Left-Aligned) */}
                <text
                  x={contentX}
                  y={showSplit ? midY - 2 : midY + 4.5}
                  fill={palette.dayFill}
                  fontFamily={palette.titleFont}
                  fontSize={dayFontSize}
                  fontWeight={700}
                  textAnchor="start"
                  dominantBaseline="alphabetic"
                >
                  {labelText}
                </text>

                {/* Right-Aligned Hours, Closed Label, or Write-In Baseline(s) */}
                {row.isClosed ? (
                  <text
                    x={contentX + contentW}
                    y={midY + 4.5}
                    fill={palette.closedFill}
                    fontFamily={palette.bodyFont}
                    fontSize={hoursFontSize - 0.5}
                    fontWeight={themeId === 'bold-storefront' ? 700 : 400}
                    letterSpacing={0.5}
                    textAnchor="end"
                    dominantBaseline="alphabetic"
                  >
                    {cleanClosedLabel}
                  </text>
                ) : writeInBlankMode ? (
                  showSplit ? (
                    <g>
                      <line
                        x1={writeInLineStartX}
                        y1={midY - 6}
                        x2={writeInLineEndX}
                        y2={midY - 6}
                        stroke={palette.writeInLineStroke}
                        strokeWidth={0.95}
                      />
                      <line
                        x1={writeInLineStartX}
                        y1={midY + 13}
                        x2={writeInLineEndX}
                        y2={midY + 13}
                        stroke={palette.writeInLineStroke}
                        strokeWidth={0.95}
                      />
                    </g>
                  ) : (
                    <line
                      x1={writeInLineStartX}
                      y1={midY + 5}
                      x2={writeInLineEndX}
                      y2={midY + 5}
                      stroke={palette.writeInLineStroke}
                      strokeWidth={1}
                    />
                  )
                ) : showSplit ? (
                  <g>
                    <text
                      x={contentX + contentW}
                      y={midY - 4}
                      fill={palette.hoursFill}
                      fontFamily={palette.bodyFont}
                      fontSize={splitHoursFontSize}
                      fontWeight={400}
                      textAnchor="end"
                      dominantBaseline="alphabetic"
                    >
                      {formatTimeRange(row.openTime, row.closeTime)}
                    </text>
                    <text
                      x={contentX + contentW}
                      y={midY + 14}
                      fill={palette.hoursFill}
                      fontFamily={palette.bodyFont}
                      fontSize={splitHoursFontSize}
                      fontWeight={400}
                      textAnchor="end"
                      dominantBaseline="alphabetic"
                    >
                      {formatTimeRange(row.secondOpen, row.secondClose)}
                    </text>
                  </g>
                ) : (
                  <text
                    x={contentX + contentW}
                    y={midY + 4.5}
                    fill={palette.hoursFill}
                    fontFamily={palette.bodyFont}
                    fontSize={hoursFontSize}
                    fontWeight={400}
                    textAnchor="end"
                    dominantBaseline="alphabetic"
                  >
                    {formatTimeRange(row.openTime, row.closeTime)}
                  </text>
                )}

                {/* Subtle hairline row separator between schedule entries */}
                {!isLastRow ? (
                  <line
                    x1={contentX}
                    y1={dividerY}
                    x2={contentX + contentW}
                    y2={dividerY}
                    stroke={palette.rowDividerStroke}
                    strokeWidth={0.75}
                  />
                ) : null}
              </g>
            );
          })}
        </g>

        {/* Optional Contact Details Block */}
        {hasContactBlock ? (
          <g>
            <line
              x1={contentX}
              y1={contactDividerY}
              x2={contentX + contentW}
              y2={contactDividerY}
              stroke={palette.rowDividerStroke}
              strokeWidth={0.85}
            />
            {contactLine1.length > 0 ? (
              <text
                x={centerX}
                y={contactLine1Y}
                fill={palette.contactFill}
                fontFamily={palette.bodyFont}
                fontSize={11}
                fontWeight={700}
                textAnchor="middle"
                dominantBaseline="alphabetic"
              >
                {contactLine1}
              </text>
            ) : null}
            {contactLine2.length > 0 ? (
              <text
                x={centerX}
                y={contactLine2Y}
                fill={palette.contactMutedFill}
                fontFamily={palette.bodyFont}
                fontSize={10}
                fontWeight={400}
                textAnchor="middle"
                dominantBaseline="alphabetic"
              >
                {contactLine2}
              </text>
            ) : null}
          </g>
        ) : null}

        {/* Optional Bottom Notice Bar */}
        {noticeLines.length > 0 ? (
          <g>
            {palette.noticeBgFill ? (
              <rect
                x={contentX}
                y={noticeTopY}
                width={contentW}
                height={noticeBoxH}
                rx={3}
                fill={palette.noticeBgFill}
              />
            ) : (
              <line
                x1={contentX}
                y1={noticeTopY}
                x2={contentX + contentW}
                y2={noticeTopY}
                stroke={palette.rowDividerStroke}
                strokeWidth={0.85}
              />
            )}
            {noticeLines.map((line, lineIdx) => (
              <text
                key={lineIdx}
                x={centerX}
                y={noticeTopY + 19 + lineIdx * 14.5}
                fill={palette.noticeTextFill}
                fontFamily={palette.bodyFont}
                fontSize={9.5}
                fontWeight={400}
                textAnchor="middle"
                dominantBaseline="alphabetic"
              >
                {line}
              </text>
            ))}
          </g>
        ) : null}

        {/* Conditional Centered Free Watermark (Ink Saver + Free tier ONLY) */}
        {showFreeWatermark ? (
          <text
            x={centerX}
            y={watermarkY}
            fill="#999999"
            fontFamily={palette.metaFont}
            fontSize={8}
            fontWeight={400}
            letterSpacing={0.4}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            PrintReadyTool.com
          </text>
        ) : null}
      </svg>
    </div>
  );
}
