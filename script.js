// ===== EDIT THESE SETTINGS =====
const CONFIG = {
  title: "Voice command execution",
  subtitle: "Get the project files in one convenient download. Free to download, no sign-up needed.",
  // Path or full URL to the project archive.
  fileUrl: "https://github.com/Younus08/voiceOS/releases/download/v1.1.0/pakage_file_v2.7z",
  fileName: "pakage_file_v2.7z"
};
// ================================

// Replace this URL with the published CSV URL for your Google Sheet.
const GOOGLE_SHEET_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vS7VS3XEcmMwwy0xwF0vtWPQW_J_w8lwYM97i_qT4ToHeAAEFYf73Y8L2kPK6Zl5Sd5SCVndEAxnv-G/pub?gid=0&single=true&output=csv";

const $ = (id) => document.getElementById(id);
const downloadBtn = $("downloadBtn");
const status = $("status");
const reviewDialog = $("reviewDialog");
const reviewAverage = $("reviewAverage");
const reviewCount = $("reviewCount");
const reviewStatus = $("reviewStatus");
const reviewList = $("reviewList");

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

function parseCSV(csv) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < csv.length; i += 1) {
    const character = csv[i];

    if (inQuotes) {
      if (character === '"' && csv[i + 1] === '"') {
        field += '"';
        i += 1;
      } else if (character === '"') {
        inQuotes = false;
      } else {
        field += character;
      }
    } else if (character === '"' && field.length === 0) {
      inQuotes = true;
    } else if (character === ",") {
      row.push(field);
      field = "";
    } else if (character === "\n" || character === "\r") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
      if (character === "\r" && csv[i + 1] === "\n") i += 1;
    } else {
      field += character;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows;
}

function maskEmail(value) {
  const email = value.trim();
  const atIndex = email.lastIndexOf("@");
  if (atIndex < 1 || atIndex === email.length - 1) return "Anonymous reviewer";

  const username = email.slice(0, atIndex);
  const domain = email.slice(atIndex + 1);
  return `${username.slice(0, Math.min(3, username.length))}***@${domain}`;
}

function createReviewCard(review) {
  const card = document.createElement("article");
  card.className = "review-card";

  const header = document.createElement("div");
  header.className = "review-card-header";

  const stars = document.createElement("span");
  stars.className = "review-stars";
  stars.setAttribute("role", "img");
  stars.setAttribute("aria-label", `${review.stars} out of 5 stars`);
  stars.textContent = `${"★".repeat(review.stars)}${"☆".repeat(5 - review.stars)}`;
  header.appendChild(stars);

  if (review.pinned) {
    const badge = document.createElement("span");
    badge.className = "review-pin";
    badge.textContent = "Pinned Review";
    header.appendChild(badge);
  }

  const author = document.createElement("span");
  author.className = "review-author";
  author.textContent = maskEmail(review.email);

  const feedback = document.createElement("p");
  feedback.className = "review-feedback";
  feedback.textContent = review.feedback;

  card.append(header, author, feedback);
  return card;
}

async function loadReviews() {
  try {
    const response = await fetch(GOOGLE_SHEET_CSV_URL);
    if (!response.ok) throw new Error(`Request failed with status ${response.status}`);

    const rows = parseCSV(await response.text());
    if (rows.length === 0) throw new Error("The published sheet is empty.");

    const headers = rows.shift().map((header) =>
      header.replace(/^\uFEFF/, "").trim().toLowerCase()
    );
    const requiredHeaders = ["timestamp", "email id", "stars", "feedback", "approved", "pinned"];
    const columns = {};
    for (const header of requiredHeaders) {
      columns[header] = headers.indexOf(header);
      if (columns[header] === -1) throw new Error(`Missing CSV column: ${header}`);
    }

    const reviews = rows
      .map((values, index) => {
        const get = (column) => (values[columns[column]] || "").trim();
        const stars = Number(get("stars"));
        const timestamp = Date.parse(get("timestamp"));
        return {
          approved: get("approved").toLowerCase() === "true",
          email: get("email id"),
          feedback: get("feedback"),
          stars,
          pinned: get("pinned").toLowerCase() === "true",
          timestamp: Number.isNaN(timestamp) ? Number.NEGATIVE_INFINITY : timestamp,
          index
        };
      })
      .filter((review) =>
        review.approved &&
        Number.isInteger(review.stars) &&
        review.stars >= 1 &&
        review.stars <= 5 &&
        review.feedback.length > 0
      )
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        if (a.timestamp !== b.timestamp) return b.timestamp > a.timestamp ? 1 : -1;
        return a.index - b.index;
      });

    const total = reviews.reduce((sum, review) => sum + review.stars, 0);
    reviewAverage.textContent = reviews.length
      ? `${(total / reviews.length).toFixed(1)} ★`
      : "— ★";
    reviewCount.textContent = `Based on ${reviews.length} review${reviews.length === 1 ? "" : "s"}`;
    reviewList.replaceChildren(...reviews.map(createReviewCard));
    reviewStatus.textContent = reviews.length ? "" : "No approved reviews yet. Check back soon.";
  } catch (error) {
    console.error("Could not load reviews:", error);
    reviewAverage.textContent = "— ★";
    reviewCount.textContent = "Reviews unavailable";
    reviewStatus.classList.add("review-error");
    reviewStatus.textContent = "Reviews could not be loaded right now. Please try again later.";
  } finally {
    reviewList.setAttribute("aria-busy", "false");
  }
}

loadReviews();
