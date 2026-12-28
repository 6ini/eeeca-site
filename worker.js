import html from "./index.html";
import logoB64 from "./logo.b64";

const CHANNEL_ID = "UCGY7Hgr-RK6ya4HQgS5T3Dw";
const UPLOADS_PLAYLIST_ID = "UUGY7Hgr-RK6ya4HQgS5T3Dw";
const logoBytes = Uint8Array.from(atob(logoB64), c => c.charCodeAt(0));

const MONTHS = {
  jan: 1, january: 1, feb: 2, february: 2, mar: 3, march: 3,
  apr: 4, april: 4, may: 5, jun: 6, june: 6, jul: 7, july: 7,
  aug: 8, august: 8, sep: 9, sept: 9, september: 9,
  oct: 10, october: 10, nov: 11, november: 11, dec: 12, december: 12
};
const DAYS_EN = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
const MONS_EN = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const WEEKDAY_MAP = { sunday: 0, monday: 1, tuesday: 2, wednesday: 3, thursday: 4, friday: 5, saturday: 6 };

const FALLBACK_VIDEOS = [
  { id: "PpeGf63CmnA", cat: "worship", iso: "2026-12-27", dow: 0, date: "SUN · DEC 27, 2026", title: "EEEC Atlanta Christmas Worship Sunday 12/27/2026", desc: "" },
  { id: "54gVf81r9ns", cat: "worship", iso: "2026-12-27", dow: 0, date: "SUN · DEC 27, 2026", title: "EEEC Atlanta Christmas Worship Sunday 12/27/2026", desc: "" },
  { id: "vUW3kXhnGik", cat: "worship", iso: "2026-12-25", dow: 5, date: "FRI · DEC 25, 2026", title: "EEEC Atlanta Christmas Worship Friday 12/25/2026", desc: "" },
  { id: "NsCejLAcYUU", cat: "conference", iso: "2026-12-20", dow: 0, date: "SUN · DEC 20, 2026", title: "EEEC Atlanta Conference Sunday 12/20/2026", desc: "" },
  { id: "wD3IIwstqv4", cat: "conference", iso: "2026-12-20", dow: 0, date: "SUN · DEC 20, 2026", title: "EEEC Atlanta Conference Sunday 12/20/2026", desc: "" },
  { id: "Io79ZHPdOXk", cat: "conference", iso: "2026-12-19", dow: 6, date: "SAT · DEC 19, 2026", title: "EEEC Atlanta Conference Saturday 12/19/2026", desc: "" },
  { id: "AKriT9TFJVw", cat: "conference", iso: "2026-12-18", dow: 5, date: "FRI · DEC 18, 2026", title: "EEEC Atlanta Conference Friday 12/18/2026", desc: "" },
  { id: "KHBst4NeRtA", cat: "conference", iso: "2026-12-18", dow: 5, date: "FRI · DEC 18, 2026", title: "EEEC Atlanta Conference Friday 12/18/2026", desc: "" },
  { id: "a_L7Mn3zNfo", cat: "sunday", iso: "2026-12-06", dow: 0, date: "SUN · DEC 06, 2026", title: "EEEC Atlanta Sunday Service 12/06/2026", desc: "" },
  { id: "DBzNCnC8i5c", cat: "sunday", iso: "2026-12-06", dow: 0, date: "SUN · DEC 06, 2026", title: "EEEC Atlanta Sunday Service 12/06/2026", desc: "" },
  { id: "OTpR4PyrRbs", cat: "sunday", iso: "2026-11-22", dow: 0, date: "SUN · NOV 22, 2026", title: "EEEC Atlanta Sunday Service 11/22/2026", desc: "" },
  { id: "tuveC3MyBsU", cat: "sunday", iso: "2026-11-15", dow: 0, date: "SUN · NOV 15, 2026", title: "EEEC Atlanta Sunday Service 11/15/2026", desc: "" },
  { id: "irzlxZ6hCdY", cat: "sunday", iso: "2026-11-08", dow: 0, date: "SUN · NOV 08, 2026", title: "EEEC Atlanta Sunday Service 11/08/2026", desc: "" },
  { id: "8CXaIvZrJUc", cat: "sunday", iso: "2026-11-08", dow: 0, date: "SUN · NOV 08, 2026", title: "EEEC Atlanta Sunday Service 11/08/2026", desc: "" },
  { id: "54Qs9zukYNI", cat: "worship", iso: "2026-10-31", dow: 6, date: "SAT · OCT 31, 2026", title: "ጌታ ልመጣ ቀርበዋል | @EEEC_ATLANTA | Choir/singer/Preacher", desc: "" }
];

function decodeXml(s) {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));
}

function classify(title, desc) {
  const lower = (title + " " + desc).toLowerCase();
  if (lower.includes("conference")) return "conference";
  if (lower.includes("mezmur") || lower.includes("worship") || lower.includes("choir") || lower.includes("singer")) return "worship";
  return "sunday";
}

function isValidYmd(y, m, d) {
  if (y < 2015 || y > 2035 || m < 1 || m > 12 || d < 1 || d > 31) return false;
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

function parseDateFromText(text) {
  if (!text) return null;
  let m = text.match(/(?:^|[^\d])(0?[1-9]|1[0-2])[\/\-](0?[1-9]|[12]\d|3[01])[\/\-](20\d{2})(?:[^\d]|$)/);
  if (m) {
    const mo = Number(m[1]), da = Number(m[2]), yr = Number(m[3]);
    if (isValidYmd(yr, mo, da)) return { y: yr, m: mo, d: da };
  }
  m = text.match(/(?:^|[^\d])(20\d{2})[\/\-](0?[1-9]|1[0-2])[\/\-](0?[1-9]|[12]\d|3[01])(?:[^\d]|$)/);
  if (m) {
    const yr = Number(m[1]), mo = Number(m[2]), da = Number(m[3]);
    if (isValidYmd(yr, mo, da)) return { y: yr, m: mo, d: da };
  }
  m = text.match(/\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(20\d{2})\b/i);
  if (m) {
    const mo = MONTHS[m[1].toLowerCase()], da = Number(m[2]), yr = Number(m[3]);
    if (mo && isValidYmd(yr, mo, da)) return { y: yr, m: mo, d: da };
  }
  m = text.match(/\b(\d{1,2})(?:st|nd|rd|th)?\s+(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\.?,?\s+(20\d{2})\b/i);
  if (m) {
    const da = Number(m[1]), mo = MONTHS[m[2].toLowerCase()], yr = Number(m[3]);
    if (mo && isValidYmd(yr, mo, da)) return { y: yr, m: mo, d: da };
  }
  return null;
}

function ymdFromPublishedNY(isoStr, title) {
  const dt = new Date(isoStr);
  if (isNaN(dt.getTime())) return null;
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(dt);
  const map = Object.fromEntries(parts.map(p => [p.type, p.value]));
  let y = Number(map.year), m = Number(map.month), d = Number(map.day);
  const titleDayM = (title || "").toLowerCase().match(/\b(sunday|monday|tuesday|wednesday|thursday|friday|saturday)\b/);
  if (titleDayM) {
    const wantedDow = WEEKDAY_MAP[titleDayM[1]];
    const cur = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
    if (cur.getUTCDay() !== wantedDow) {
      const prev = new Date(cur.getTime() - 86400000);
      if (prev.getUTCDay() === wantedDow) {
        y = prev.getUTCFullYear();
        m = prev.getUTCMonth() + 1;
        d = prev.getUTCDate();
      }
    }
  }
  return { y, m, d };
}

function buildDateInfo(title, rawDesc, publishedIso) {
  let ymd = parseDateFromText(title);
  let source = "title";
  if (!ymd) {
    ymd = parseDateFromText(rawDesc);
    source = "description";
  }
  if (!ymd && publishedIso) {
    ymd = ymdFromPublishedNY(publishedIso, title);
    source = "published";
  }
  if (!ymd) return { iso: "", dow: -1, date: "", dateSource: "none" };
  const noon = new Date(Date.UTC(ymd.y, ymd.m - 1, ymd.d, 12, 0, 0));
  const dow = noon.getUTCDay();
  const iso = `${ymd.y}-${String(ymd.m).padStart(2, "0")}-${String(ymd.d).padStart(2, "0")}`;
  const date = `${DAYS_EN[dow]} · ${MONS_EN[ymd.m - 1]} ${String(ymd.d).padStart(2, "0")}, ${ymd.y}`;
  return { iso, dow, date, dateSource: source };
}

function cleanDescription(rawDesc) {
  if (!rawDesc) return "";
  const lines = rawDesc
    .replace(/\r/g, "")
    .split("\n")
    .map(l => l.trim())
    .filter(l => {
      if (!l) return false;
      const withoutTags = l.replace(/#[\w\u1200-\u137F]+/g, "").trim();
      return withoutTags.length > 0;
    });
  const joined = lines.join(" · ").replace(/\s+/g, " ").trim();
  return joined.length > 260 ? joined.slice(0, 257).trim() + "..." : joined;
}

function parseFeedXml(xml) {
  const entries = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)];
  const videos = [];
  for (const m of entries) {
    const block = m[1];
    const idM = block.match(/<yt:videoId>([^<]+)<\/yt:videoId>/);
    const titleM = block.match(/<title>([^<]+)<\/title>/);
    const pubM = block.match(/<published>([^<]+)<\/published>/);
    const descM = block.match(/<media:description>([\s\S]*?)<\/media:description>/);
    if (!idM || !titleM) continue;
    const title = decodeXml(titleM[1].trim()).replace(/\s+/g, " ");
    const rawDesc = descM ? decodeXml(descM[1].trim()) : "";
    const pubIso = pubM ? pubM[1].trim() : "";
    const dInfo = buildDateInfo(title, rawDesc, pubIso);
    videos.push({
      id: idM[1].trim(),
      title,
      desc: cleanDescription(rawDesc),
      cat: classify(title, rawDesc),
      iso: dInfo.iso,
      dow: dInfo.dow,
      date: dInfo.date,
      dateSource: dInfo.dateSource
    });
  }
  return videos
    .map((v, i) => ({ v, i }))
    .sort((a, b) => {
      if (a.v.iso !== b.v.iso) return b.v.iso.localeCompare(a.v.iso);
      return a.i - b.i;
    })
    .map(x => x.v);
}

async function fetchRssFromYouTube() {
  const urls = [
    "https://www.youtube.com/feeds/videos.xml?channel_id=" + CHANNEL_ID,
    "https://www.youtube.com/feeds/videos.xml?playlist_id=" + UPLOADS_PLAYLIST_ID
  ];
  for (const u of urls) {
    try {
      const res = await fetch(u, {
        cf: { cacheTtl: 1800, cacheEverything: true },
        headers: {
          "accept": "application/atom+xml,application/xml;q=0.9,*/*;q=0.8",
          "user-agent": "Mozilla/5.0 (compatible; EEECA/2.0)"
        }
      });
      if (res.ok) {
        const xml = await res.text();
        if (xml.includes("<entry>")) {
          const videos = parseFeedXml(xml);
          if (videos.length > 0) return videos;
        }
      }
    } catch (_) {}
  }
  return null;
}

async function handleVideos(request, ctx) {
  const cache = caches.default;
  const cacheKey = new Request(new URL("/__cache/videos_v2.json", request.url).toString());
  const videos = await fetchRssFromYouTube();

  if (videos && videos.length > 0) {
    const payload = JSON.stringify({ channelId: CHANNEL_ID, source: "youtube_live", count: videos.length, videos });
    const liveRes = new Response(payload, {
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "public, max-age=900",
        "access-control-allow-origin": "*"
      }
    });
    const backupRes = new Response(payload, {
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "public, max-age=86400"
      }
    });
    ctx.waitUntil(cache.put(cacheKey, backupRes));
    return liveRes;
  }

  const cached = await cache.match(cacheKey);
  if (cached) {
    const data = await cached.json();
    return Response.json({ ...data, source: "youtube_cached" }, {
      headers: { "cache-control": "public, max-age=180", "access-control-allow-origin": "*" }
    });
  }

  return Response.json({
    channelId: CHANNEL_ID,
    source: "verified_fallback",
    count: FALLBACK_VIDEOS.length,
    videos: FALLBACK_VIDEOS
  }, {
    headers: { "cache-control": "public, max-age=180", "access-control-allow-origin": "*" }
  });
}

function getGivingConfig(env) {
  const pk = String(env?.STRIPE_PUBLISHABLE_KEY || "").trim();
  const hasSk = Boolean(String(env?.STRIPE_SECRET_KEY || "").trim());
  const stripeReady = Boolean(pk && pk.startsWith("pk_"));
  const mode = stripeReady ? (pk.startsWith("pk_live_") ? "live" : "test") : "mock";
  return {
    provider: "stripe",
    stripeReady,
    stripeHasSecret: hasSk,
    stripeMode: mode,
    stripePublishableKey: stripeReady ? pk : "",
    zelleEmail: String(env?.ZELLE_EMAIL || "info@eeeca.org").trim(),
    zelleName: String(env?.ZELLE_NAME || "Ebenezer Ethiopian Evangelical Church Atlanta").trim(),
    zelleQrUrl: String(env?.ZELLE_QR_URL || "").trim()
  };
}

async function stripeApi(secretKey, method, path, params) {
  const isGet = method === "GET";
  const url = "https://api.stripe.com/v1" + path + (isGet && params ? "?" + params.toString() : "");
  const res = await fetch(url, {
    method,
    headers: {
      "authorization": "Bearer " + secretKey,
      ...(isGet ? {} : { "content-type": "application/x-www-form-urlencoded" })
    },
    ...(isGet ? {} : { body: params ? params.toString() : "" })
  });
  const data = await res.json();
  return { ok: res.ok, status: res.status, data };
}

async function ensureStripeCustomer(secretKey, email, testCustomerId) {
  const isLive = secretKey.startsWith("sk_live_");
  if (email && email.includes("@")) {
    const q = new URLSearchParams({ email, limit: "1" });
    const found = await stripeApi(secretKey, "GET", "/customers", q);
    if (found.ok && found.data?.data?.length) return found.data.data[0].id;
    const createP = new URLSearchParams({
      email,
      name: "EEECA Donor",
      "metadata[church]": "Ebenezer Ethiopian Evangelical Church Atlanta"
    });
    const created = await stripeApi(secretKey, "POST", "/customers", createP);
    if (created.ok && created.data?.id) return created.data.id;
  }
  if (!isLive && testCustomerId) return testCustomerId;
  const anon = await stripeApi(secretKey, "POST", "/customers", new URLSearchParams({
    name: "EEECA Monthly Donor",
    "metadata[church]": "Ebenezer Ethiopian Evangelical Church Atlanta"
  }));
  if (!anon.ok || !anon.data?.id) throw new Error(anon.data?.error?.message || "Unable to create donor profile.");
  return anon.data.id;
}

async function ensureGivingProduct(secretKey) {
  const list = await stripeApi(secretKey, "GET", "/products", new URLSearchParams({ active: "true", limit: "20" }));
  if (list.ok && Array.isArray(list.data?.data)) {
    const existing = list.data.data.find(p => p?.metadata?.eeeca_giving === "true");
    if (existing) return existing.id;
  }
  const created = await stripeApi(secretKey, "POST", "/products", new URLSearchParams({
    name: "EEECA Atlanta Giving",
    "metadata[eeeca_giving]": "true",
    "metadata[church]": "Ebenezer Ethiopian Evangelical Church Atlanta"
  }));
  if (!created.ok || !created.data?.id) throw new Error(created.data?.error?.message || "Unable to prepare giving product.");
  return created.data.id;
}

async function handleCreatePaymentIntent(request, env) {
  const secretKey = String(env?.STRIPE_SECRET_KEY || "").trim();
  if (!secretKey) {
    return Response.json({ error: "stripe_secret_not_configured" }, { status: 400 });
  }
  let body;
  try { body = await request.json(); } catch { return Response.json({ error: "invalid_json" }, { status: 400 }); }

  const dollars = Number(body?.amount);
  if (!Number.isFinite(dollars) || dollars < 1 || dollars > 50000) {
    return Response.json({ error: "Amount must be between $1 and $50,000." }, { status: 400 });
  }
  const cents = Math.round(dollars * 100);
  const fund = String(body?.fund || "TITHE").slice(0, 40);
  const freq = String(body?.freq || "ONE-TIME").slice(0, 20);
  const email = String(body?.email || "").trim().slice(0, 120);
  const testCustomerId = String(env?.STRIPE_TEST_CUSTOMER_ID || "").trim();

  try {
    if (freq === "MONTHLY") {
      const [customerId, productId] = await Promise.all([
        ensureStripeCustomer(secretKey, email, testCustomerId),
        ensureGivingProduct(secretKey)
      ]);
      const subP = new URLSearchParams();
      subP.set("customer", customerId);
      subP.set("items[0][price_data][currency]", "usd");
      subP.set("items[0][price_data][product]", productId);
      subP.set("items[0][price_data][unit_amount]", String(cents));
      subP.set("items[0][price_data][recurring][interval]", "month");
      subP.set("payment_behavior", "default_incomplete");
      subP.set("payment_settings[save_default_payment_method]", "on_subscription");
      subP.set("description", `EEECA Atlanta — ${fund} (MONTHLY)`);
      subP.set("metadata[church]", "Ebenezer Ethiopian Evangelical Church Atlanta");
      subP.set("metadata[fund]", fund);
      subP.set("metadata[frequency]", "MONTHLY");
      subP.set("expand[0]", "latest_invoice.confirmation_secret");
      subP.set("expand[1]", "latest_invoice.payment_intent");

      const subRes = await stripeApi(secretKey, "POST", "/subscriptions", subP);
      if (!subRes.ok) {
        return Response.json({ error: subRes.data?.error?.message || "Subscription setup failed." }, { status: subRes.status });
      }
      const clientSecret =
        subRes.data?.latest_invoice?.confirmation_secret?.client_secret ||
        subRes.data?.latest_invoice?.payment_intent?.client_secret ||
        "";
      if (!clientSecret) {
        return Response.json({ error: "Subscription confirmation secret missing." }, { status: 500 });
      }
      return Response.json({
        clientSecret,
        id: subRes.data.id,
        type: "subscription",
        livemode: Boolean(subRes.data.livemode)
      });
    }

    const params = new URLSearchParams();
    params.set("amount", String(cents));
    params.set("currency", "usd");
    params.set("automatic_payment_methods[enabled]", "true");
    params.set("description", `EEECA Atlanta — ${fund} (${freq})`);
    params.set("metadata[church]", "Ebenezer Ethiopian Evangelical Church Atlanta");
    params.set("metadata[fund]", fund);
    params.set("metadata[frequency]", freq);
    if (!secretKey.startsWith("sk_live_") && testCustomerId) {
      params.set("customer", testCustomerId);
    }
    if (email && email.includes("@")) params.set("receipt_email", email);

    const piRes = await stripeApi(secretKey, "POST", "/payment_intents", params);
    if (!piRes.ok) {
      return Response.json({ error: piRes.data?.error?.message || "Payment setup failed." }, { status: piRes.status });
    }
    return Response.json({
      clientSecret: piRes.data.client_secret,
      id: piRes.data.id,
      type: "payment",
      livemode: Boolean(piRes.data.livemode)
    });
  } catch (err) {
    return Response.json({ error: err?.message || "Payment setup failed." }, { status: 500 });
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === "/.well-known/apple-developer-merchantid-domain-association") {
      const apRes = await fetch("https://stripe.com/files/apple-pay/apple-developer-merchantid-domain-association", {
        cf: { cacheTtl: 86400, cacheEverything: true }
      });
      return new Response(apRes.body, {
        status: apRes.status,
        headers: {
          "content-type": "text/plain; charset=utf-8",
          "cache-control": "public, max-age=86400"
        }
      });
    }
    if (url.pathname === "/api/videos") return handleVideos(request, ctx);
    if (url.pathname === "/api/config") {
      return Response.json(getGivingConfig(env), {
        headers: { "cache-control": "public, max-age=30", "access-control-allow-origin": "*" }
      });
    }
    if (url.pathname === "/api/create-payment-intent" && request.method === "POST") {
      return handleCreatePaymentIntent(request, env);
    }
    if (url.pathname === "/logo.png" || url.pathname === "/favicon.ico") {
      return new Response(logoBytes, {
        headers: { "content-type": "image/png", "cache-control": "public, max-age=31536000, immutable" }
      });
    }
    if (url.pathname === "/robots.txt") {
      return new Response("User-agent: *\nAllow: /\n", {
        headers: { "content-type": "text/plain; charset=utf-8" }
      });
    }

    const cfgJson = JSON.stringify(getGivingConfig(env)).replace(/</g, "\\u003c");
    const pageHtml = html.replace("/*__EEECA_CONFIG__*/", "window.EEECA_CONFIG=" + cfgJson + ";");
    return new Response(pageHtml, {
      headers: {
        "content-type": "text/html; charset=utf-8",
        "referrer-policy": "strict-origin-when-cross-origin",
        "x-content-type-options": "nosniff",
        "cache-control": "public, max-age=60"
      }
    });
  }
};
