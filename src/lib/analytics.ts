import { siteConfig } from '@/config/site';
import { getMessages } from '@/i18n';
import { catalogTools } from '@/tools/registry';

const MEASUREMENT_ID_PATTERN = /^G-[A-Z0-9]+$/;
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]']);
const MEGABYTE = 1024 * 1024;

const FORMAT_BY_TYPE: Record<string, string> = {
  'image/jpeg': 'jpeg',
  'image/png': 'png',
  'image/webp': 'webp',
  'application/pdf': 'pdf',
};

type EventParams = Record<string, string | undefined>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export interface PageDetails {
  pagePath: string;
  pageTitle: string;
  contentGroup: string;
  toolId?: string;
  toolGroup?: string;
}

export interface ToolRunDetails {
  action: 'upload' | 'continue_current' | 'use_original';
  inputType: string;
  inputBytes: number;
}

export interface ToolDownloadDetails {
  inputType: string;
  inputBytes: number;
  outputType: string;
  outputBytes: number;
  quality?: number;
  editOps?: readonly string[];
}

export type ToolErrorReason = 'unsupported' | 'too-large' | 'processing';

export function getMeasurementId(): string | null {
  const value = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() ?? '';
  if (!MEASUREMENT_ID_PATTERN.test(value)) return null;
  return value;
}

export function googleAnalyticsScriptSrc(measurementId: string): string {
  const id = encodeURIComponent(measurementId);
  return `https://www.googletagmanager.com/gtag/js?id=${id}`;
}

export function googleAnalyticsInitSnippet(measurementId: string): string {
  const config = JSON.stringify({
    send_page_view: false,
    cookie_domain: 'none',
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });

  return [
    'window.dataLayer = window.dataLayer || [];',
    'function gtag(){window.dataLayer.push(arguments);}',
    'window.gtag = gtag;',
    "gtag('js', new Date());",
    `gtag('config', '${measurementId}', ${config});`,
  ].join('\n');
}

export function normalizePath(pathname: string): string {
  const path = pathname.split(/[?#]/, 1)[0] ?? '';
  if (path.length > 1 && path.endsWith('/')) return path.slice(0, -1);
  return path || '/';
}

export function describePage(pathname: string): PageDetails {
  const pagePath = normalizePath(pathname);
  const tool = catalogTools.find((candidate) => candidate.href === pagePath);

  if (tool) {
    const { title } = getMessages().home.catalog.tools[tool.id];
    return {
      pagePath,
      pageTitle: `${title}${siteConfig.titleSuffix}`,
      contentGroup: tool.category,
      toolId: tool.id,
      toolGroup: tool.category,
    };
  }

  return {
    pagePath,
    pageTitle: siteConfig.title,
    contentGroup: pagePath === '/' ? 'Home' : 'Other',
  };
}

function sizeBucket(bytes: number) {
  if (bytes < MEGABYTE) return 'lt_1mb';
  if (bytes < 5 * MEGABYTE) return '1_5mb';
  if (bytes < 10 * MEGABYTE) return '5_10mb';
  if (bytes <= 25 * MEGABYTE) return '10_25mb';
  return 'gt_25mb';
}

function sizeChange(inputBytes: number, outputBytes: number) {
  if (outputBytes < inputBytes) return 'smaller';
  if (outputBytes > inputBytes) return 'larger';
  return 'same';
}

function qualityBucket(quality: number) {
  if (quality < 60) return 'lt_60';
  if (quality < 80) return '60_79';
  return '80_100';
}

function compact(params: EventParams): Record<string, string> {
  const defined: Record<string, string> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value) defined[key] = value;
  }
  return defined;
}

function canTrack(): boolean {
  if (getMeasurementId() === null) return false;
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') {
    return false;
  }
  return !LOCAL_HOSTS.has(window.location.hostname);
}

// Categories only. Never add file names, image data, exact sizes or errors.
function send(name: string, params: EventParams, pathname?: string) {
  if (!canTrack()) return;

  const page = describePage(pathname ?? window.location.pathname);
  window.gtag?.(
    'event',
    name,
    compact({
      page_path: page.pagePath,
      page_location: `${window.location.origin}${page.pagePath}`,
      page_title: page.pageTitle,
      content_group: page.contentGroup,
      tool_id: page.toolId,
      tool_group: page.toolGroup,
      ...params,
    }),
  );
}

export function trackPageView(pathname: string) {
  send('page_view', {}, pathname);
}

export function trackToolRun({
  action,
  inputType,
  inputBytes,
}: ToolRunDetails) {
  send('tool_run', {
    action,
    input_format: FORMAT_BY_TYPE[inputType],
    size_bucket: sizeBucket(inputBytes),
  });
}

export function trackToolDownload({
  inputType,
  inputBytes,
  outputType,
  outputBytes,
  quality,
  editOps,
}: ToolDownloadDetails) {
  send('tool_download', {
    input_format: FORMAT_BY_TYPE[inputType],
    output_format: FORMAT_BY_TYPE[outputType],
    size_bucket: sizeBucket(inputBytes),
    size_change: sizeChange(inputBytes, outputBytes),
    quality_bucket: quality === undefined ? undefined : qualityBucket(quality),
    edit_ops: editOps && (editOps.join('+') || 'none'),
  });
}

export function trackToolError(reason: ToolErrorReason) {
  send('tool_error', {
    reason: reason === 'too-large' ? 'too_large' : reason,
  });
}

export function trackOutboundClick(linkId: string) {
  send('outbound_click', { link_id: linkId });
}
