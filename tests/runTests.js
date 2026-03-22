import assertModule from "assert";
import {
  buildVehicleDirectory,
  normalizeVehicleNumber,
  parseGoogleVisualizationResponse,
  searchVehicles,
} from "../src/vehicleDirectory.js";

const assert = assertModule.strict;
const tests = [];

function test(name, fn) {
  tests.push({ name, fn });
}

test("normalizes vehicle numbers by removing spaces and punctuation", () => {
  assert.equal(normalizeVehicleNumber("gj 27-cm 0227"), "GJ27CM0227");
});

test("parses the Google visualization wrapper payload", () => {
  const response = parseGoogleVisualizationResponse(`
    /*O_o*/
    google.visualization.Query.setResponse({"table":{"rows":[]}})
  `);

  assert.deepEqual(response, { table: { rows: [] } });
});

test("inherits floor labels and expands vehicle columns into directory entries", () => {
  const directory = buildVehicleDirectory({
    table: {
      rows: [
        {
          c: [
            { v: "8th Floor" },
            { v: "B 801" },
            { v: "Resident One" },
            { v: 9898020539, f: "9898020539" },
            { v: "-" },
            { v: "GJ 01 UW 7906" },
            { v: "-" },
            { v: "-" },
          ],
        },
        {
          c: [
            null,
            { v: "B 802" },
            { v: "Resident Two" },
            { v: 7874413240, f: "7874413240" },
            { v: "GJ 09 BM 7706" },
            { v: "GJ 01 BG 4486" },
            { v: "GJ 23 DB 7384" },
            { v: "GJ 17 AN 9189" },
          ],
        },
      ],
    },
  });

  assert.equal(directory.length, 5);
  assert.equal(directory[1].floor, "8th Floor");
  assert.equal(directory[1].flatNumber, "B 802");
  assert.equal(directory[1].mobileNumber, "7874413240");
});

test("searches with partial and case-insensitive vehicle numbers", () => {
  const directory = [
    {
      vehicleNumber: "GJ 27 CM 0227",
      normalizedVehicleNumber: "GJ27CM0227",
    },
    {
      vehicleNumber: "MH 15 EB 4970",
      normalizedVehicleNumber: "MH15EB4970",
    },
  ];

  const matches = searchVehicles(directory, "cm022");
  assert.equal(matches.length, 1);
  assert.equal(matches[0].vehicleNumber, "GJ 27 CM 0227");
});

let passed = 0;

for (const entry of tests) {
  try {
    entry.fn();
    passed += 1;
    console.log(`PASS ${entry.name}`);
  } catch (error) {
    console.error(`FAIL ${entry.name}`);
    console.error(error.stack || error.message);
    process.exitCode = 1;
  }
}

console.log(`\n${passed}/${tests.length} tests passed`);
if (passed !== tests.length) {
  process.exit(1);
}
