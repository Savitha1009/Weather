/* ==========================================================================
   SKYLINE WEATHER UNIT TESTS
   Validates the parsing logic, descriptors, date formatters, and weather mappings.
   ========================================================================== */

let getWeatherDataDescriptor, formatLocalTime, getDayOfWeek, getWindDirection;

if (typeof require !== 'undefined') {
  const core = require('./app.js');
  getWeatherDataDescriptor = core.getWeatherDataDescriptor;
  formatLocalTime = core.formatLocalTime;
  getDayOfWeek = core.getDayOfWeek;
  getWindDirection = core.getWindDirection;
} else {
  // In the browser, grab functions from window/global
  getWeatherDataDescriptor = window.getWeatherDataDescriptor;
  formatLocalTime = window.formatLocalTime;
  getDayOfWeek = window.getDayOfWeek;
  getWindDirection = window.getWindDirection;
}

let assertionsPassed = 0;
let assertionsFailed = 0;
const testResults = [];

function assert(condition, message) {
  if (condition) {
    assertionsPassed++;
    const msg = `✅ PASS: ${message}`;
    console.log(msg);
    testResults.push({ status: 'pass', message });
  } else {
    assertionsFailed++;
    const msg = `❌ FAIL: ${message}`;
    console.error(msg);
    testResults.push({ status: 'fail', message });
  }
}

console.log("=== RUNNING SKYLINE WEATHER CORE TESTS ===\n");

// 1. Test getWeatherDataDescriptor
try {
  // Test Sunny Day
  const descSunny = getWeatherDataDescriptor(0, 1);
  assert(descSunny.theme === 'sunny', "WMO 0 is sunny theme");
  assert(descSunny.label === 'Clear sky', "WMO 0 has 'Clear sky' label");
  assert(descSunny.icon === 'clear-day', "WMO 0 has 'clear-day' icon during day");

  // Test Night Override for Sunny code
  const descNight = getWeatherDataDescriptor(0, 0);
  assert(descNight.theme === 'night', "WMO 0 is night theme at night");
  assert(descNight.icon === 'clear-night', "WMO 0 has 'clear-night' icon at night");

  // Test Cloudy
  const descCloudy = getWeatherDataDescriptor(3, 1);
  assert(descCloudy.theme === 'cloudy', "WMO 3 is cloudy theme");
  assert(descCloudy.label === 'Overcast', "WMO 3 has 'Overcast' label");

  // Test Rain
  const descRain = getWeatherDataDescriptor(63, 1);
  assert(descRain.theme === 'rainy', "WMO 63 is rainy theme");
  assert(descRain.icon === 'rain', "WMO 63 has 'rain' icon");

  // Test Unknown/Invalid WMO
  const descUnknown = getWeatherDataDescriptor(9999, 1);
  assert(descUnknown.label === 'Unknown conditions', "Invalid code yields fallback text");
  assert(descUnknown.icon === 'clear-day', "Invalid code yields fallback icon");
} catch (e) {
  assertionsFailed++;
  console.error("Crash during getWeatherDataDescriptor tests:", e);
  testResults.push({ status: 'error', message: `Crash during getWeatherDataDescriptor: ${e.message}` });
}

// 2. Test formatLocalTime
try {
  const formatted = formatLocalTime("2026-06-20T16:05");
  assert(formatted.includes("4:05 PM"), "Time parsed and formatted in 12-hour AM/PM format");
  assert(formatted.includes("Saturday") || formatted.includes("Sat"), "Date formats day name");
  assert(formatted.includes("Jun") || formatted.includes("June"), "Date formats month name");

  const invalidTime = formatLocalTime("invalid-date-string");
  assert(invalidTime === "invalid-date-string", "Invalid format returns source string gracefully");
} catch (e) {
  assertionsFailed++;
  console.error("Crash during formatLocalTime tests:", e);
  testResults.push({ status: 'error', message: `Crash during formatLocalTime: ${e.message}` });
}

// 3. Test getWindDirection
try {
  assert(getWindDirection(0) === 'N', "0 degrees is North");
  assert(getWindDirection(360) === 'N', "360 degrees is North");
  assert(getWindDirection(90) === 'E', "90 degrees is East");
  assert(getWindDirection(180) === 'S', "180 degrees is South");
  assert(getWindDirection(270) === 'W', "270 degrees is West");
  assert(getWindDirection(45) === 'NE', "45 degrees is North-East");
  assert(getWindDirection(225) === 'SW', "225 degrees is South-West");
} catch (e) {
  assertionsFailed++;
  console.error("Crash during getWindDirection tests:", e);
  testResults.push({ status: 'error', message: `Crash during getWindDirection: ${e.message}` });
}

// 4. Test getDayOfWeek
try {
  // Test a future date which will not match "Today" to ensure standard conversion
  const formattedDay = getDayOfWeek("2026-06-21"); // June 21, 2026 was a Sunday
  assert(formattedDay === 'Sun', "2026-06-21 translates to Sun");
} catch (e) {
  assertionsFailed++;
  console.error("Crash during getDayOfWeek tests:", e);
  testResults.push({ status: 'error', message: `Crash during getDayOfWeek: ${e.message}` });
}

console.log("\n=== TEST EXECUTION COMPLETED ===");
console.log(`Passed: ${assertionsPassed}`);
console.log(`Failed: ${assertionsFailed}`);

// Export results for window context in browser
if (typeof window !== 'undefined') {
  window.testResults = testResults;
  window.assertionsPassed = assertionsPassed;
  window.assertionsFailed = assertionsFailed;
}

if (typeof process !== 'undefined' && process.exit) {
  if (assertionsFailed > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

