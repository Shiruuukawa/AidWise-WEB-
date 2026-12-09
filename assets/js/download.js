function selectApk(assets) {
  const apks = (Array.isArray(assets) ? assets : []).filter(a => (!a.state || a.state === 'uploaded') && /\.apk$/i.test(a.name || '') && typeof a.browser_download_url === 'string' && a.browser_download_url.startsWith(`https://github.com/${RELEASE_REPO}/releases/download/`));
  return apks.find(a => /universal/i.test(a.name)) || apks.find(a => !/(?:arm64|armeabi|x86|debug)/i.test(a.name)) || apks[0];
}
function initDownload() {
  const links = $$('[data-dl]');
  const refresh = async () => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6500);
    try {
      const response = await fetch(RELEASE_API, { headers: { Accept: 'application/vnd.github+json' }, cache: 'no-store', signal: controller.signal });
      if (!response.ok) return;
      const apk = selectApk((await response.json()).assets);
      if (apk) links.forEach(link => link.href = apk.browser_download_url);
    } catch (_) { } finally { clearTimeout(timeout); }
  };
  refresh();
  addEventListener('hashchange', () => { if (location.hash === '#download') refresh(); });
}
