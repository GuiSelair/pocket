import { afterEach, describe, expect, it, vi } from 'vitest';

import { getMessages } from '@/i18n';
import { catalogTools } from '@/tools/registry';

import {
  describePage,
  getMeasurementId,
  googleAnalyticsInitSnippet,
  googleAnalyticsScriptSrc,
  trackOutboundClick,
  trackPageView,
  trackToolDownload,
  trackToolError,
  trackToolRun,
} from './analytics';

const MEASUREMENT_ID = 'G-TESTMEASURE';
const HOST = 'pocket.example.com';
const MEGABYTE = 1024 * 1024;
const originalLocation = window.location;

function installGtag() {
  const gtag = vi.fn();
  window.gtag = gtag;
  return gtag;
}

function visit(hostname: string, pathname = '/') {
  Object.defineProperty(window, 'location', {
    configurable: true,
    value: { hostname, pathname, origin: `https://${hostname}` },
  });
}

function setUpTracking(pathname: string) {
  vi.stubEnv('NEXT_PUBLIC_GA_MEASUREMENT_ID', MEASUREMENT_ID);
  visit(HOST, pathname);
  return installGtag();
}

afterEach(() => {
  vi.unstubAllEnvs();
  delete window.gtag;
  Object.defineProperty(window, 'location', {
    configurable: true,
    value: originalLocation,
  });
});

describe('measurement id', () => {
  it('accepts a GA4 measurement id', () => {
    vi.stubEnv('NEXT_PUBLIC_GA_MEASUREMENT_ID', ` ${MEASUREMENT_ID} `);
    expect(getMeasurementId()).toBe(MEASUREMENT_ID);
  });

  it.each(['', 'UA-123456', "G-TEST';alert(1)"])('rejects "%s"', (value) => {
    vi.stubEnv('NEXT_PUBLIC_GA_MEASUREMENT_ID', value);
    expect(getMeasurementId()).toBeNull();
  });
});

describe('gtag bootstrap', () => {
  it('configures manual page views and a host-only cookie', () => {
    const snippet = googleAnalyticsInitSnippet(MEASUREMENT_ID);

    expect(snippet).toContain(`gtag('config', '${MEASUREMENT_ID}', `);
    expect(snippet).toContain('"send_page_view":false');
    expect(snippet).toContain('"cookie_domain":"none"');
    expect(snippet).toContain('"allow_google_signals":false');
    expect(snippet).toContain('"allow_ad_personalization_signals":false');
    expect(snippet).not.toContain('consent');
  });

  it('builds the script url from the measurement id', () => {
    expect(googleAnalyticsScriptSrc(MEASUREMENT_ID)).toBe(
      `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`,
    );
  });
});

describe('page details', () => {
  it('names each tool page from the catalog', () => {
    const texts = getMessages().home.catalog.tools;

    for (const tool of catalogTools) {
      expect(describePage(tool.href)).toEqual({
        pagePath: tool.href,
        pageTitle: `${texts[tool.id].title} · Pocket`,
        contentGroup: tool.category,
        toolId: tool.id,
        toolGroup: tool.category,
      });
    }
  });

  it('drops query strings, hashes and trailing slashes', () => {
    expect(describePage('/edit-image/?name=secret#raw').pagePath).toBe(
      '/edit-image',
    );
  });

  it('describes the home page and unknown routes without a tool', () => {
    expect(describePage('/')).toEqual({
      pagePath: '/',
      pageTitle: 'Pocket',
      contentGroup: 'Home',
    });
    expect(describePage('/missing')).toMatchObject({ contentGroup: 'Other' });
    expect(describePage('/missing').toolId).toBeUndefined();
  });
});

describe('events', () => {
  it('sends a page view with the tool id and without the query', () => {
    const gtag = setUpTracking('/compress-image');

    trackPageView('/compress-image?token=secret#raw');

    expect(gtag).toHaveBeenCalledWith('event', 'page_view', {
      page_path: '/compress-image',
      page_location: `https://${HOST}/compress-image`,
      page_title: 'Comprimir imagem · Pocket',
      content_group: 'image',
      tool_id: 'compress-image',
      tool_group: 'image',
    });
  });

  it('turns a tool run into categories', () => {
    const gtag = setUpTracking('/convert-image');

    trackToolRun({
      action: 'upload',
      inputType: 'image/png',
      inputBytes: 2 * MEGABYTE,
    });

    expect(gtag).toHaveBeenCalledWith(
      'event',
      'tool_run',
      expect.objectContaining({
        tool_id: 'convert-image',
        action: 'upload',
        input_format: 'png',
        size_bucket: '1_5mb',
      }),
    );
  });

  it('turns a download into categories', () => {
    const gtag = setUpTracking('/edit-image');

    trackToolDownload({
      inputType: 'image/jpeg',
      inputBytes: 12 * MEGABYTE,
      outputType: 'image/webp',
      outputBytes: 100,
      quality: 70,
      editOps: ['crop', 'rotate'],
    });

    expect(gtag).toHaveBeenCalledWith(
      'event',
      'tool_download',
      expect.objectContaining({
        tool_id: 'edit-image',
        input_format: 'jpeg',
        output_format: 'webp',
        size_bucket: '10_25mb',
        size_change: 'smaller',
        quality_bucket: '60_79',
        edit_ops: 'crop+rotate',
      }),
    );
  });

  it('marks an untouched edit and omits a missing quality', () => {
    const gtag = setUpTracking('/edit-image');

    trackToolDownload({
      inputType: 'image/png',
      inputBytes: 10,
      outputType: 'image/png',
      outputBytes: 10,
      editOps: [],
    });

    const params = gtag.mock.calls[0][2];
    expect(params).toMatchObject({ edit_ops: 'none', size_change: 'same' });
    expect(params).not.toHaveProperty('quality_bucket');
  });

  it('sends error reasons and outbound links', () => {
    const gtag = setUpTracking('/compress-image');

    trackToolError('too-large');
    trackOutboundClick('github');

    expect(gtag).toHaveBeenNthCalledWith(
      1,
      'event',
      'tool_error',
      expect.objectContaining({ reason: 'too_large' }),
    );
    expect(gtag).toHaveBeenNthCalledWith(
      2,
      'event',
      'outbound_click',
      expect.objectContaining({ link_id: 'github' }),
    );
  });

  it('stays silent on localhost or without a measurement id', () => {
    const gtag = setUpTracking('/compress-image');

    visit('localhost', '/compress-image');
    trackPageView('/compress-image');

    visit(HOST, '/compress-image');
    vi.stubEnv('NEXT_PUBLIC_GA_MEASUREMENT_ID', '');
    trackPageView('/compress-image');

    expect(gtag).not.toHaveBeenCalled();
  });
});
