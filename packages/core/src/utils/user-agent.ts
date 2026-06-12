export interface DeviceInfo {
  type: "mobile" | "tablet" | "desktop" | "unknown";
  os: string;
  browser: string;
  userAgent: string;
  browserVersion?: string;
  osVersion?: string;
}

type DeviceType = DeviceInfo["type"];

type Match = {
  name: string;
  version?: string;
};

const WINDOWS_VERSION_MAP: Record<string, string> = {
  "10.0": "10", // Windows 10 or 11 share 10.0; UA cannot reliably disambiguate
  "6.4": "10",
  "6.3": "8.1",
  "6.2": "8",
  "6.1": "7",
  "6.0": "Vista",
  "5.1": "XP",
};

const BROWSER_PATTERNS: {
  name: string;
  includes?: string[];
  regex: RegExp;
}[] = [
  {
    name: "Edge",
    includes: ["Edg", "EdgiOS", "EdgA"],
    regex: /(?:Edg|EdgiOS|EdgA)\/([\d.]+)/,
  },
  { name: "Opera", includes: ["OPR"], regex: /OPR\/([\d.]+)/ },
  {
    name: "Samsung Internet",
    includes: ["SamsungBrowser"],
    regex: /SamsungBrowser\/([\d.]+)/,
  },
  {
    name: "UC Browser",
    includes: ["UCBrowser", "UBrowser"],
    regex: /(?:UCBrowser|UBrowser)\/([\d.]+)/,
  },
  { name: "Yandex", includes: ["YaBrowser"], regex: /YaBrowser\/([\d.]+)/ },
  { name: "Vivaldi", includes: ["Vivaldi"], regex: /Vivaldi\/([\d.]+)/ },
  {
    name: "DuckDuckGo",
    includes: ["DuckDuckGo"],
    regex: /DuckDuckGo\/([\d.]+)/,
  },
  {
    name: "Firefox",
    includes: ["Firefox", "FxiOS"],
    regex: /(?:Firefox|FxiOS)\/([\d.]+)/,
  },
  { name: "Chromium", includes: ["Chromium"], regex: /Chromium\/([\d.]+)/ },
  {
    name: "Chrome",
    includes: ["Chrome", "CriOS"],
    regex: /(?:Chrome|CriOS)\/([\d.]+)/,
  },
  {
    name: "Safari",
    includes: ["Safari"],
    regex: /Version\/([\d.]+).*Safari/,
  },
  { name: "IE", includes: ["MSIE"], regex: /MSIE ([\d.]+)/ },
  { name: "IE", includes: ["Trident"], regex: /Trident\/.*rv:([\d.]+)/ },
];

export function getDeviceInfo(ua: string): DeviceInfo {
  const os = detectOS(ua);
  const browser = detectBrowser(ua);
  const type = detectDeviceType(ua);

  const info: DeviceInfo = {
    type,
    os: os.name,
    browser: browser.name,
    userAgent: ua,
  };

  if (browser.version) info.browserVersion = browser.version;
  if (os.version) info.osVersion = os.version;

  return info;
}

function detectBrowser(ua: string): Match {
  let i = 0;
  const len = BROWSER_PATTERNS.length;

  while (i < len) {
    const p = BROWSER_PATTERNS[i];

    let quick = true;
    if (p?.includes && p.includes.length > 0) {
      quick = false;
      let j = 0;
      const ilen = p.includes.length;
      while (j < ilen) {
        if (ua.indexOf(p.includes[j]!) !== -1) {
          quick = true;
          break;
        }
        j += 1;
      }
    }

    if (quick) {
      const m = p?.regex.exec(ua);
      if (m) {
        return { name: p?.name || "", version: m[1] };
      }
    }

    i += 1;
  }

  return { name: "Unknown" };
}

function detectOS(ua: string): Match {
  // iOS
  if (
    ua.indexOf("iPhone") !== -1 ||
    ua.indexOf("iPad") !== -1 ||
    ua.indexOf("iPod") !== -1
  ) {
    const m =
      /OS ([\d_]+)/.exec(ua) || /CPU(?: iPhone)? OS ([\d_]+)/.exec(ua) || null;
    if (m) return { name: "iOS", version: m[1]?.replace(/_/g, ".") };
    return { name: "iOS" };
  }

  // Android
  if (ua.indexOf("Android") !== -1) {
    const m = /Android ([\d.]+)/.exec(ua);
    if (m) return { name: "Android", version: m[1] };
    return { name: "Android" };
  }

  // Windows
  if (ua.indexOf("Windows NT") !== -1) {
    const m = /Windows NT ([\d.]+)/.exec(ua);
    if (m) {
      const raw = m[1]!;
      const mapped = WINDOWS_VERSION_MAP[raw] || raw;
      return { name: "Windows", version: mapped };
    }
    return { name: "Windows" };
  }

  // Chrome OS
  if (ua.indexOf("CrOS") !== -1) {
    const m = /CrOS [^ ]+ ([\d.]+)/.exec(ua);
    if (m) return { name: "Chrome OS", version: m[1] };
    return { name: "Chrome OS" };
  }

  // macOS
  if (ua.indexOf("Mac OS X") !== -1 || ua.indexOf("Macintosh") !== -1) {
    const m = /Mac OS X ([\d_]+)/.exec(ua);
    if (m) return { name: "macOS", version: m[1]?.replace(/_/g, ".") };
    return { name: "macOS" };
  }

  // KaiOS
  if (ua.indexOf("KaiOS") !== -1) {
    const m = /KaiOS\/([\d.]+)/.exec(ua);
    if (m) return { name: "KaiOS", version: m[1] };
    return { name: "KaiOS" };
  }

  // Linux (keep after Android)
  if (ua.indexOf("Linux") !== -1 || ua.indexOf("X11") !== -1) {
    return { name: "Linux" };
  }

  return { name: "Unknown" };
}

function detectDeviceType(ua: string): DeviceType {
  const hasAndroid = ua.indexOf("Android") !== -1;
  const hasMobile = ua.indexOf("Mobile") !== -1 || ua.indexOf("Mobi") !== -1;

  if (ua.indexOf("iPad") !== -1) return "tablet";
  if (hasAndroid && !hasMobile) return "tablet";
  if (ua.indexOf("Tablet") !== -1) return "tablet";
  if (ua.indexOf("Silk") !== -1 && ua.indexOf("Android") !== -1)
    return "tablet";

  if (ua.indexOf("iPhone") !== -1 || ua.indexOf("iPod") !== -1) return "mobile";
  if (hasAndroid && hasMobile) return "mobile";
  if (ua.indexOf("Windows Phone") !== -1) return "mobile";
  if (ua.indexOf("Phone") !== -1 && ua.indexOf("Windows") !== -1)
    return "mobile";

  if (
    (ua.indexOf("Macintosh") !== -1 ||
      ua.indexOf("Windows NT") !== -1 ||
      ua.indexOf("X11") !== -1 ||
      ua.indexOf("CrOS") !== -1 ||
      ua.indexOf("Linux") !== -1) &&
    ua.indexOf("Android") === -1
  ) {
    return "desktop";
  }

  return "unknown";
}
