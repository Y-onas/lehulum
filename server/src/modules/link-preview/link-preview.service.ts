import { execFile } from 'child_process';
import { promisify } from 'util';
import { logger } from '../../config/logger.js';
import { uploadImageFromUrl } from '../media/cloudinary.service.js';

const execFileAsync = promisify(execFile);

export interface LinkPreview {
  title?: string;
  description?: string;
  imageUrl?: string;
  siteName?: string;
}

const BROWSER_HEADERS: Record<string, string> = {
  Accept:
    'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.9',
  'Cache-Control': 'no-cache',
  Pragma: 'no-cache',
  'Sec-Ch-Ua': '"Chromium";v="122", "Not(A:Brand";v="24", "Google Chrome";v="122"',
  'Sec-Ch-Ua-Mobile': '?0',
  'Sec-Ch-Ua-Platform': '"Windows"',
  'Sec-Fetch-Dest': 'document',
  'Sec-Fetch-Mode': 'navigate',
  'Sec-Fetch-Site': 'none',
  'Sec-Fetch-User': '?1',
  'Upgrade-Insecure-Requests': '1',
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
};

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
      headers: BROWSER_HEADERS,
    });

    if (!response.ok) {
      return null;
    }

    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('text/html') && !contentType.includes('application/xhtml')) {
      return null;
    }

    const html = await response.text();
    return { html, finalUrl: response.url || url };
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchHtmlWithCurl(url: string): Promise<{ html: string; finalUrl: string } | null> {
  try {
    const { stdout } = await execFileAsync(
      'curl',
      [
        '-sL',
        '--max-time',
        '20',
        '-A',
        BROWSER_HEADERS['User-Agent'],
        '-H',
        `Accept: ${BROWSER_HEADERS.Accept}`,
        '-w',
        '\n__FINAL_URL__:%{url_effective}',
        url,
      ],
      { maxBuffer: 8 * 1024 * 1024 }
    );

    const marker = '\n__FINAL_URL__:';
    const markerIndex = stdout.lastIndexOf(marker);
    if (markerIndex === -1) {
      return stdout.trim() ? { html: stdout, finalUrl: url } : null;
    }

    const html = stdout.slice(0, markerIndex);
    const finalUrl = stdout.slice(markerIndex + marker.length).trim() || url;

    return html.trim() ? { html, finalUrl } : null;
  } catch (error) {
    logger.warn(`curl fallback failed for ${url}`, error);
    return null;
  }
}

async function fetchPublicationHtml(url: string): Promise<{ html: string; finalUrl: string } | null> {
  const normalized = normalizePreviewUrl(url);

  const nodeResult = await fetchHtmlWithNode(normalized);
  if (nodeResult?.html) {
    return nodeResult;
  }

  logger.info(`Using curl fallback for link preview: ${normalized}`);
  return fetchHtmlWithCurl(normalized);
}

export async function fetchLinkPreview(url: string): Promise<LinkPreview> {
  const normalized = normalizePreviewUrl(url);
  if (!normalized) return {};

  try {
    const result = await fetchPublicationHtml(normalized);
    if (!result?.html) {
      logger.warn(`Link preview fetch failed: ${normalized}`);
      return {};
    }

    const preview = parseHtmlPreview(result.html, result.finalUrl);

    if (preview.imageUrl || preview.description) {
      return preview;
    }

    logger.warn(`Link preview had no usable metadata: ${normalized}`);
    return preview;
  } catch (error) {
    logger.warn(`Link preview error for ${normalized}`, error);
    return {};
  }
}

export async function fetchRemoteImage(
  url: string
): Promise<{ buffer: Buffer; contentType: string } | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8',
        Referer: new URL(url).origin + '/',
        'User-Agent': BROWSER_HEADERS['User-Agent'],
      },
    });

    if (response.ok) {
      const contentType = response.headers.get('content-type') || 'image/jpeg';
      const buffer = Buffer.from(await response.arrayBuffer());
      return { buffer, contentType };
    }
  } catch {
    // fall through to curl
  } finally {
    clearTimeout(timeout);
  }

  try {
    const { stdout } = await execFileAsync(
      'curl',
      [
        '-sL',
        '--max-time',
        '20',
        '-A',
        BROWSER_HEADERS['User-Agent'],
        '-H',
        `Referer: ${new URL(url).origin}/`,
        url,
      ],
      { maxBuffer: 10 * 1024 * 1024, encoding: 'buffer' }
    );

    if (stdout.length > 0) {
      const contentType = url.endsWith('.png')
        ? 'image/png'
        : url.endsWith('.webp')
          ? 'image/webp'
          : 'image/jpeg';
      return { buffer: stdout, contentType };
    }
  } catch (error) {
    logger.warn(`Image curl fallback failed for ${url}`, error);
  }

  const cloudinaryUrl = await uploadImageFromUrl(url);
  if (cloudinaryUrl) {
    try {
      const response = await fetch(cloudinaryUrl);
      if (response.ok) {
        const contentType = response.headers.get('content-type') || 'image/jpeg';
        const buffer = Buffer.from(await response.arrayBuffer());
        return { buffer, contentType };
      }
    } catch (error) {
      logger.warn(`Cloudinary image fetch failed for ${cloudinaryUrl}`, error);
    }
  }

  return null;
}

export function isCachedPreviewImage(url?: string | null): boolean {
  return Boolean(url && url.includes('res.cloudinary.com'));
}

export async function cachePreviewImageUrl(imageUrl?: string | null): Promise<string | null> {
  if (!imageUrl?.trim()) return null;
  if (isCachedPreviewImage(imageUrl)) return imageUrl;

  const cached = await uploadImageFromUrl(imageUrl.trim());
  if (cached) {
    logger.info(`Cached research preview image to Cloudinary`);
    return cached;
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
