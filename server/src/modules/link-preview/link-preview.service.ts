import { gotScraping } from 'got-scraping';
import { logger } from '../../config/logger.js';
import { uploadImage } from '../media/cloudinary.service.js';

export interface LinkPreview {
  title?: string;
  description?: string;
  imageUrl?: string;
  siteName?: string;
}

const CHROME_USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const SCRAPER_HEADER_OPTIONS = {
  browsers: [{ name: 'chrome' as const, minVersion: 131, maxVersion: 131 }],
  devices: ['desktop' as const],
  operatingSystems: ['windows' as const],
  locales: ['en-US'],
};

function compactHeaders(headers: Record<string, string | undefined>): Record<string, string> {
  return Object.fromEntries(
    Object.entries(headers).filter((entry): entry is [string, string] => Boolean(entry[1]))
  );
}

function isResearchGateUrl(url: string): boolean {
  try {
    const { hostname } = new URL(url);
    return hostname.includes('researchgate.net') || hostname.includes('rgstatic.net');
  } catch {
    return url.includes('researchgate.net') || url.includes('rgstatic.net');
  }
}

function imageReferer(url: string): string {
  try {
    const { hostname, origin } = new URL(url);
    if (hostname.includes('rgstatic.net') || hostname.includes('researchgate.net')) {
      return 'https://www.researchgate.net/';
    }
    return origin + '/';
  } catch {
    return 'https://www.researchgate.net/';
  }
}

function buildDocumentHeaders(targetUrl: string): Record<string, string> {
  const researchGate = isResearchGateUrl(targetUrl);

  return compactHeaders({
    Accept:
      'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
    'Accept-Language': 'en-US,en;q=0.9',
    'Accept-Encoding': 'gzip, deflate, br, zstd',
    'Cache-Control': 'max-age=0',
    Connection: 'keep-alive',
    DNT: '1',
    Priority: 'u=0, i',
    'Sec-Ch-Ua': '"Google Chrome";v="131", "Chromium";v="131", "Not_A Brand";v="24"',
    'Sec-Ch-Ua-Mobile': '?0',
    'Sec-Ch-Ua-Platform': '"Windows"',
    'Sec-Fetch-Dest': 'document',
    'Sec-Fetch-Mode': 'navigate',
    'Sec-Fetch-Site': researchGate ? 'same-origin' : 'none',
    'Sec-Fetch-User': '?1',
    'Upgrade-Insecure-Requests': '1',
    'User-Agent': CHROME_USER_AGENT,
    Referer: researchGate ? 'https://www.researchgate.net/' : undefined,
  });
}

function buildImageHeaders(imageUrl: string): Record<string, string> {
  const referer = imageReferer(imageUrl);

  return compactHeaders({
    Accept: 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
    'Accept-Language': 'en-US,en;q=0.9',
    'Accept-Encoding': 'gzip, deflate, br, zstd',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
    DNT: '1',
    Priority: 'u=2, i',
    'Sec-Ch-Ua': '"Google Chrome";v="131", "Chromium";v="131", "Not_A Brand";v="24"',
    'Sec-Ch-Ua-Mobile': '?0',
    'Sec-Ch-Ua-Platform': '"Windows"',
    'Sec-Fetch-Dest': 'image',
    'Sec-Fetch-Mode': 'no-cors',
    'Sec-Fetch-Site': 'cross-site',
    'User-Agent': CHROME_USER_AGENT,
    Referer: referer,
  });
}

const BROWSER_HEADERS: Record<string, string> = buildDocumentHeaders('https://example.com/');

const FAIL_COOLDOWN_MS = 15 * 60 * 1000;
const RESEARCH_GATE_GAP_MS = 2000;

const inFlightPreviews = new Map<string, Promise<LinkPreview>>();
const inFlightResolves = new Map<
  string,
  Promise<{
    previewImageUrl: string | null;
    previewDescription: string | null;
    publicationSource: string | null;
  }>
>();
const previewFailedAt = new Map<string, number>();

let researchGateQueue: Promise<unknown> = Promise.resolve();

function isInPreviewCooldown(url: string): boolean {
  const failedAt = previewFailedAt.get(url);
  return Boolean(failedAt && Date.now() - failedAt < FAIL_COOLDOWN_MS);
}

function markPreviewFailure(url: string): void {
  previewFailedAt.set(url, Date.now());
}

function clearPreviewFailure(url: string): void {
  previewFailedAt.delete(url);
}

function enqueueResearchGate<T>(task: () => Promise<T>): Promise<T> {
  const result = researchGateQueue.then(task, task);
  researchGateQueue = result
    .then(() => new Promise((resolve) => setTimeout(resolve, RESEARCH_GATE_GAP_MS)))
    .catch(() => new Promise((resolve) => setTimeout(resolve, RESEARCH_GATE_GAP_MS)));
  return result;
}

async function sleep(ms: number): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

function decodeHtmlEntities(value: string): string {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function extractMetaContent(html: string, key: string): string | undefined {
  const patterns = [
    new RegExp(
      `<meta[^>]+(?:property|name)=["']${key}["'][^>]+content=["']([^"']+)["']`,
      'i'
    ),
    new RegExp(
      `<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${key}["']`,
      'i'
    ),
  ];

  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match?.[1]) {
      return decodeHtmlEntities(match[1].trim());
    }
  }

  return undefined;
}

function resolveUrl(base: string, value?: string): string | undefined {
  if (!value) return undefined;
  try {
    return new URL(value, base).toString();
  } catch {
    return undefined;
  }
}

export function normalizePreviewUrl(url: string): string {
  try {
    const parsed = new URL(url.trim());
    parsed.hash = '';

    if (parsed.hostname.includes('researchgate.net')) {
      parsed.search = '';
    }

    return parsed.toString();
  } catch {
    return url.trim();
  }
}

function parseHtmlPreview(html: string, finalUrl: string): LinkPreview {
  const ogImage = extractMetaContent(html, 'og:image') || extractMetaContent(html, 'twitter:image');
  const ogTitle = extractMetaContent(html, 'og:title') || extractMetaContent(html, 'twitter:title');
  const ogDescription =
    extractMetaContent(html, 'og:description') ||
    extractMetaContent(html, 'twitter:description') ||
    extractMetaContent(html, 'description');
  const siteName = extractMetaContent(html, 'og:site_name');

  return {
    title: ogTitle,
    description: ogDescription,
    imageUrl: resolveUrl(finalUrl, ogImage),
    siteName,
  };
}

async function fetchHtmlWithNode(url: string): Promise<{ html: string; finalUrl: string } | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch(url, {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
      headers: buildDocumentHeaders(url),
    });

    if (!response.ok) {
      if (isResearchGateUrl(url)) {
        const html = await response.text().catch(() => '');
        if (html) {
          logResearchGateHtmlDiagnostics(
            buildResearchGateHtmlDiagnostics(html, url, {
              finalUrl: response.url || url,
              statusCode: response.status,
            }),
            `node fetch HTTP ${response.status}`
          );
        } else {
          logger.warn(`ResearchGate node fetch failed [HTTP ${response.status}]`, {
            requestUrl: url,
            finalUrl: response.url || url,
            statusCode: response.status,
          });
        }
      }
      return null;
    }

    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('text/html') && !contentType.includes('application/xhtml')) {
      return null;
    }

    const html = await response.text();
    if (isResearchGateUrl(url) && !hasPreviewMetadata(html)) {
      logResearchGateHtmlDiagnostics(
        buildResearchGateHtmlDiagnostics(html, url, {
          finalUrl: response.url || url,
          statusCode: response.status,
        }),
        'node fetch missing og:image'
      );
    }
    return { html, finalUrl: response.url || url };
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

function hasPreviewMetadata(html: string): boolean {
  return /property=["']og:image["']|name=["']twitter:image["']/i.test(html);
}

type ResearchGatePageKind =
  | 'publication'
  | 'sign-in'
  | 'bot-check'
  | 'access-denied'
  | 'empty'
  | 'unknown';

interface ResearchGateHtmlDiagnostics {
  requestUrl: string;
  finalUrl?: string;
  statusCode?: number;
  htmlLength: number;
  pageTitle?: string;
  pageKind: ResearchGatePageKind;
  hasOgImage: boolean;
  hasOgTitle: boolean;
  hasOgDescription: boolean;
  snippet: string;
}

function extractHtmlTitle(html: string): string | undefined {
  const match = html.match(/<title[^>]*>([^<]+)<\/title>/i);
  return match?.[1]?.replace(/\s+/g, ' ').trim().slice(0, 200);
}

function classifyResearchGateHtml(html: string): ResearchGatePageKind {
  const lower = html.toLowerCase();

  if (!html.trim()) return 'empty';

  if (
    /cloudflare|cf-browser-verification|cf-challenge|challenges\.cloudflare\.com|just a moment|attention required|cf-mitigated|enable javascript and cookies/i.test(
      lower
    )
  ) {
    return 'bot-check';
  }

  if (/temporarily unavailable|access denied|403 forbidden|request blocked|you have been blocked/i.test(lower)) {
    return 'access-denied';
  }

  if (hasPreviewMetadata(html)) {
    return 'publication';
  }

  if (
    /sign\s*in|log\s*in|login\.researchgate|please log in|create an account/i.test(html) &&
    !hasPreviewMetadata(html)
  ) {
    return 'sign-in';
  }

  return 'unknown';
}

function buildResearchGateHtmlDiagnostics(
  html: string,
  requestUrl: string,
  options: { finalUrl?: string; statusCode?: number } = {}
): ResearchGateHtmlDiagnostics {
  const normalized = html.replace(/\s+/g, ' ').trim();
  const pageKind = classifyResearchGateHtml(html);

  return {
    requestUrl,
    finalUrl: options.finalUrl,
    statusCode: options.statusCode,
    htmlLength: html.length,
    pageTitle: extractHtmlTitle(html),
    pageKind,
    hasOgImage: Boolean(extractMetaContent(html, 'og:image') || extractMetaContent(html, 'twitter:image')),
    hasOgTitle: Boolean(extractMetaContent(html, 'og:title') || extractMetaContent(html, 'twitter:title')),
    hasOgDescription: Boolean(
      extractMetaContent(html, 'og:description') ||
        extractMetaContent(html, 'twitter:description') ||
        extractMetaContent(html, 'description')
    ),
    snippet: normalized.slice(0, 280),
  };
}

function logResearchGateHtmlDiagnostics(
  diagnostics: ResearchGateHtmlDiagnostics,
  context: string
): void {
  const payload = {
    context,
    requestUrl: diagnostics.requestUrl,
    finalUrl: diagnostics.finalUrl,
    statusCode: diagnostics.statusCode,
    htmlLength: diagnostics.htmlLength,
    pageTitle: diagnostics.pageTitle,
    pageKind: diagnostics.pageKind,
    hasOgImage: diagnostics.hasOgImage,
    hasOgTitle: diagnostics.hasOgTitle,
    hasOgDescription: diagnostics.hasOgDescription,
    snippet: diagnostics.snippet,
  };

  if (diagnostics.pageKind === 'publication' && diagnostics.hasOgImage) {
    logger.info(`ResearchGate HTML OK [${context}]`, payload);
    return;
  }

  logger.warn(`ResearchGate HTML diagnostic [${context}]`, payload);
}

async function warmupResearchGateSession(): Promise<void> {
  try {
    await gotScraping({
      url: 'https://www.researchgate.net/',
      timeout: { request: 15000 },
      throwHttpErrors: false,
      headerGeneratorOptions: SCRAPER_HEADER_OPTIONS,
      headers: buildDocumentHeaders('https://www.researchgate.net/'),
      responseType: 'text',
    });
  } catch (error) {
    logger.warn('ResearchGate session warmup failed', error);
  }
}

async function fetchHtmlWithScraper(url: string, attempts = 3): Promise<{ html: string; finalUrl: string } | null> {
  const run = async (): Promise<{ html: string; finalUrl: string } | null> => {
    if (isResearchGateUrl(url)) {
      await warmupResearchGateSession();
    }

    let lastHtml = '';
    let lastFinalUrl = url;
    let lastStatusCode: number | undefined;

    for (let attempt = 1; attempt <= attempts; attempt += 1) {
      try {
        const response = await gotScraping({
          url,
          timeout: { request: 25000 },
          throwHttpErrors: false,
          headerGeneratorOptions: SCRAPER_HEADER_OPTIONS,
          headers: buildDocumentHeaders(url),
          responseType: 'text',
        });

        const html = response.body;
        lastHtml = html || '';
        lastFinalUrl = response.url || url;
        lastStatusCode = response.statusCode;

        if (!html?.trim()) continue;

        const result = { html, finalUrl: lastFinalUrl };
        if (hasPreviewMetadata(html)) {
          if (isResearchGateUrl(url)) {
            logResearchGateHtmlDiagnostics(
              buildResearchGateHtmlDiagnostics(html, url, {
                finalUrl: lastFinalUrl,
                statusCode: lastStatusCode,
              }),
              `scraper attempt ${attempt}/${attempts}`
            );
          }
          return result;
        }

        if (isResearchGateUrl(url)) {
          logResearchGateHtmlDiagnostics(
            buildResearchGateHtmlDiagnostics(html, url, {
              finalUrl: lastFinalUrl,
              statusCode: lastStatusCode,
            }),
            `scraper attempt ${attempt}/${attempts} missing og:image`
          );
        }

        if (attempt < attempts) {
          logger.info(`Scraper retry ${attempt}/${attempts} for link preview: ${url}`);
          await sleep(2000 * attempt);
        }
      } catch (error) {
        logger.warn(`Scraper attempt ${attempt} failed for ${url}`, error);
        if (attempt === attempts) break;
        await sleep(2000 * attempt);
      }
    }

    if (isResearchGateUrl(url) && lastHtml) {
      logResearchGateHtmlDiagnostics(
        buildResearchGateHtmlDiagnostics(lastHtml, url, {
          finalUrl: lastFinalUrl,
          statusCode: lastStatusCode,
        }),
        'scraper exhausted retries'
      );
    }

    return null;
  };

  if (isResearchGateUrl(url)) {
    return enqueueResearchGate(run);
  }

  return run();
}

async function fetchPublicationHtml(url: string): Promise<{ html: string; finalUrl: string } | null> {
  const normalized = normalizePreviewUrl(url);

  if (isResearchGateUrl(normalized)) {
    const scraped = await fetchHtmlWithScraper(normalized);
    if (scraped?.html && hasPreviewMetadata(scraped.html)) {
      return scraped;
    }
    return null;
  }

  const nodeResult = await fetchHtmlWithNode(normalized);
  if (nodeResult?.html && hasPreviewMetadata(nodeResult.html)) {
    return nodeResult;
  }

  logger.info(`Using scraper fallback for link preview: ${normalized}`);
  const scraped = await fetchHtmlWithScraper(normalized);
  if (scraped?.html && hasPreviewMetadata(scraped.html)) {
    return scraped;
  }

  return null;
}

async function fetchLinkPreviewInner(url: string): Promise<LinkPreview> {
  const normalized = normalizePreviewUrl(url);
  if (!normalized) return {};

  if (isInPreviewCooldown(normalized)) {
    logger.info(`Skipping link preview (cooldown): ${normalized}`);
    return {};
  }

  try {
    const result = await fetchPublicationHtml(normalized);
    if (!result?.html) {
      markPreviewFailure(normalized);
      logger.warn(`Link preview fetch failed: ${normalized}`);
      return {};
    }

    const preview = parseHtmlPreview(result.html, result.finalUrl);

    if (preview.imageUrl || preview.description) {
      clearPreviewFailure(normalized);
      return preview;
    }

    if (isResearchGateUrl(normalized)) {
      logResearchGateHtmlDiagnostics(
        buildResearchGateHtmlDiagnostics(result.html, normalized, { finalUrl: result.finalUrl }),
        'parsed HTML but no usable metadata'
      );
    }

    markPreviewFailure(normalized);
    logger.warn(`Link preview had no usable metadata: ${normalized}`);
    return preview;
  } catch (error) {
    markPreviewFailure(normalized);
    logger.warn(`Link preview error for ${normalized}`, error);
    return {};
  }
}

export async function fetchLinkPreview(url: string): Promise<LinkPreview> {
  const normalized = normalizePreviewUrl(url);
  if (!normalized) return {};

  const pending = inFlightPreviews.get(normalized);
  if (pending) return pending;

  const work = fetchLinkPreviewInner(url);
  inFlightPreviews.set(normalized, work);
  try {
    return await work;
  } finally {
    inFlightPreviews.delete(normalized);
  }
}

async function fetchRemoteImageWithScraper(
  url: string
): Promise<{ buffer: Buffer; contentType: string } | null> {
  const run = async (): Promise<{ buffer: Buffer; contentType: string } | null> => {
    try {
      const response = await gotScraping({
        url,
        timeout: { request: 25000 },
        throwHttpErrors: false,
        headerGeneratorOptions: SCRAPER_HEADER_OPTIONS,
        headers: buildImageHeaders(url),
        responseType: 'buffer',
      });

      if (response.statusCode < 200 || response.statusCode >= 300) {
        return null;
      }

      const contentType =
        (typeof response.headers['content-type'] === 'string'
          ? response.headers['content-type']
          : undefined) || 'image/jpeg';

      if (!contentType.startsWith('image/')) {
        return null;
      }

      return { buffer: response.body, contentType };
    } catch (error) {
      logger.warn(`Scraper image fetch failed for ${url}`, error);
      return null;
    }
  };

  if (isResearchGateUrl(url) || url.includes('rgstatic.net')) {
    return enqueueResearchGate(run);
  }

  return run();
}

export async function fetchRemoteImage(
  url: string
): Promise<{ buffer: Buffer; contentType: string } | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: buildImageHeaders(url),
    });

    if (response.ok) {
      const contentType = response.headers.get('content-type') || 'image/jpeg';
      if (contentType.startsWith('image/')) {
        const buffer = Buffer.from(await response.arrayBuffer());
        return { buffer, contentType };
      }
    }
  } catch {
    // fall through to scraper
  } finally {
    clearTimeout(timeout);
  }

  return fetchRemoteImageWithScraper(url);
}

export function isCachedPreviewImage(url?: string | null): boolean {
  return Boolean(url && url.includes('res.cloudinary.com'));
}

export async function cachePreviewImageUrl(imageUrl?: string | null): Promise<string | null> {
  if (!imageUrl?.trim()) return null;
  if (isCachedPreviewImage(imageUrl)) return imageUrl;

  const remote = await fetchRemoteImage(imageUrl.trim());
  if (!remote) {
    return imageUrl;
  }

  try {
    const uploaded = await uploadImage(remote.buffer, 'research-previews');
    const cached = uploaded.secure_url || null;
    if (cached) {
      logger.info('Cached research preview image to Cloudinary');
      return cached;
    }
  } catch (error) {
    logger.warn('Failed to upload research preview image to Cloudinary', error);
  }

  return imageUrl;
}

export async function resolveResearchLinkPreview(publicationUrl?: string | null): Promise<{
  previewImageUrl: string | null;
  previewDescription: string | null;
  publicationSource: string | null;
}> {
  if (!publicationUrl?.trim()) {
    return {
      previewImageUrl: null,
      previewDescription: null,
      publicationSource: null,
    };
  }

  const normalized = normalizePreviewUrl(publicationUrl);
  const pending = inFlightResolves.get(normalized);
  if (pending) return pending;

  const work = resolveResearchLinkPreviewInner(publicationUrl);
  inFlightResolves.set(normalized, work);
  try {
    return await work;
  } finally {
    inFlightResolves.delete(normalized);
  }
}

async function resolveResearchLinkPreviewInner(publicationUrl: string): Promise<{
  previewImageUrl: string | null;
  previewDescription: string | null;
  publicationSource: string | null;
}> {
  const preview = await fetchLinkPreview(publicationUrl);
  const previewImageUrl = preview.imageUrl
    ? await cachePreviewImageUrl(preview.imageUrl)
    : null;

  return {
    previewImageUrl,
    previewDescription: preview.description || null,
    publicationSource: preview.siteName || null,
  };
}
