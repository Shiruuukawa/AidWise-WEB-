let tt; function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 3200); }
function initDownload() {
    $$('[data-dl]').forEach(b => b.addEventListener('click', e => { if (DOWNLOAD_URL) { e.preventDefault(); window.open(DOWNLOAD_URL, '_blank', 'noopener'); } else { e.preventDefault(); toast('The Android download link is coming soon.'); } }));

}
