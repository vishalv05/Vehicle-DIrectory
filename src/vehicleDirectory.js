export const SHEET_ID = "1-1bf99ifJZOCwEM3h0IgPHlE5T_cdijHA8k6OiB8KYM";
export const SHEET_URL = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:json`;

export function normalizeVehicleNumber(value) {
  return String(value ?? "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
}

export function parseGoogleVisualizationResponse(text) {
  const prefix = "google.visualization.Query.setResponse(";
  const trimmed = text.trim();
  const start = trimmed.indexOf(prefix);
  const end = trimmed.lastIndexOf(")");
  if (start === -1 || end === -1 || end <= start) {
    throw new Error("Unexpected Google Sheets response format.");
  }

  const jsonText = trimmed.slice(start + prefix.length, end);
  return JSON.parse(jsonText);
}

export function buildVehicleDirectory(googleResponse) {
  const rows = googleResponse?.table?.rows ?? [];
  const directory = [];
  let currentFloor = "";

  for (const row of rows) {
    const cells = row.c ?? [];
    const floor = cellValue(cells[0]);
    if (floor) {
      currentFloor = floor;
    }

    const flatNumber = cellValue(cells[1]);
    const residentName = cellValue(cells[2]) || "Resident name not listed";
    const mobileNumber = cellFormattedValue(cells[3]);

    const vehicleColumns = [
      { type: "Car", value: cellValue(cells[4]) },
      { type: "Two-wheeler", value: cellValue(cells[5]) },
      { type: "Two-wheeler", value: cellValue(cells[6]) },
      { type: "Two-wheeler", value: cellValue(cells[7]) },
    ];

    for (const vehicle of vehicleColumns) {
      const number = vehicle.value?.trim();
      if (!number || number === "-") {
        continue;
      }

      directory.push({
        floor: currentFloor || "Floor not listed",
        flatNumber: flatNumber || "Flat not listed",
        residentName,
        mobileNumber: mobileNumber || "Not listed",
        vehicleNumber: number,
        normalizedVehicleNumber: normalizeVehicleNumber(number),
        vehicleType: vehicle.type,
      });
    }
  }

  return directory;
}

export function searchVehicles(directory, query) {
  const normalizedQuery = normalizeVehicleNumber(query);
  if (!normalizedQuery) {
    return [];
  }

  return directory.filter((entry) =>
    entry.normalizedVehicleNumber.includes(normalizedQuery),
  );
}

function cellValue(cell) {
  return cell?.v == null ? "" : String(cell.v).trim();
}

function cellFormattedValue(cell) {
  if (cell?.f) {
    return String(cell.f).trim();
  }
  return cellValue(cell);
}
