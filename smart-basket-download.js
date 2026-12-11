const download = document.querySelector('#preview-download');
const status = document.querySelector('#preview-status');
const release = 'https://api.github.com/repos/MelToteng/smart-basket/releases/tags/v1.1-preview';

async function showPreviewDownload() {
  try {
    const response = await fetch(release);
    if (!response.ok) return;
    const { assets } = await response.json();
    const apk = assets.find(asset => asset.name === 'SmartBasket-Preview-1.1.apk' && asset.state === 'uploaded');
    if (!apk) return;

    const url = new URL(apk.browser_download_url);
    if (url.origin !== 'https://github.com') return;
    download.href = url.href;
    download.hidden = false;
    status.textContent = `For 64-bit Android phones · ${Math.ceil(apk.size / 1_000_000)} MB`;
  } catch {
    // Keep the availability message if GitHub cannot be reached.
  }
}

showPreviewDownload();
