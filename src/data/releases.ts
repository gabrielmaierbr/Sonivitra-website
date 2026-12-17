import type { Locale } from '../i18n';

export interface ReleaseAsset {
  name: string;
  size: number;
  downloadUrl: string;
  downloadCount: number;
  digest: string | null;
}

export interface ReleaseInfo {
  tag: string;
  version: string;
  name: string;
  publishedAt: string;
  htmlUrl: string;
  body: string;
  zipAsset: ReleaseAsset | null;
  sigAsset: ReleaseAsset | null;
  sumsAsset: ReleaseAsset | null;
  zipSha256: string | null;
  totalDownloads: number | null;
}

export interface GitHubAssetApi {
  name: string;
  size: number;
  download_count?: number;
  browser_download_url: string;
  digest?: string | null;
}

export interface GitHubReleaseApi {
  tag_name: string;
  name?: string | null;
  published_at: string;
  html_url: string;
  body?: string | null;
  draft?: boolean;
  prerelease?: boolean;
  assets?: GitHubAssetApi[];
}

export const GITHUB_REPO = 'gabrielmaierbr/Sonivitra';
export const GITHUB_RELEASES_API_URL = `https://api.github.com/repos/${GITHUB_REPO}/releases?per_page=100`;

const FALLBACK_RELEASES: ReleaseInfo[] = [
  {
    tag: 'v1.3.2',
    version: '1.3.2',
    name: 'Sonivitra 1.3.2',
    publishedAt: '2026-12-17T03:56:35Z',
    htmlUrl: `https://github.com/${GITHUB_REPO}/releases/tag/v1.3.2`,
    body: '',
    zipAsset: {
      name: 'Sonivitra-1.3.2-windows-x64.zip',
      size: 4228619,
      downloadUrl: `https://github.com/${GITHUB_REPO}/releases/download/v1.3.2/Sonivitra-1.3.2-windows-x64.zip`,
      downloadCount: 0,
      digest: 'sha256:1a6a920c1e7d1a5e3c95257564318c2ced6bc2153755dda93ad3faedf8a80b18',
    },
    sigAsset: null,
    sumsAsset: null,
    zipSha256: '1a6a920c1e7d1a5e3c95257564318c2ced6bc2153755dda93ad3faedf8a80b18',
    totalDownloads: null,
  },
];

let cachedReleases: Promise<ReleaseInfo[]> | null = null;

export function extractDigestSha256(digest?: string | null): string | null {
  if (!digest) return null;
  const cleaned = digest.replace(/^sha256:/i, '').trim();
  return /^[a-fA-F0-9]{64}$/.test(cleaned) ? cleaned.toLowerCase() : null;
}

function parseSha256ForZip(sumsText: string, zipName: string): string | null {
  for (const raw of sumsText.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const m = /^([a-fA-F0-9]{64})\s+\*?(.+)$/.exec(line);
    if (m && m[2].trim() === zipName) {
      return m[1].toLowerCase();
    }
  }
  for (const raw of sumsText.split(/\r?\n/)) {
    const m = /^([a-fA-F0-9]{64})\s+\*?(.+\.zip)$/i.exec(raw.trim());
    if (m) return m[1].toLowerCase();
  }
  return null;
}

function findAppZipAsset(assets: GitHubAssetApi[]): GitHubAssetApi | null {
  return (
    assets.find((a) => /^Sonivitra-.*\.zip$/i.test(a.name)) ??
    assets.find((a) => a.name.toLowerCase().endsWith('.zip')) ??
    null
  );
}

export function isAppRelease(r: GitHubReleaseApi): boolean {
  if (r.draft || r.prerelease) return false;
  if (/^romanization/i.test(r.tag_name)) return false;
  const assets = r.assets ?? [];
  return assets.some((a) => /^Sonivitra-.*\.zip$/i.test(a.name)) || /^v?\d+\.\d+/i.test(r.tag_name);
}

export function parseGitHubReleases(rawList: GitHubReleaseApi[]): ReleaseInfo[] {
  if (!Array.isArray(rawList)) return [];

  const appReleases = rawList.filter(isAppRelease);
  if (appReleases.length === 0) return [];

  let totalDownloads = 0;
  for (const r of rawList) {
    if (r.draft || /^romanization/i.test(r.tag_name)) continue;
    for (const a of r.assets ?? []) {
      if (/^Sonivitra-.*\.zip$/i.test(a.name)) {
        totalDownloads += a.download_count ?? 0;
      }
    }
  }

  return appReleases.map((r) => {
    const assets = r.assets ?? [];
    const zip = findAppZipAsset(assets);
    const sig = assets.find((a) => a.name.endsWith('.minisig')) ?? null;
    const sums = assets.find((a) => a.name.toUpperCase() === 'SHA256SUMS.TXT') ?? null;

    return {
      tag: r.tag_name,
      version: r.tag_name.replace(/^v/i, ''),
      name: r.name?.trim() || `Sonivitra ${r.tag_name.replace(/^v/i, '')}`,
      publishedAt: r.published_at,
      htmlUrl: r.html_url,
      body: (r.body ?? '').trim(),
      zipAsset: zip
        ? {
            name: zip.name,
            size: zip.size,
            downloadUrl: zip.browser_download_url,
            downloadCount: zip.download_count ?? 0,
            digest: zip.digest ?? null,
          }
        : null,
      sigAsset: sig
        ? {
            name: sig.name,
            size: sig.size,
            downloadUrl: sig.browser_download_url,
            downloadCount: sig.download_count ?? 0,
            digest: sig.digest ?? null,
          }
        : null,
      sumsAsset: sums
        ? {
            name: sums.name,
            size: sums.size,
            downloadUrl: sums.browser_download_url,
            downloadCount: sums.download_count ?? 0,
            digest: sums.digest ?? null,
          }
        : null,
      zipSha256: extractDigestSha256(zip?.digest),
      totalDownloads,
    };
  });
}

async function fetchReleasesOnce(): Promise<ReleaseInfo[]> {
  try {
    const headers: Record<string, string> = {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'Sonivitra-Website-Build',
    };
    const token = import.meta.env.GITHUB_TOKEN;
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const res = await fetch(GITHUB_RELEASES_API_URL, {
      headers,
      signal: AbortSignal.timeout(10000),
    });

    if (!res.ok) {
      return FALLBACK_RELEASES;
    }

    const rawList = (await res.json()) as GitHubReleaseApi[];
    const mapped = parseGitHubReleases(rawList);
    if (mapped.length === 0) {
      return FALLBACK_RELEASES;
    }

    // Fallback to SHA256SUMS.txt if GitHub asset digest is missing on the latest release
    const latest = mapped[0];
    if (latest && !latest.zipSha256 && latest.sumsAsset && latest.zipAsset) {
      try {
        const sumRes = await fetch(latest.sumsAsset.downloadUrl, {
          headers: { 'User-Agent': 'Sonivitra-Website-Build' },
          signal: AbortSignal.timeout(8000),
        });
        if (sumRes.ok) {
          const text = await sumRes.text();
          latest.zipSha256 = parseSha256ForZip(text, latest.zipAsset.name);
        }
      } catch {
        if (latest.tag === FALLBACK_RELEASES[0].tag) {
          latest.zipSha256 = FALLBACK_RELEASES[0].zipSha256;
        }
      }
    }

    return mapped;
  } catch {
    return FALLBACK_RELEASES;
  }
}

export function getReleases(): Promise<ReleaseInfo[]> {
  if (!cachedReleases) {
    cachedReleases = fetchReleasesOnce();
  }
  return cachedReleases;
}

export async function getLatestRelease(): Promise<ReleaseInfo> {
  const list = await getReleases();
  return list[0] ?? FALLBACK_RELEASES[0];
}

export function formatBytes(bytes: number, locale: Locale): string {
  const mb = bytes / (1024 * 1024);
  const sep = locale === 'en' ? '.' : ',';
  return `${mb.toFixed(1).replace('.', sep)} MB`;
}

export function formatDate(iso: string, locale: Locale): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const tag = locale === 'pt' ? 'pt-BR' : locale === 'es' ? 'es-ES' : 'en-US';
  return new Intl.DateTimeFormat(tag, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date);
}

export function formatDownloadCount(count: number | null, locale: Locale): string | null {
  if (count === null || count < 0) return null;
  const tag = locale === 'pt' ? 'pt-BR' : locale === 'es' ? 'es-ES' : 'en-US';
  const formatted = new Intl.NumberFormat(tag).format(count);
  if (locale === 'es') {
    return count === 1 ? `${formatted} descarga` : `${formatted} descargas`;
  }
  return count === 1 ? `${formatted} download` : `${formatted} downloads`;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function inlineMd(s: string): string {
  let out = escapeHtml(s);
  out = out.replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>');
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  return out;
}

/** Minimal safe Markdown-to-HTML renderer for GitHub release notes. */
export function renderReleaseNotes(md: string): string {
  if (!md.trim()) return '';
  const lines = md.split(/\r?\n/);
  const parts: string[] = [];
  let inList = false;

  const closeList = () => {
    if (inList) {
      parts.push('</ul>');
      inList = false;
    }
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      closeList();
      continue;
    }
    if (line.startsWith('### ')) {
      closeList();
      parts.push(`<h4>${inlineMd(line.slice(4))}</h4>`);
    } else if (line.startsWith('## ')) {
      closeList();
      parts.push(`<h3>${inlineMd(line.slice(3))}</h3>`);
    } else if (line.startsWith('- ') || line.startsWith('* ')) {
      if (!inList) {
        parts.push('<ul>');
        inList = true;
      }
      parts.push(`<li>${inlineMd(line.slice(2))}</li>`);
    } else {
      closeList();
      parts.push(`<p>${inlineMd(line)}</p>`);
    }
  }
  closeList();
  return parts.join('\n');
}
