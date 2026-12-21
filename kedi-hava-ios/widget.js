// Kedi Hava: a cat that dresses for the weather where you are. A tap on the cat makes it move.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" }, LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const draw = (d, w, h, paint) => Path({ d, width: w, height: h, ...paint });
const line = (color, lineWidth = 2) => ({ stroke: color, lineWidth, lineCap: "round" });
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    round: (icon, label, action, args, o) => Button({ action, args, hidden: o?.hidden }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o, hidden: undefined })),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const onGrid = s => s.match(/[A-Z][^A-Z]*/g).map(c => [c[0], ...(c.slice(1).match(/[\d.]+/g) || []).map((v, i) => (c[0] === "A" && i > 2 ? +v : v / 20))]);
const SKY_GLYPHS = { low: "M5 17.4C3.3 17.4 2 16.1 2 14.4C2 12.9 3.1 11.6 4.6 11.4C5.3 9.6 7 8.4 9 8.4C11.4 8.4 13.3 10.1 13.7 12.4C14.9 12.7 15.8 13.7 15.8 14.9C15.8 16.3 14.7 17.4 13.3 17.4Z", mid: "M5.6 15.6C3.7 15.6 2.2 14.1 2.2 12.2C2.2 10.5 3.5 9 5.2 8.8C6 6.4 7.9 4.6 10.2 4.6C12.9 4.6 15.1 6.8 15.5 9.6C16.9 9.9 17.8 11.2 17.8 12.6C17.8 14.3 16.6 15.6 15 15.6Z", high: "M5.6 12.4C3.7 12.4 2.2 10.9 2.2 9C2.2 7.3 3.5 5.8 5.2 5.6C6 3.6 7.9 2.2 10.2 2.2C12.9 2.2 15.1 4.2 15.5 6.8C16.9 7.1 17.8 8.2 17.8 9.6C17.8 11.2 16.6 12.4 15 12.4Z",
  sun: "M9.4 6.8C9.9 5.2 11.4 4.2 13 4.2C15.1 4.2 16.8 5.9 16.8 8C16.8 9.1 16.3 10.1 15.6 10.8C15.3 10.7 15.1 10.6 14.9 10.6C14 8.4 11.9 6.9 9.4 6.8Z", rays: "M13 1L13 2.2M17.9 3.1L17.1 3.9M20 8L18.8 8M8.1 3.1L8.9 3.9", moon: "M10.4 6.9C10.5 4.6 11.9 2.7 13.9 2C13.5 4.9 15.6 7.6 18.6 7.7C18.1 9.3 16.9 10.5 15.4 11C15.2 10.9 15.1 10.8 14.9 10.7C14.1 8.7 12.4 7.3 10.4 6.9Z",
  rain: "M6.4 14.6L5.4 17.8M10.4 14.6L9.4 17.8M14.4 14.6L13.4 17.8", drizzle: "M6 14.8L5.7 15.8M10 16.6L9.7 17.6M14 14.8L13.7 15.8", snow: "M6 15.2L6 15.3M10 15.2L10 15.3M14 15.2L14 15.3M8 17.8L8 17.9M12 17.8L12 17.9", fog: "M4 14.9L14 14.9M6 17.6L16 17.6", storm: "M10.8 13.2L7.6 16.6L9.8 16.6L9 19.4L12.6 15.6L10.2 15.6Z" };
const skyGlyph = (kind, font, cloud, sun, wet = cloud, night = false) => { const s = font * 1.2, fill = (k, c) => draw(onGrid(SKY_GLYPHS[k]), s, s, { fill: c }), rule = (k, c, w = 13) => draw(onGrid(SKY_GLYPHS[k]), s, s, line(c, s / w));
  return kind === "clear" ? Icon(night ? "moon" : "sun", { style: "fill", font, color: sun, label: kind }) : ZStack({ width: s, height: s, label: kind }, kind === "partly" ? [fill("low", cloud), fill(night ? "moon" : "sun", sun), night ? null : rule("rays", sun, 16)] : kind === "cloud" ? fill("mid", cloud) : [fill("high", cloud), kind === "storm" ? fill(kind, sun) : rule(kind, kind === "rain" || kind === "drizzle" ? wet : cloud, kind === "snow" ? 11 : 13)]); };

const P = (light, dark) => ({ light, dark }), HOUR = 3600000;
const LOOKS = { clearDay: P("#1769D2", "#0E3566"), cloudyDay: P("#376CB4", "#1C3760"), rain: P("#2C4A8C", "#18284F"), snow: P("#4A6FB0", "#273C63"), clearNight: "#1D2870", cloudyNight: "#2B3554" };
const INK = "#FFFFFF", SOFT = "#FFFFFFD0", TRACK = "#FFFFFF2E", SUN = "#FFD15C";
const FUR = "#F59E42", CREAM = "#FFE9CF", STRIPE = "#C9711C", DARK = "#3B2416", PINK = "#F28B95", COAT = "#FFD43B", RED = "#E5484D", CAP = "#8FA3FF", SHADE = "#1C1C1C", BUBBLE = P("#FFFFFF", "#E6ECF7"), SAY = "#1B2440";
const wet = c => (c >= 51 && c <= 67) || (c >= 80 && c <= 82) || c >= 95, white = c => (c >= 71 && c <= 77) || c === 85 || c === 86;
const kind = (c, day) => (white(c) ? "snow" : wet(c) ? "rain" : c >= 3 ? (day ? "cloudyDay" : "cloudyNight") : day ? "clearDay" : "clearNight");
const WORDS = [[0, "Açık", "Açık"], [1, "Az bulutlu", "Açık"], [2, "Parçalı bulutlu", "Bulutlu"], [3, "Kapalı", "Kapalı"], [48, "Sisli", "Sisli"], [57, "Çisenti", "Çisenti"], [67, "Yağmurlu", "Yağmur"], [77, "Karlı", "Kar"], [82, "Sağanak", "Sağanak"], [86, "Kar sağanağı", "Kar"], [999, "Fırtına", "Fırtına"]];
const word = (c, short) => WORDS.find(r => c <= r[0])[short ? 2 : 1];
const skyOf = (c, day, size = 17) => skyGlyph(c === 0 ? "clear" : c <= 2 ? "partly" : c === 3 ? "cloud" : c <= 48 ? "fog" : c <= 57 ? "drizzle" : white(c) ? "snow" : c >= 95 ? "storm" : "rain", size, INK, SUN, "#9AD8FF", !day);

// What the cat wears and says. c: weather code, t: °C, rainAt: the hour when rain comes within 6 hours.
const advise = (c, t, day, wind, rainAt) => {
  const warm = t < 8 ? { beanie: true, scarf: true } : t < 16 ? { scarf: true } : {};
  if (c >= 95) return { d: { coat: true, umbrella: true }, short: "Evde kal!", long: "Fırtına var, mümkünse evde kal." };
  if (wet(c)) return { d: { coat: true, umbrella: true }, short: "Şemsiyeni al!", long: t < 8 ? "Soğuk ve yağmurlu, yağmurluğunu giy." : "Yağmur yağıyor, şemsiyeni unutma." };
  if (white(c)) return { d: { beanie: true, scarf: true }, short: "Sıkı giyin!", long: "Kar yağıyor, bere ve atkını tak." };
  if (!day) return { d: { cap: true, scarf: t < 8 }, sleep: true, short: "İyi geceler", long: rainAt ? "Saat " + rainAt + " gibi yağmur var, pencereyi kapat." : t < 8 ? "Gece soğuk, sıkı örtün." : "İyi geceler, yarın görüşürüz." };
  if (rainAt) return { d: { ...warm, umbrella: true }, short: "Yağmur geliyor", long: "Saat " + rainAt + " gibi yağmur var, şemsiye al." };
  if (c >= 45) return { d: warm, short: "Sisli, dikkat!", long: "Sis var, yolda dikkatli ol." };
  if (wind >= 40) return { d: warm, short: "Rüzgâr sert!", long: "Rüzgâr sert esiyor, sıkı giyin." };
  if (t < 8) return { d: warm, short: "Atkını tak!", long: "Hava soğuk, bere ve atkını unutma." };
  if (t < 16) return { d: warm, short: "Ceketini al", long: "Serin bir gün, ceketini yanına al." };
  if (t >= 28) return { d: { glasses: true }, short: "Bol su iç!", long: "Çok sıcak! Gözlüğünü tak, bol su iç." };
  if (c <= 1) return { d: { glasses: true }, short: "Hava harika!", long: "Güneşli ve ılık, tadını çıkar." };
  return { d: {}, short: "Güzel bir gün", long: "Ilık bir gün, rahat giyin." };
};

// The cat in a box of S x S. pose 0 sits, 1 waves, 2 hops with a heart. sleep closes its eyes.
const cat = (S, d, pose, sleep) => {
  const K = S * (d.umbrella ? 0.74 : 0.86), ox = d.umbrella ? S * 0.02 : (S - K) / 2, oy = S - K, wave = pose === 1 && !sleep, hop = pose === 2 && !sleep && !d.umbrella;
  const E = (x, y, w, h, fill, o = {}) => Ellipse({ fill, width: w * K, height: h * K, offset: { x: x * K, y: y * K }, ...o });
  const F = (p, paint) => draw(p, K, K, paint), thin = line(DARK, Math.max(1, K * 0.014)), bold = line(DARK, K * 0.03);
  const ear = (s, k, fill) => F([["M", 0.5 + s * 0.21 * k, 0.25 - 0.05 * (1 - k)], ["L", 0.5 + s * 0.19 * k, 0.02 + 0.05 * (1 - k) * 2], ["L", 0.5 + s * 0.03 / k, 0.13], ["Z"]], { fill });
  const hats = d.coat || d.beanie || d.cap;
  const figure = ZStack({ align: "topLeading", width: K, height: K, frameAlign: "topLeading", offset: { x: ox, y: oy } },
    ZStack({ width: 0.34 * K, height: 0.4 * K, offset: { x: 0.62 * K, y: 0.56 * K }, rotation: wave ? -25 : hop ? 20 : 0 }, draw([["M", 0.1, 0.9], ["C", 0.9, 1, 1, 0.5, 0.7, 0.1]], 0.34 * K, 0.4 * K, line(FUR, K * 0.085))),
    d.coat ? E(0.2, 0.02, 0.6, 0.54, COAT) : [ear(-1, 1, FUR), ear(1, 1, FUR), ear(-1, 0.8, PINK), ear(1, 0.8, PINK)],
    E(0.22, 0.46, 0.56, 0.52, FUR), E(0.36, 0.6, 0.28, 0.3, CREAM),
    d.coat ? [F([["M", 0.3, 0.52], ["L", 0.7, 0.52], ["Q", 0.8, 0.75, 0.8, 0.97], ["L", 0.2, 0.97], ["Q", 0.2, 0.75, 0.3, 0.52], ["Z"]], { fill: COAT }), E(0.48, 0.66, 0.04, 0.04, DARK), E(0.48, 0.8, 0.04, 0.04, DARK)] : null,
    E(0.26, 0.07, 0.48, 0.44, FUR),
    hats ? null : F([["M", 0.45, 0.1], ["L", 0.46, 0.16], ["M", 0.5, 0.09], ["L", 0.5, 0.16], ["M", 0.55, 0.1], ["L", 0.54, 0.16]], line(STRIPE, K * 0.025)),
    E(0.4, 0.31, 0.2, 0.13, CREAM),
    sleep ? F([["M", 0.36, 0.26], ["Q", 0.4, 0.3, 0.44, 0.26], ["M", 0.56, 0.26], ["Q", 0.6, 0.3, 0.64, 0.26]], bold)
      : wave ? F([["M", 0.36, 0.28], ["Q", 0.4, 0.22, 0.44, 0.28], ["M", 0.56, 0.28], ["Q", 0.6, 0.22, 0.64, 0.28]], bold)
      : [E(0.37, 0.22, 0.06, 0.09, DARK), E(0.57, 0.22, 0.06, 0.09, DARK)],
    F([["M", 0.47, 0.33], ["L", 0.53, 0.33], ["L", 0.5, 0.365], ["Z"]], { fill: PINK }),
    F([["M", 0.45, 0.385], ["Q", 0.475, 0.41, 0.5, 0.385], ["Q", 0.525, 0.41, 0.55, 0.385]], thin),
    K > 70 ? F([["M", 0.38, 0.36], ["L", 0.22, 0.34], ["M", 0.38, 0.39], ["L", 0.23, 0.41], ["M", 0.62, 0.36], ["L", 0.78, 0.34], ["M", 0.62, 0.39], ["L", 0.77, 0.41]], thin) : null,
    d.glasses ? [RoundedRectangle({ fill: SHADE, radius: 0.03 * K, width: 0.15 * K, height: 0.1 * K, offset: { x: 0.33 * K, y: 0.21 * K } }), RoundedRectangle({ fill: SHADE, radius: 0.03 * K, width: 0.15 * K, height: 0.1 * K, offset: { x: 0.52 * K, y: 0.21 * K } }), F([["M", 0.47, 0.25], ["L", 0.53, 0.25]], line(SHADE, K * 0.02))] : null,
    d.coat ? F([["M", 0.25, 0.26], ["C", 0.25, 0, 0.75, 0, 0.75, 0.26], ["Q", 0.5, 0.1, 0.25, 0.26], ["Z"]], { fill: COAT }) : null,
    d.beanie ? [F([["M", 0.26, 0.2], ["C", 0.26, 0, 0.74, 0, 0.74, 0.2], ["Z"]], { fill: RED }), Capsule({ fill: "#FFFFFF", width: 0.54 * K, height: 0.06 * K, offset: { x: 0.23 * K, y: 0.15 * K } }), E(0.45, 0, 0.1, 0.1, "#FFFFFF")] : null,
    d.cap ? [F([["M", 0.26, 0.2], ["C", 0.3, 0, 0.62, 0, 0.92, 0.3], ["L", 0.74, 0.2], ["Z"]], { fill: CAP }), Capsule({ fill: "#FFFFFF", width: 0.52 * K, height: 0.06 * K, offset: { x: 0.24 * K, y: 0.15 * K } }), E(0.86, 0.26, 0.1, 0.1, "#FFFFFF")] : null,
    d.scarf ? [Capsule({ fill: RED, width: 0.46 * K, height: 0.08 * K, offset: { x: 0.27 * K, y: 0.47 * K } }), RoundedRectangle({ fill: RED, radius: 0.03 * K, width: 0.09 * K, height: 0.2 * K, offset: { x: 0.57 * K, y: 0.5 * K }, rotation: -8 })] : null,
    E(wave ? 0.06 : 0.31, wave ? 0.36 : 0.9, 0.16, 0.09, CREAM), E(d.umbrella ? 0.74 : 0.53, d.umbrella ? 0.6 : 0.9, 0.16, 0.09, CREAM));
  const sx = (ox + 0.84 * K) / S;
  return ZStack({ align: "topLeading", width: S, height: S, frameAlign: "topLeading", label: sleep ? "Kediyi sev. Kedi uyuyor" : ["Kediyi sev. Kedi oturuyor", "Kediyi sev. Kedi el sallıyor", "Kediyi sev. Kedi zıplıyor"][pose] },
    ZStack({ align: "topLeading", width: S, height: S, frameAlign: "topLeading", offset: { x: 0, y: hop ? -S * 0.07 : 0 }, animation: { curve: "bouncy", value: pose } },
      d.umbrella ? [draw([["M", sx, 0.03], ["L", sx, (oy + 0.64 * K) / S]], S, S, line(DARK, S * 0.02)),
        draw([["M", 0, 1], ["C", 0, 0.15, 0.3, 0, 0.5, 0], ["C", 0.7, 0, 1, 0.15, 1, 1], ["Q", 0.875, 0.8, 0.75, 1], ["Q", 0.625, 0.8, 0.5, 1], ["Q", 0.375, 0.8, 0.25, 1], ["Q", 0.125, 0.8, 0, 1], ["Z"]], 0.9 * K, 0.24 * S, { fill: RED, offset: { x: ox + 0.39 * K, y: 0 } })] : null,
      figure),
    Icon("heart", { style: "fill", font: 17, color: PINK, offset: { x: S * 0.03, y: S * 0.03 }, hidden: !hop, effect: { value: pose }, label: "Mutlu" }),
    draw([["M", 0, 0], ["L", 0.4, 0], ["L", 0, 0.4], ["L", 0.4, 0.4], ["M", 0.55, 0.5], ["L", 0.85, 0.5], ["L", 0.55, 0.8], ["L", 0.85, 0.8]], S * 0.18, S * 0.18, { ...line(INK, Math.max(1.5, S * 0.02)), offset: { x: S * 0.8, y: S * 0.02 }, hidden: !sleep }));
};

// All that the families share, worked out once for ctx.now.
const view = ctx => {
  const w = ctx.state.w, F = ctx.units.temperature === "fahrenheit", deg = v => Math.round(F ? v * 9 / 5 + 32 : v) + "°";
  const at = w ? w.hours.filter(h => h.at <= ctx.now).pop() ?? w.hours[0] : null, fresh = !!at && ctx.now - at.at < HOUR;
  const code = w ? (fresh ? at.code : w.code) : 2, temp = w ? (fresh ? at.temp : w.temp) : 20, day = w ? (fresh ? at.day : w.day) : true;
  const hour = ms => new Intl.DateTimeFormat("tr-TR", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: w?.zone ?? ctx.timeZone }).format(new Date(ms));
  const next = w ? w.hours.filter(h => h.at > ctx.now).slice(0, 6) : [], rain = next.find(h => wet(h.code) || h.pop >= 60);
  const tip = w ? advise(code, temp, day, w.wind ?? 0, rain ? hour(rain.at) : null) : { d: {}, short: "Miyav!", long: "Havaya bakıyorum, birazdan söylerim." };
  const today = w ? w.days.filter(x => x.at <= ctx.now).pop() ?? w.days[0] : null;
  return { w, F, deg, code, temp, day, hour, next, tip, today, place: ctx.state.place || (w ? "Konumun" : "Konum aranıyor"), feel: w ? (fresh ? at.feel : w.feel) : null,
    big: (w ? deg(temp) : "—°") + (F ? "F" : "C"), pose: (ctx.state.pose + Math.floor(ctx.now / HOUR)) % 3, sleep: !!tip.sleep && !(ctx.now - ctx.state.woke < HOUR) };
};

widget = {
  layout: 2,
  initialState: { w: null, place: "", pose: 0, woke: 0 },
  refreshMinutes: 30,
  async load(ctx) {
    let here;
    try { here = await location.current({ maxAge: 900, place: true }); } catch (e) { if (!ctx.state.w) throw e; ctx.state.w = null; ctx.state.place = ""; return; }
    const r = await fetch("https://api.open-meteo.com/v1/forecast?latitude=" + here.latitude.toFixed(2) + "&longitude=" + here.longitude.toFixed(2)
      + "&current=temperature_2m,apparent_temperature,weather_code,is_day,wind_speed_10m&hourly=temperature_2m,apparent_temperature,weather_code,is_day,precipitation_probability"
      + "&daily=temperature_2m_max,temperature_2m_min,weather_code&forecast_days=7&timezone=auto&timeformat=unixtime");
    if (!r.ok) throw new Error("HTTP " + r.status + " for forecast: " + (await r.text()).slice(0, 200));
    const d = await r.json(), h = d.hourly, from = ctx.now - HOUR;
    ctx.state.w = { zone: d.timezone, temp: d.current.temperature_2m, feel: d.current.apparent_temperature, code: d.current.weather_code, day: d.current.is_day === 1, wind: d.current.wind_speed_10m,
      hours: h.time.map((t, i) => ({ at: t * 1000, temp: h.temperature_2m[i], feel: h.apparent_temperature?.[i] ?? h.temperature_2m[i], code: h.weather_code[i], day: h.is_day[i] === 1, pop: h.precipitation_probability?.[i] ?? 0 })).filter(x => x.at >= from).slice(0, 36),
      days: d.daily.time.map((t, i) => ({ at: t * 1000, hi: d.daily.temperature_2m_max[i], lo: d.daily.temperature_2m_min[i], code: d.daily.weather_code[i] })) };
    ctx.state.place = here.place?.city ?? here.place?.name ?? "";
  },
  actions: {
    pet(ctx) { ctx.state.pose = (ctx.state.pose + 1) % 3; ctx.state.woke = ctx.now; },
    async refresh(ctx) { await widget.load(ctx); },
  },
  leftOut: { small: ["refresh"] },
  timeline(ctx) { const next = Math.ceil((ctx.now + 1000) / HOUR) * HOUR; return Array.from({ length: 6 }, (_, i) => ({ at: next + i * HOUR, state: {} })); },
  render(ctx) {
    const f = ctx.family, H = ctx.height, v = view(ctx), { w, deg, code, tip, today } = v;
    const { t, second, round, root } = system({ ground: LOOKS[kind(code, v.day)], well: TRACK, ink: INK, gray: SOFT, accent: SUN });
    const pet = (S, margin) => Button({ action: "pet", style: "plain", margin }, cat(S, tip.d, v.pose, v.sleep));
    const again = round("arrow-clockwise", "Yenile", "refresh", {}, { frameAlign: "topTrailing" });
    const temp = (font, o = {}) => t(v.big, font, "bold", { contentTransition: "numericText", accentable: true, minScale: 0.7, ...LEFT, padding: { top: 2 }, ...o });
    const span = today ? "Y:" + deg(today.hi) + " D:" + deg(today.lo) : " ", sky = w ? word(code) : "Hava yükleniyor";
    const say = (s, font, lines, h, tail, o = {}) => (tail === "left" ? HStack : VStack)({ spacing: 0, align: tail === "left" ? "center" : "leading", ...o },
      tail === "left" ? draw([["M", 1, 0], ["L", 0, 0.5], ["L", 1, 1], ["Z"]], 8, 14, { fill: BUBBLE }) : draw([["M", 0, 1], ["L", 0.5, 0], ["L", 1, 1], ["Z"]], 16, 8, { fill: BUBBLE, offset: { x: tail } }),
      Text(s, { font, weight: "semibold", color: SAY, lineLimit: lines, minScale: lines === 1 ? 0.8 : undefined, padding: { horizontal: 12 }, height: h, background: BUBBLE, cornerRadius: 12, ...LEFT }));
    const strip = () => HStack({ spacing: 0, ...LEFT }, [{ code, temp: v.temp, day: v.day }, ...v.next.slice(0, 5)].map((h, i) => [i ? Spacer({ minLength: 0 }) : null, VStack({ spacing: 4, width: 44 },
      second(i ? v.hour(h.at) : "Şimdi", 13, { fixedSize: true }), ZStack({ height: 24 }, skyOf(h.code, h.day)), t(deg(h.temp), 15, "semibold", { monospacedDigit: true, fixedSize: true }))]));
    const week = height => { const ds = w.days.slice(0, 7), lo = Math.min(...ds.map(x => x.lo)), hi = Math.max(...ds.map(x => x.hi)), bar = height - 103, k = bar / Math.max(1, hi - lo);
      return HStack({ spacing: 0, height, ...LEFT }, ds.map((x, i) => [i ? Spacer({ minLength: 0 }) : null, VStack({ spacing: 4, width: 42 },
        second(i ? new Intl.DateTimeFormat(ctx.locale, { weekday: "short", timeZone: w.zone }).format(new Date(x.at + 43200000)) : "Bugün", 13, { fixedSize: true }), ZStack({ height: 24 }, skyOf(x.code, true)),
        t(deg(x.hi), 15, "semibold", { fixedSize: true }), ZStack({ align: "top", width: 8, height: bar }, Capsule({ fill: TRACK, width: 8, height: bar }), Capsule({ fill: SUN, width: 8, height: Math.max(8, (x.hi - x.lo) * k), offset: { y: (hi - x.hi) * k } })),
        second(deg(x.lo), 13, { fixedSize: true }))])); };
    const facts = big => VStack({ align: "leading", spacing: 0, ...LEFT }, second(v.place, 15, { ...LEFT, minScale: 0.8 }), temp(big),
      t(sky, 17, "semibold", { ...LEFT, minScale: 0.8, padding: { top: 6 } }),
      second(span + "\n" + (v.feel == null ? " " : "Hissedilen " + deg(v.feel)), 15, { ...LEFT, lineLimit: 2, padding: { top: 10 } }));
    const later = (h, part) => w ? part() : Rectangle({ fill: "clear", height: h, maxWidth: "infinity" });   // keeps the room of a part that waits for data
    if (f === "small") return VStack({ ...root, design: "rounded", align: "leading", spacing: 0 }, second(v.place, 15, { ...LEFT, minScale: 0.8 }), temp(34),
      HStack({ align: "bottom", spacing: 0, ...FULL }, t(w ? word(code, true) : " ", 15, "semibold", { minScale: 0.8 }), Spacer({ minLength: 0 }), pet(H - 97, { trailing: -4, bottom: -4 })));
    if (f === "medium") return ZStack({ ...root, design: "rounded", align: "topTrailing" },
      HStack({ align: "top", spacing: 12, ...FULL }, pet(H - 40, { leading: -4 }),
        VStack({ align: "leading", spacing: 0, ...FULL }, second(v.place, 15, { ...LEFT, minScale: 0.8, padding: { trailing: 36 } }), temp(34),
          t(sky, 15, "semibold", { ...LEFT, minScale: 0.8, padding: { top: 4 } }), Spacer({ minLength: 4 }), say(tip.short, 15, 1, 32, "left", LEFT))), again);
    if (f === "extraWide") { const S = Math.min(H - 108, 170);
      return HStack({ ...root, design: "rounded", align: "top", spacing: 32 },
        VStack({ spacing: 0, ...FULL }, HStack({ align: "bottom", spacing: 8, ...FULL }, VStack({ spacing: 0, ...FULL }, facts(48), Spacer({ minLength: 0 })), pet(S)), say(tip.long, 15, 2, 56, Math.max(0, (ctx.width - 32 - 40) / 2 - S / 2 - 8), { padding: { top: 8 } })),
        VStack({ spacing: 0, ...FULL }, HStack({ height: 32, ...LEFT }, t("Saat saat", 15, "semibold", LEFT), again), Spacer({ height: 8 }), later(66, strip), Spacer({ height: 16 }), later(H - 40 - 122, () => week(H - 40 - 122)))); }
    const S = 136, xl = f === "extraLarge";
    return ZStack({ ...root, design: "rounded", align: "topTrailing" },
      VStack({ spacing: 0, ...FULL }, HStack({ align: "top", spacing: 8, height: 168, ...LEFT }, facts(48), VStack({ spacing: 0 }, Spacer({ height: 32 }), pet(S, { trailing: -4 }))),
        say(tip.long, 15, 2, 56, ctx.width - 40 - S / 2 - 8, { padding: { top: 8 } }), Spacer({ height: 10 }), later(66, strip),
        xl ? [Spacer({ height: 16 }), later(H - 40 - 336, () => week(H - 40 - 336))] : null), again);
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const v = view(ctx); return VStack({ spacing: 0 }, Icon("cat", { font: 15, style: "fill" }), Text(v.w ? v.deg(v.temp) : "Hava", { font: 20, weight: "semibold", lineLimit: 1, minScale: 0.6 })); },
    rectangular: ctx => { const v = view(ctx); return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text(v.w ? v.big + " " + v.place : "Kedi Hava", { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 }),
      Text(v.w ? word(v.code) : "Konum bekleniyor", { font: 15, lineLimit: 1, minScale: 0.6 }),
      Text(v.tip.short, { font: 15, color: "secondary", lineLimit: 1, minScale: 0.6 })); },
    inline: ctx => { const v = view(ctx); return Text(v.w ? v.deg(v.temp) + " " + word(v.code) : "Kedi Hava"); },
  },
};
