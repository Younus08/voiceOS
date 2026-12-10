// ===== EDIT THESE SETTINGS =====
const CONFIG = {
  title: "Voice command execution",
  subtitle: "Get the project files in one convenient download. Free to download, no sign-up needed.",
  // Path or full URL to the project archive.
  fileUrl: "https://github.com/Younus08/voiceOS/releases/download/v1.1.0/pakage_file_v2.7z",
  fileName: "pakage_file_v2.7z"
};
// ================================

const $ = (id) => document.getElementById(id);
const downloadBtn = $("downloadBtn");
const status = $("status");
const reviewDialog = $("reviewDialog");

$("title").textContent = CONFIG.title;
$("subtitle").textContent = CONFIG.subtitle;
$("year").textContent = new Date().getFullYear();

downloadBtn.href = CONFIG.fileUrl;
downloadBtn.setAttribute("download", CONFIG.fileName);

function openReviewPrompt() {
  if (!reviewDialog.open) reviewDialog.showModal();
}

downloadBtn.addEventListener("click", () => {
  downloadBtn.classList.add("busy");
  status.textContent = "Your download is starting. Check your browser’s downloads panel.";
  window.setTimeout(() => downloadBtn.classList.remove("busy"), 4000);
  openReviewPrompt();
});

$("copyBtn").addEventListener("click", async () => {
  const link = new URL(CONFIG.fileUrl, window.location.href).href;
  try {
    await navigator.clipboard.writeText(link);
    status.textContent = "Link copied.";
  } catch {
    status.textContent = "Copy failed. Link: " + link;
  }
  openReviewPrompt();
});

reviewDialog.querySelector(".dialog-close").addEventListener("click", () => reviewDialog.close());
reviewDialog.querySelector("[data-dismiss]").addEventListener("click", () => reviewDialog.close());
reviewDialog.addEventListener("click", (event) => {
  if (event.target === reviewDialog) reviewDialog.close();
});
