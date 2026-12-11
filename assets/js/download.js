function selectApk(assets) {
  return (Array.isArray(assets) ? assets : []).find(a =>
    a && (!a.state || a.state === 'uploaded') &&
    /(?:^|[-_.])universal\.apk$/i.test(a.name || '') &&
    typeof a.browser_download_url === 'string' &&
    a.browser_download_url.startsWith(`https://github.com/${RELEASE_REPO}/releases/download/`)
  );
}

function releaseVersion(release, apk) {
  const filenameVersion = (apk.name || '').match(/(?:^|[-_])v?(\d+\.\d+\.\d+(?:[-.][a-z0-9]+)*?)[-_]universal\.apk$/i);
  const tagVersion = String(release.tag_name || '').match(/^v?(\d+\.\d+\.\d+(?:[-+][a-z0-9.-]+)?)$/i);
  const version = filenameVersion ? filenameVersion[1] : tagVersion ? tagVersion[1] : '';
  return version ? `AidWise v${version} universal` : 'AidWise universal';
}

function initDownload() {
  const links = $$('[data-dl]');
  const notch = $('#download-version');
  let pending = null;
  let checkedAt = 0;
  const refresh = () => {
    if (pending) return pending;
    pending = (async () => {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 6500);
      try {
        const response = await fetch(RELEASE_API, {
          headers: { Accept: 'application/vnd.github+json' },
          cache: 'no-store',
          signal: controller.signal
        });
        if (!response.ok) throw new Error('Unable to check releases');
        const release = await response.json();
        const apk = selectApk(release.assets);
        if (!apk) throw new Error('Universal APK unavailable');
        links.forEach(link => link.href = apk.browser_download_url);
        if (notch) notch.textContent = releaseVersion(release, apk);
      } catch (_) {
        links.forEach(link => link.href = RELEASE_URL);
        if (notch) notch.textContent = 'View latest release';
      } finally {
        clearTimeout(timeout);
        checkedAt = Date.now();
      }
    })().finally(() => { pending = null; });
    return pending;
  };

  links.forEach(link => link.addEventListener('click', async event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (pending || Date.now() - checkedAt > 60000) {
      event.preventDefault();
      await refresh();
      location.href = link.href;
    }
  }));

  refresh();
  addEventListener('hashchange', () => {
    if (location.hash === '#download') refresh();
  });
  addEventListener('pageshow', event => {
    if (event.persisted && location.hash === '#download') refresh();
  });
}
