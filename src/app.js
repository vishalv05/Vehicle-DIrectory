import {
  SHEET_URL,
  buildVehicleDirectory,
  parseGoogleVisualizationResponse,
  searchVehicles,
} from "./vehicleDirectory.js";

const searchInput = document.querySelector("#vehicle-search");
const clearButton = document.querySelector("#clear-search");
const resultsEl = document.querySelector("#results");
const statusEl = document.querySelector("#directory-status");
const matchCountEl = document.querySelector("#match-count");

let vehicleDirectory = [];

init().catch((error) => {
  renderError(error);
});

async function init() {
  bindEvents();
  vehicleDirectory = await loadVehicleDirectory();
  statusEl.textContent = `Loaded ${vehicleDirectory.length} vehicles from the spreadsheet.`;
  renderEmptyState(
    "Start typing a vehicle number",
    "Matching vehicles will appear here with resident and flat details.",
  );
}

function bindEvents() {
  searchInput.addEventListener("input", () => {
    const query = searchInput.value;
    const matches = searchVehicles(vehicleDirectory, query);
    renderMatches(query, matches);
  });

  clearButton.addEventListener("click", () => {
    searchInput.value = "";
    searchInput.focus();
    renderEmptyState(
      "Start typing a vehicle number",
      "Matching vehicles will appear here with resident and flat details.",
    );
    updateMatchCount(0);
  });
}

async function loadVehicleDirectory() {
  const response = await fetch(SHEET_URL);
  if (!response.ok) {
    throw new Error(`Could not load Google Sheet (${response.status}).`);
  }

  const text = await response.text();
  const payload = parseGoogleVisualizationResponse(text);
  return buildVehicleDirectory(payload);
}

function renderMatches(query, matches) {
  if (!query.trim()) {
    renderEmptyState(
      "Start typing a vehicle number",
      "Matching vehicles will appear here with resident and flat details.",
    );
    updateMatchCount(0);
    return;
  }

  if (matches.length === 0) {
    renderEmptyState(
      "No vehicles found",
      "Try a different format or a partial number. Spaces and letter case are ignored.",
    );
    updateMatchCount(0);
    return;
  }

  resultsEl.innerHTML = matches.map(createResultCard).join("");
  updateMatchCount(matches.length);
}

function renderEmptyState(title, body) {
  resultsEl.innerHTML = `
    <article class="empty-state">
      <h3>${escapeHtml(title)}</h3>
      <p>${escapeHtml(body)}</p>
    </article>
  `;
}

function renderError(error) {
  const message = error instanceof Error ? error.message : "Unknown error";
  statusEl.textContent = "Could not load the vehicle directory.";
  renderEmptyState(
    "Spreadsheet unavailable",
    `${message} Please make sure the Google Sheet is shared for public viewing.`,
  );
  updateMatchCount(0);
}

function createResultCard(entry) {
  return `
    <article class="result-card">
      <div class="result-top">
        <h3 class="vehicle-number">${escapeHtml(entry.vehicleNumber)}</h3>
        <span class="vehicle-type">${escapeHtml(entry.vehicleType)}</span>
      </div>
      <p class="vehicle-meta"><strong>Floor:</strong> ${escapeHtml(entry.floor)} | <strong>Flat:</strong> ${escapeHtml(entry.flatNumber)}</p>
      <h4 class="resident-name">${escapeHtml(entry.residentName)}</h4>
      <p class="resident-meta"><strong>Mobile:</strong> ${escapeHtml(entry.mobileNumber)}</p>
    </article>
  `;
}

function updateMatchCount(count) {
  matchCountEl.textContent = `${count} ${count === 1 ? "match" : "matches"}`;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
