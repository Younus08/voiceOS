// ===== EDIT THESE SETTINGS =====
const CONFIG = {
  title: "Voice command execution",
  subtitle: "Everything in one ZIP file, free to download. No sign-up needed.",
  // Path or full URL to your ZIP. Large files are best hosted on a file host/CDN.
  fileUrl: "https://github.com/Younus08/voiceOS/releases/download/v1.1.0/pakage_file_v2.7z",
  fileName: "pakage_file_v2.7z",
  sizeMB: 310,
  version: "2.0",
  updated: "2026-11-26",
  contents: [
    "Source files and assets",
    "Documentation",
    "Setup instructions (README)"
  ]
};
// ================================

const $ = (id) => document.getElementById(id);
const btn = $("downloadBtn");
const status = $("status");

// Fill the page from CONFIG
$("title").textContent = CONFIG.title;
$("subtitle").textContent = CONFIG.subtitle;
$("fileSize").textContent = CONFIG.sizeMB;
$("fileName").textContent = CONFIG.fileName;
$("fileVersion").textContent = CONFIG.version;
$("fileDate").textContent = new Date(CONFIG.updated).toLocaleDateString(undefined, {
  year: "numeric", month: "short", day: "numeric"
});
$("year").textContent = new Date().getFullYear();
$("contents").innerHTML = CONFIG.contents.map((c) => `<li>${c}</li>`).join("");

btn.href = CONFIG.fileUrl;
btn.setAttribute("download", CONFIG.fileName);

// Local download counter (per browser only, not a real global count)
const KEY = "dl-count";
function readCount() {
  try { return parseInt(localStorage.getItem(KEY) || "0", 10); } catch { return 0; }
}
function writeCount(n) {
  try { localStorage.setItem(KEY, String(n)); } catch { /* storage unavailable */ }
}
$("fileCount").textContent = readCount();

// Download click feedback
btn.addEventListener("click", () => {
  btn.classList.add("busy");
  status.textContent = "Your download is starting. Check your browser's downloads panel.";
  const n = readCount() + 1;
  writeCount(n);
  $("fileCount").textContent = n;
  setTimeout(() => btn.classList.remove("busy"), 4000);
});

// Copy direct link
$("copyBtn").addEventListener("click", async () => {
  const link = new URL(CONFIG.fileUrl, window.location.href).href;
  try {
    await navigator.clipboard.writeText(link);
    status.textContent = "Link copied.";
  } catch {
    status.textContent = "Copy failed. Link: " + link;
  }
});