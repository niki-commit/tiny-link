import { UAParser } from "ua-parser-js";

// Parse a user-agent string and return { deviceType, browserUsed, os }.
export function parseUA(uaString) {
  if (!uaString) return { deviceType: "", browserUsed: "", os: "" };

  const parser = new UAParser(uaString);
  const device = parser.getDevice(); // { vendor, model, type }
  const os = parser.getOS(); // { name, version }
  const browser = parser.getBrowser(); // { name, version, major, type }

  let deviceType = device?.type || null;
  if (!deviceType) deviceType = "desktop";
  else if (deviceType === "mobile") deviceType = "mobile";
  else if (deviceType === "tablet") deviceType = "tablet";
  else deviceType = "other";

  const browserName = browser?.name || null;
  const osName = os?.name || null;

  return {
    deviceType,
    browserUsed: browserName ? String(browserName).slice(0, 64) : "",
    os: osName ? String(osName).slice(0, 64) : "",
  };
}
