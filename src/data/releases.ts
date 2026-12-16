import type { Locale } from '../i18n';

export interface ReleaseAsset {
  name: string;
  size: number;
  downloadUrl: string;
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
}

const REPO = 'gabrielmaierbr/Sonivitra';

const FALLBACK_RELEASES: ReleaseInfo[] = [
  {
    tag: 'v1.3.1',
    version: '1.3.1',
    name: 'Sonivitra 1.3.1',
    publishedAt: '2026-12-16T16:37:26Z',
    htmlUrl: `https://github.com/${REPO}/releases/tag/v1.3.1`,
    body: `## Sonivitra 1.3.1

### Ilha dinâmica
- **Várias ilhas:** "+ Nova ilha" cria outra num lugar livre da tela. Duas ilhas nunca ficam no mesmo lugar.
- O nome da ilha fica na página dela, junto do seletor "Ilha"; **Remover ilha** pede confirmação.
- **"Usar a ilha" não apaga mais nada:** desligada, ela só some da tela e guarda todas as opções.
- **Distância da borda da tela** ajustável (de 0 a 120 px).
- **Widget aberto:** a prévia mostra o widget expandido e dá para escolher um estilo pronto de widget ali.

### Estilos prontos
- **Galeria nova, em grupos:** Essenciais, Inspirados em sistemas, Temas de cores e Criativos — 36 widgets e 36 ilhas.
- Widgets novos começam no estilo **Padrão** e ilhas novas no **Adaptativa**.

### Editor e espectro
- O **Fundo** no editor tem só largura e altura, que agora mudam o tamanho do widget de verdade.
- **Espectro:** procura o processo que está tocando o som da música e troca sozinho se a captura ficar muda.`,
    zipAsset: {
      name: 'Sonivitra-1.3.1-windows-x64.zip',
      size: 4171451,
      downloadUrl: `https://github.com/${REPO}/releases/download/v1.3.1/Sonivitra-1.3.1-windows-x64.zip`,
    },
    sigAsset: {
      name: 'Sonivitra-1.3.1-windows-x64.zip.minisig',
      size: 281,
      downloadUrl: `https://github.com/${REPO}/releases/download/v1.3.1/Sonivitra-1.3.1-windows-x64.zip.minisig`,
    },
    sumsAsset: {
      name: 'SHA256SUMS.txt',
      size: 206,
      downloadUrl: `https://github.com/${REPO}/releases/download/v1.3.1/SHA256SUMS.txt`,
    },
    zipSha256: '1a4ba266d50ed1cd0b831a91a6e21d0267d689b0fed9ff84178c921d8a22dc12',
  },
];

let cachedReleases: Promise<ReleaseInfo[]> | null = null;

function parseSha256ForZip(sumsText: string, zipName: string): string | null {
  for (const raw of sumsText.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const m = /^([a-fA-F0-9]{64})\s+\*?(.+)$/.exec(line);
    if (m && m[2].trim() === zipName) {
      return m[1].toLowerCase();
    }
  }
  // Fallback: first 64-hex hash pointing to a .zip
  for (const raw of sumsText.split(/\r?\n/)) {
    const m = /^([a-fA-F0-9]{64})\s+\*?(.+\.zip)$/i.exec(raw.trim());
    if (m) return m[1].toLowerCase();
  }
  return null;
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

    const res = await fetch(`https://api.github.com/repos/${REPO}/releases?per_page=25`, {
      headers,
      signal: AbortSignal.timeout(10000),
    });

    if (!res.ok) {
      return FALLBACK_RELEASES;
    }

    const rawList = (await res.json()) as Array<{
      tag_name: string;
      name: string | null;
      published_at: string;
      html_url: string;
      body: string | null;
      draft: boolean;
      prerelease: boolean;
      assets: Array<{
        name: string;
        size: number;
        browser_download_url: string;
      }>;
    }>;

    const stable = rawList.filter((r) => !r.draft && !r.prerelease);
    if (stable.length === 0) {
      return FALLBACK_RELEASES;
    }

    const mapped: ReleaseInfo[] = stable.map((r) => {
      const assets = r.assets ?? [];
      const zip = assets.find((a) => a.name.endsWith('.zip')) ?? null;
      const sig = assets.find((a) => a.name.endsWith('.minisig')) ?? null;
      const sums = assets.find((a) => a.name.toUpperCase() === 'SHA256SUMS.TXT') ?? null;

      return {
        tag: r.tag_name,
        version: r.tag_name.replace(/^v/, ''),
        name: r.name?.trim() || `Sonivitra ${r.tag_name.replace(/^v/, '')}`,
        publishedAt: r.published_at,
        htmlUrl: r.html_url,
        body: (r.body ?? '').trim(),
        zipAsset: zip ? { name: zip.name, size: zip.size, downloadUrl: zip.browser_download_url } : null,
        sigAsset: sig ? { name: sig.name, size: sig.size, downloadUrl: sig.browser_download_url } : null,
        sumsAsset: sums ? { name: sums.name, size: sums.size, downloadUrl: sums.browser_download_url } : null,
        zipSha256: null,
      };
    });

    // Fetch SHA256SUMS.txt for the latest release at build time
    const latest = mapped[0];
    if (latest?.sumsAsset && latest.zipAsset) {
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
