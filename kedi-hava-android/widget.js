// Kedi Hava (Antalya): a cat that dresses for the weather. A tap on the cat makes it move.
const M = Modifier, P = ColorProvider, { Normal, SemiBold, Bold } = FontWeight, middle = Alignment.CenterVertically;
const LAT = 36.9, LON = 30.71, CITY = "Antalya";
// from parts.js and start.js, as they are
const edge = ctx => (ctx.width < 150 || ctx.height < 130 ? 16 : 20);
const say = (text, size, weight, color, m = M, more) => Text(String(text), m, { fontSize: size, fontWeight: weight, color, letterSpacing: 0, maxLines: 1, overflow: TextOverflow.Ellipsis, ...(more?.maxLines > 1 && size < 20 ? { lineHeight: size * 1.3 } : {}), ...more });
const label = (K, text, icon, m = M) => Row(m, { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(6) }, icon ? Icon(icon, M.size(20), { tint: K.ink }) : null, say(text, 15, FontWeight.Normal, K.soft));
const fits = (room, pitch, ctx) => Math.max(1, Math.floor(room / (pitch * Math.min(ctx.fontScale, 1.2)) + (ctx.fontScale > 1 ? 0.15 : 0)));
const paint = (d, parts) => parts.flat(20).forEach(part => part && part(d));
const oval = (x, y, w, h, color, more) => d => d.drawOval({ color, topLeft: Offset(x, y), size: Size(w, h), ...more });
const rect = (x, y, w, h, color, r = 0, more) => d => d.drawRoundRect({ color, topLeft: Offset(x, y), size: Size(w, h), cornerRadius: CornerRadius(Math.min(r, w / 2, h / 2)), ...more });
const line = (width = 2, dash, cap = StrokeCap.Round) => ({ style: Stroke({ width, cap, ...(dash ? { pathEffect: PathEffect.dashPathEffect(dash) } : {}) }) });
const fade = (color, alpha) => (typeof color === "string" ? Color(color) : color).copy({ alpha });
const box = (x, y, ...parts) => d => d.translate(x, y, () => paint(d, parts));
const shell = (O, ...kids) => MaterialTheme({ colorScheme: { primary: O.key, onPrimary: O.onKey } }, Surface({ color: O.shell, contentColor: O.ink }, Column(M.fillMaxSize(), ...kids)));
const band = (m, ...parts) => Canvas(m.clip(RectangleShape), { autoMirror: true }, d => paint(d, parts));
const fit = (m, w, h, says, ...parts) => Canvas(m, { viewport: [w, h], contentDescription: says }, d => paint(d, parts));
const form = (svg, color) => d => d.drawPath({ path: Path(svg), color });
const big = (text, most, color, m = M, fontFamily = FontFamily.Default) => Text(String(text), m, { color, fontFamily, fontWeight: FontWeight.Black, letterSpacing: 0, maxLines: 1, autoSize: TextAutoSize.StepBased({ minFontSize: 18, maxFontSize: most }) });
const card = (m, fill, ...kids) => Column(m.background(fill, RoundedCornerShape(16)).padding({ horizontal: 12, vertical: 6 }), ...kids);
const stand = (m, w, h, says, ...parts) => Box(m.clip(RectangleShape), { contentAlignment: Alignment.BottomCenter }, fit(M.aspectRatio(w / h).clip(RectangleShape), w, h, says, parts));
const faceOf = (x, y, w, mood, ink, cheek) => { const p = s => s.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, a, b) => (x + a * w / 100).toFixed(1) + " " + (y + b * w / 100).toFixed(1)), o = (a, b, c, e, color) => oval(x + a * w / 100, y + b * w / 100, c * w / 100, e * w / 100, color), both = f => [-1, 1].map(f);
  const bow = (c, top, r, bend) => form(p("M" + (c - r) + " " + top + "Q" + c + " " + (top + bend * 1.5) + " " + (c + r) + " " + top + "Q" + c + " " + (top + bend * 0.62) + " " + (c - r) + " " + top + "z"), ink), s = mood === "wow" ? 1.2 : 1;
  const eyes = { joy: k => bow(k * 25, -2, 10, -13), sleep: k => bow(k * 25, -9, 10, 11) }[mood] ?? (k => [o(k * 25 - 7 * s, -7 - 9 * s, 14 * s, 18 * s, ink), o(k * 25 - 1, -7 - 6 * s, 5.5, 5.5, "#FFFFFF")]);
  const brow = { cross: 1, sad: -1 }[mood], mouth = { joy: [form(p("M-13 6L13 6Q13 27 0 27Q-13 27 -13 6z"), ink), o(-7, 17, 14, 9, "#FF7B7B")], wow: o(-6, 9, 12, 15, ink), sad: bow(0, 20, 10, -10), cross: bow(0, 18, 9, -6), calm: bow(0, 11, 8, 8), sleep: o(-4, 12, 8, 6, ink) }[mood] ?? bow(0, 8, 13, 14);
  return [both(k => o(k * 42 - 8, 5, 16, 11, cheek)), both(eyes), brow && both(k => form(p("M" + k * 36 + " " + (-24 - 3 * brow) + "L" + k * 16 + " " + (-24 + 3 * brow) + "L" + k * 16 + " " + (-19 + 3 * brow) + "L" + k * 36 + " " + (-19 - 3 * brow) + "z"), ink)), mouth]; };
const paws = (x0, x1, y, color, w = 16) => [x0, x1].map(x => rect(x - w / 2, y - w * 0.6, w, w, color, w / 2));
const shine = (x, y, w, h) => rect(x, y, w, h, "#FFFFFF", 99, { alpha: 0.35 });
const floor = (high, color, shade) => band(M.fillMaxWidth().height(high), rect(0, 0, 1200, high, color), shade && rect(0, 0, 1200, 3, shade));
const SKY_GLYPHS = { low: "M5 17.4C3.3 17.4 2 16.1 2 14.4C2 12.9 3.1 11.6 4.6 11.4C5.3 9.6 7 8.4 9 8.4C11.4 8.4 13.3 10.1 13.7 12.4C14.9 12.7 15.8 13.7 15.8 14.9C15.8 16.3 14.7 17.4 13.3 17.4Z", mid: "M5.6 15.6C3.7 15.6 2.2 14.1 2.2 12.2C2.2 10.5 3.5 9 5.2 8.8C6 6.4 7.9 4.6 10.2 4.6C12.9 4.6 15.1 6.8 15.5 9.6C16.9 9.9 17.8 11.2 17.8 12.6C17.8 14.3 16.6 15.6 15 15.6Z", high: "M5.6 12.4C3.7 12.4 2.2 10.9 2.2 9C2.2 7.3 3.5 5.8 5.2 5.6C6 3.6 7.9 2.2 10.2 2.2C12.9 2.2 15.1 4.2 15.5 6.8C16.9 7.1 17.8 8.2 17.8 9.6C17.8 11.2 16.6 12.4 15 12.4Z",
  sun: "M9.4 6.8C9.9 5.2 11.4 4.2 13 4.2C15.1 4.2 16.8 5.9 16.8 8C16.8 9.1 16.3 10.1 15.6 10.8C15.3 10.7 15.1 10.6 14.9 10.6C14 8.4 11.9 6.9 9.4 6.8Z", rays: "M13 1L13 2.2M17.9 3.1L17.1 3.9M20 8L18.8 8M8.1 3.1L8.9 3.9", moon: "M10.4 6.9C10.5 4.6 11.9 2.7 13.9 2C13.5 4.9 15.6 7.6 18.6 7.7C18.1 9.3 16.9 10.5 15.4 11C15.2 10.9 15.1 10.8 14.9 10.7C14.1 8.7 12.4 7.3 10.4 6.9Z",
  rain: "M6.4 14.6L5.4 17.8M10.4 14.6L9.4 17.8M14.4 14.6L13.4 17.8", drizzle: "M6 14.8L5.7 15.8M10 16.6L9.7 17.6M14 14.8L13.7 15.8", snow: "M6 15.2L6 15.3M10 15.2L10 15.3M14 15.2L14 15.3M8 17.8L8 17.9M12 17.8L12 17.9", fog: "M4 14.9L14 14.9M6 17.6L16 17.6", storm: "M10.8 13.2L7.6 16.6L9.8 16.6L9 19.4L12.6 15.6L10.2 15.6Z" };
const skyGlyph = (kind, s, cloud, sun, wet = cloud, night = false) => kind === "clear" ? Icon(night ? "moonFilled" : "sunFilled", M.size(s), { tint: sun, contentDescription: kind }) : Canvas(M.size(s).semantics({ contentDescription: kind }), { viewport: [20, 20] }, d => {
  const fill = (k, color) => d.drawPath({ path: Path(SKY_GLYPHS[k]), color }), rule = (k, color, w = 13) => d.drawPath({ path: Path(SKY_GLYPHS[k]), color, ...line(s / w) });
  if (kind === "partly") { fill("low", cloud); fill(night ? "moon" : "sun", sun); if (!night) rule("rays", sun, 16); } else if (kind === "cloud") fill("mid", cloud); else { fill("high", cloud); if (kind === "storm") fill(kind, sun); else rule(kind, kind === "rain" || kind === "drizzle" ? wet : cloud, kind === "snow" ? 11 : 13); } });

const HOUR = 3600000;
// Each sky: its ground, and a darker twin for the floor and the card.
const LOOKS = { clearDay: [P("#145EC0", "#0E3566"), P("#0F4A99", "#0A274D")], cloudyDay: [P("#30609E", "#1C3760"), P("#254C80", "#14294A")], rain: [P("#2C4A8C", "#18284F"), P("#213A70", "#101D3B")],
  snow: [P("#3D62A2", "#273C63"), P("#2F4F86", "#1C2D4C")], clearNight: [P("#1D2870", "#141C4F"), P("#141D57", "#0D1338")], cloudyNight: [P("#2B3554", "#1E2640"), P("#1F2740", "#151B2E")] };
const INK = Color.White, SOFT = fade("#FFFFFF", 0.9), TRACK = fade("#FFFFFF", 0.2), SUN = "#FFD15C", K = { ink: INK, soft: SOFT };
const FUR = "#F59E42", BODY = P("#F59E42", "#C46F1C"), CREAM = "#FFE9CF", DARK = "#24120A", PINK = "#F28B95", CHEEK = "#FFB3A0", COAT = "#FFD43B", RED = "#E5484D", CAP = "#8FA3FF", SHADE = "#1C1C1C", WHITE = "#FFFFFF";
const BUBBLE = P("#FFFFFF", "#E6ECF7"), SAYINK = "#1B2440";
const wet = c => (c >= 51 && c <= 67) || (c >= 80 && c <= 82) || c >= 95, white = c => (c >= 71 && c <= 77) || c === 85 || c === 86;
const kind = (c, day) => (white(c) ? "snow" : wet(c) ? "rain" : c >= 3 ? (day ? "cloudyDay" : "cloudyNight") : day ? "clearDay" : "clearNight");
const WORDS = [[0, "Açık"], [1, "Az bulutlu"], [2, "Parçalı bulutlu"], [3, "Kapalı"], [48, "Sisli"], [57, "Çisenti"], [67, "Yağmurlu"], [77, "Karlı"], [82, "Sağanak"], [86, "Kar sağanağı"], [999, "Fırtına"]];
const word = c => WORDS.find(r => c <= r[0])[1];
const skyOf = (c, day, lit) => skyGlyph(c === 0 ? "clear" : c <= 2 ? "partly" : c === 3 ? "cloud" : c <= 48 ? "fog" : c <= 57 ? "drizzle" : white(c) ? "snow" : c >= 95 ? "storm" : "rain", 20, lit ? SUN : INK, SUN, "#9AD8FF", !day);
const isF = ctx => (ctx.state.unit ?? ctx.units.temperature) === "fahrenheit";

// What the cat wears, says and feels. c: weather code, t: °C, rainAt: the hour when rain comes within 6 hours.
const advise = (c, t, day, wind, rainAt) => {
  const warm = t < 8 ? { beanie: true, scarf: true } : t < 16 ? { scarf: true } : {};
  if (c >= 95) return { d: { coat: true, umbrella: true }, mood: "wow", short: "Evde kal!", long: "Fırtına var, mümkünse evde kal." };
  if (wet(c)) return { d: { coat: true, umbrella: true }, mood: "calm", short: "Şemsiyeni al!", long: t < 8 ? "Soğuk ve yağmurlu, yağmurluğunu giy." : "Yağmur yağıyor, şemsiyeni unutma." };
  if (white(c)) return { d: { beanie: true, scarf: true }, mood: "joy", short: "Sıkı giyin!", long: "Kar yağıyor, bere ve atkını tak." };
  if (!day) return { d: { cap: true, scarf: t < 8 }, mood: "calm", night: true, short: "İyi geceler", long: rainAt ? "Saat " + rainAt + " gibi yağmur var, pencereyi kapat." : t < 8 ? "Gece soğuk, sıkı örtün." : "İyi geceler, yarın görüşürüz." };
  if (rainAt) return { d: { ...warm, umbrella: true }, mood: "calm", short: "Yağmur yolda", long: "Saat " + rainAt + " gibi yağmur var, şemsiye al." };
  if (c >= 45) return { d: warm, mood: "calm", short: "Sis var!", long: "Sis var, yolda dikkatli ol." };
  if (wind >= 40) return { d: warm, mood: "calm", short: "Rüzgâr sert!", long: "Rüzgâr sert esiyor, sıkı giyin." };
  if (t < 8) return { d: warm, mood: "calm", short: "Atkını tak!", long: "Hava soğuk, bere ve atkını unutma." };
  if (t < 16) return { d: warm, mood: "happy", short: "Ceketini al", long: "Serin bir gün, ceketini yanına al." };
  if (t >= 28) return { d: { glasses: true }, mood: "joy", short: "Bol su iç!", long: "Çok sıcak! Gözlüğünü tak, bol su iç." };
  if (c <= 1) return { d: { glasses: true }, mood: "joy", short: "Hava harika!", long: "Güneşli ve ılık, tadını çıkar." };
  return { d: {}, mood: "happy", short: "Güzel bir gün", long: "Ilık bir gün, rahat giyin." };
};

// The whole cat in 140 x 140 units, the cat itself in 120 x 120 at (10, 20). pose 0 sits, 1 waves, 2 hops with a heart.
const catParts = (d, mood, pose) => { const sleep = mood === "sleep", wave = pose === 1 && !sleep, hop = pose === 2 && !sleep && !d.umbrella;
  const cat = [form("M84 100C110 106 116 82 106 66C103 61 96 63 98 69C105 84 100 94 84 92Z", FUR),
    d.coat ? oval(16, 8, 88, 76, COAT) : [form("M28 38L30 4L56 22Z", FUR), form("M92 38L90 4L64 22Z", FUR), form("M33 31L34 13L49 23Z", PINK), form("M87 31L86 13L71 23Z", PINK)],
    oval(30, 62, 60, 54, FUR), oval(44, 76, 32, 34, CREAM),
    d.coat ? [form("M34 70L86 70Q97 92 97 116L23 116Q23 92 34 70Z", COAT), oval(57, 84, 6, 6, DARK), oval(57, 98, 6, 6, DARK)] : null,
    oval(22, 14, 76, 64, FUR), d.coat || d.beanie || d.cap ? null : shine(42, 20, 16, 5),
    oval(46, 50, 28, 16, CREAM), form("M56 51L64 51L60 56Z", PINK), faceOf(60, 50, 48, mood, DARK, CHEEK),
    d.glasses ? [rect(38, 36, 20, 13, SHADE, 4), rect(62, 36, 20, 13, SHADE, 4), rect(56, 40, 8, 3, SHADE)] : null,
    d.coat ? form("M20 40C20 4 100 4 100 40Q60 22 20 40Z", COAT) : null,
    d.beanie ? [form("M22 34C22 6 98 6 98 34Z", RED), rect(20, 28, 80, 9, WHITE, 4), oval(53, 2, 14, 14, WHITE)] : null,
    d.cap ? [form("M24 32C30 4 70 2 106 42L90 32Z", CAP), rect(22, 27, 72, 8, WHITE, 4), oval(100, 38, 14, 14, WHITE)] : null,
    d.scarf ? [rect(30, 74, 60, 10, RED, 5), rect(68, 78, 11, 24, RED, 3)] : null,
    oval(wave ? 8 : 38, wave ? 58 : 106, 18, 10, CREAM), oval(d.umbrella ? 82 : 64, d.umbrella ? 64 : 106, 18, 10, CREAM)];
  return [d.umbrella ? [rect(101, 26, 3, 66, DARK), form("M60 28C60 8 80 2 102 2C124 2 138 8 138 28Q128 22 119 28Q110 22 102 28Q93 22 84 28Q75 22 66 28Q63 25 60 28Z", RED)] : null,
    box(10, hop ? 12 : 20, cat), hop ? form("M14 18C14 11 23 9 25 16C27 9 36 11 36 18C36 27 25 31 25 35C25 31 14 27 14 18Z", PINK) : null,
    sleep ? form("M108 6H124V10L114 20H124V24H108V20L118 10H108Z", WHITE) : null]; };
// The face alone, close, in 110 x 56 units: for small, where the cat's fur is the ground.
const faceParts = (d, mood) => [rect(4, 30, 26, 2.5, DARK, 1), rect(6, 37, 24, 2.5, DARK, 1), rect(80, 30, 26, 2.5, DARK, 1), rect(80, 37, 24, 2.5, DARK, 1),
  oval(41, 26, 28, 18, CREAM), form("M52 27L58 27L55 31Z", PINK), faceOf(55, 24, 64, mood, DARK, CHEEK),
  d.glasses ? [rect(28, 12, 22, 15, SHADE, 5), rect(60, 12, 22, 15, SHADE, 5), rect(50, 17, 10, 3, SHADE)] : null];

// All that the sizes share, worked out once for ctx.now. Degrees are kept in Celsius.
const view = ctx => {
  const w = ctx.state.w, F = isF(ctx), deg = v => (v == null ? "–" : Math.round(F ? v * 1.8 + 32 : v) + "°"), zone = w?.zone ?? ctx.timeZone;
  const at = w ? w.hours.filter(h => h.at <= ctx.now).pop() ?? w.hours[0] : null, fresh = !!at && ctx.now - at.at < HOUR;
  const code = w ? (fresh ? at.code : w.code) : 2, temp = w ? (fresh ? at.temp : w.temp) : null, day = w ? (fresh ? at.day : w.day) : true;
  const hour = ms => new Intl.DateTimeFormat("tr-TR", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: zone }).format(new Date(ms));
  const next = w ? w.hours.filter(h => h.at > ctx.now) : [], rain = next.slice(0, 6).find(h => wet(h.code) || h.pop >= 60);
  const tip = w ? advise(code, temp, day, w.wind ?? 0, rain ? hour(rain.at) : null) : { d: {}, mood: "happy", short: "Miyav!", long: "Havaya bakıyorum, birazdan söylerim." };
  const clock = +new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: zone }).format(new Date(ctx.now));
  const pose = (ctx.state.pose + Math.floor(ctx.now / HOUR)) % 3, sleep = !!tip.night && (clock >= 22 || clock < 6) && !(ctx.now - ctx.state.woke < HOUR);
  const mood = sleep ? "sleep" : pose ? "joy" : tip.mood, today = w ? w.days.filter(x => x.at <= ctx.now).pop() ?? w.days[0] : null;
  return { w, F, deg, code, temp, day, hour, next, tip, today, pose, mood, big: deg(temp) + (F ? "F" : "C"), hl: today ? "Y:" + deg(today.hi) + " D:" + deg(today.lo) : "",
    says: sleep ? "Kediyi sev, uyuyor" : ["Kediyi sev, oturuyor", "Kediyi sev, el sallıyor", "Kediyi sev, zıplıyor"][pose] };
};

widget = {
  initialState: { w: null, unit: null, pose: 0, woke: 0 },
  refreshMinutes: 30,
  async load(ctx) {
    const r = await fetch("https://api.open-meteo.com/v1/forecast?latitude=" + LAT.toFixed(2) + "&longitude=" + LON.toFixed(2)
      + "&current=temperature_2m,apparent_temperature,weather_code,is_day,wind_speed_10m&hourly=temperature_2m,apparent_temperature,weather_code,is_day,precipitation_probability"
      + "&daily=temperature_2m_max,temperature_2m_min,weather_code&forecast_days=7&timezone=auto&timeformat=unixtime");
    if (!r.ok) throw new Error("HTTP " + r.status + " for forecast: " + (await r.text()).slice(0, 200));
    const d = await r.json(), h = d.hourly, from = ctx.now - HOUR;
    ctx.state.w = { zone: d.timezone, temp: d.current.temperature_2m, code: d.current.weather_code, day: d.current.is_day === 1, wind: d.current.wind_speed_10m,
      hours: h.time.map((t, i) => ({ at: t * 1000, temp: h.temperature_2m[i], code: h.weather_code[i], day: h.is_day[i] === 1, pop: h.precipitation_probability?.[i] ?? 0 })).filter(x => x.at >= from).slice(0, 36),
      days: d.daily.time.map((t, i) => ({ at: t * 1000, hi: d.daily.temperature_2m_max[i], lo: d.daily.temperature_2m_min[i], code: d.daily.weather_code[i] })) };
  },
  actions: {
    pet(ctx) { ctx.state.pose = (ctx.state.pose + 1) % 3; ctx.state.woke = ctx.now; },
    unit(ctx) { ctx.state.unit = isF(ctx) ? "celsius" : "fahrenheit"; },
    async refresh(ctx) { await widget.load(ctx); },
  },
  leftOut: { small: ["refresh"] },
  timeline(ctx) { const next = Math.ceil((ctx.now + 1000) / HOUR) * HOUR; return Array.from({ length: 6 }, (_, i) => ({ at: next + i * HOUR, state: {} })); },
  render(ctx) {
    const W = ctx.width, H = ctx.height, f = ctx.size, E = edge(ctx), fs = ctx.fontScale, v = view(ctx), { w, deg, code, tip } = v, rest = M.weight(1).fillMaxSize();
    const [sky, FL] = LOOKS[kind(code, v.day)], O = { shell: sky, ink: INK, key: INK, onKey: SAYINK };
    const unit = (m, ...kids) => Row(m.heightIn({ min: 32 }).clickable(action("unit")).semantics({ contentDescription: v.F ? "Celsius göster" : "Fahrenheit göster" }), { verticalAlignment: middle }, kids);
    const key = f === "small" ? null : IconButton(M.align(Alignment.TopEnd).padding({ top: Math.max(8, E - 12), end: Math.max(8, E - 12) }).size(44), { onClick: action("refresh") }, Icon("arrowClockwise", M.size(20), { bold: true, tint: INK, contentDescription: "Yenile" }));
    const cat = (m, h, ...more) => Box(m.clickable(action("pet")), stand(M.fillMaxSize(), 140, h, v.says, catParts(tip.d, v.mood, v.pose), more));
    const bubble = (s, lines, m = M) => Box(m.fillMaxWidth().background(BUBBLE, RoundedCornerShape(16)).padding({ horizontal: 12, vertical: 8 }), say(s, 15, Bold, SAYINK, M, { maxLines: lines }));
    if (f === "small") { const hat = tip.d.coat ? COAT : tip.d.beanie ? RED : tip.d.cap ? CAP : null;
      return shell({ shell: BODY, ink: DARK, key: DARK, onKey: WHITE },
        band(M.fillMaxWidth().height(28), hat ? [rect(0, 0, 1200, 28, hat), tip.d.coat ? null : rect(0, 20, 1200, 8, WHITE)] : [rect(0, 0, 1200, 28, O.shell), form("M" + W * 0.12 + " 28L" + W * 0.2 + " 8L" + W * 0.4 + " 28Z", BODY), form("M" + W * 0.88 + " 28L" + W * 0.8 + " 8L" + W * 0.6 + " 28Z", BODY)]),
        Column(rest.padding({ start: E, end: E, top: 4, bottom: tip.d.scarf ? 6 : 12 }), unit(M.fillMaxWidth(), big(v.big, 34, DARK, M.weight(1))),
          Box(M.weight(1).fillMaxWidth().clickable(action("pet")), { contentAlignment: Alignment.Center }, fit(M.fillMaxSize(), 110, 56, v.says, faceParts(tip.d, v.mood))),
          say(tip.short, 13, Bold, DARK, M.padding({ top: 4 }))),
        tip.d.scarf ? band(M.fillMaxWidth().height(14), rect(0, 0, 1200, 14, RED)) : null); }
    const top = label(K, CITY, null, M.padding({ end: 32 }));
    if (!w) return shell(O, Box(rest, Column(M.fillMaxSize(), Column(M.fillMaxWidth().padding({ horizontal: E, top: E }), top, say(ctx.loadError ? "Hava gelmedi" : "Hava geliyor", 20, Bold, INK, M, { maxLines: 2 })),
      cat(M.weight(1).fillMaxWidth().padding({ horizontal: 16, top: 8 }), 140)), key), floor(12, FL));
    if (H < 160) return shell(O, Row(rest.padding({ horizontal: E, top: 10 }), { verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(8) }, unit(M.weight(1), big(v.big, 34, INK)), say(tip.short, 15, Bold, INK)), floor(10, FL));
    if (H < 280) return shell(O, Box(rest, Row(M.fillMaxSize(),
        cat(M.weight(0.4).fillMaxHeight().padding({ start: 8, top: 8 }), 140),
        Column(M.weight(0.6).fillMaxHeight().padding({ start: 8, end: E, top: E, bottom: 10 }), top, unit(M.fillMaxWidth(), big(v.big, 34, INK, M.weight(1))),
          say(word(code), 15, Normal, SOFT), H >= 200 * fs ? say(v.hl, 15, Normal, SOFT) : null, Spacer(M.weight(1)), bubble(tip.short, 1))), key), floor(12, FL));
    // Tall and large: the cat looks over the card with the rows, paws on its rim.
    const wide = f === "large", out = wide && H >= 480 * fs, strip = out, peek = Math.min(130, Math.max(70, Math.round(H / 4)));
    const headH = E + 18 + (wide ? 58 : 42) * fs + (wide ? 0 : 20 * fs), stripH = strip ? 82 * fs : 0, outH = out ? 56 * fs : 0;
    const room = H - headH - stripH - outH - peek - 22 - (out ? 0 : 22 * fs), k = n => Math.max(1, Math.min(n, fits(room, 34, ctx)));
    const head = Column(M.fillMaxWidth().padding({ horizontal: E, top: E }), top, Row(M.fillMaxWidth(), { verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(8) },
      unit(M.weight(1), big(v.big, wide ? 48 : 34, INK)), wide ? Column({ horizontalAlignment: Alignment.End }, say(word(code), 15, SemiBold, INK), say(v.hl, 15, Normal, SOFT)) : null), wide ? null : say(word(code), 15, Normal, SOFT, M, { maxLines: 1 }));
    const hours = Row(M.fillMaxWidth().padding({ horizontal: E, top: 12 }), { horizontalArrangement: Arrangement.SpaceBetween }, [{ code, temp: v.temp, day: v.day }, ...v.next.slice(0, 5)].slice(0, Math.floor((W - 2 * E) / (48 * fs))).map((h, i) =>
      Column({ horizontalAlignment: Alignment.CenterHorizontally, verticalArrangement: Arrangement.spacedBy(4) }, say(i ? v.hour(h.at) : "Şimdi", 13, i ? Normal : Bold, i ? SOFT : INK), skyOf(h.code, h.day, !i), say(deg(h.temp), 15, i ? SemiBold : Bold, i ? INK : SUN, M, { fontFeatureSettings: "tnum" }))));
    const list = (all, row) => { const n = k(all.length); return LazyColumn(M.weight(1), items(all, { key: x => x.at }, x => Row(M.fillMaxWidth().fillParentMaxHeight(1 / n), { verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(8) }, row(x, x === all[0])))); };
    const days = w.days.filter(x => x.at >= v.today.at), low = Math.min(...days.map(x => x.lo)), span = Math.max(1, Math.max(...days.map(x => x.hi)) - low);
    const rows = wide ? list(days, (x, lit) => [say(lit ? "Bugün" : new Intl.DateTimeFormat("tr-TR", { weekday: "short", timeZone: w.zone }).format(new Date(x.at + 43200000)), 15, lit ? SemiBold : Normal, lit ? SUN : INK, M.width(52 * fs)),
        W < 300 ? null : skyOf(x.code, true, lit), say(deg(x.lo), 15, Normal, SOFT, M.width(36 * fs), { textAlign: TextAlign.End, fontFeatureSettings: "tnum" }),
        Row(M.weight(1).height(8).background(TRACK, CircleShape), Spacer(M.weight(x.lo - low + 0.01)), Box(M.weight(Math.max(0.5, x.hi - x.lo)).fillMaxHeight().background(lit ? SUN : SOFT, CircleShape)), Spacer(M.weight(low + span - x.hi + 0.01))),
        say(deg(x.hi), 15, SemiBold, lit ? SUN : INK, M.width(36 * fs), { textAlign: TextAlign.End, fontFeatureSettings: "tnum" })])
      : list(v.next.slice(0, 12), (h, lit) => [say(v.hour(h.at), 15, lit ? SemiBold : Normal, lit ? SUN : INK, M.weight(1)), W < 160 ? null : skyOf(h.code, h.day, lit), say(deg(h.temp), 15, SemiBold, lit ? SUN : INK, M, { fontFeatureSettings: "tnum" })]);
    return shell(O, Box(M.fillMaxWidth(), head, key), out ? Box(M.padding({ horizontal: E, top: 12 }), bubble(tip.long, 2)) : null, strip ? hours : null,
      cat(M.fillMaxWidth().height(peek).padding({ horizontal: 16, top: 6 }), 104, paws(52, 88, 104, CREAM)),
      Column(M.weight(1).fillMaxWidth().background(FL, RoundedCornerShape({ topStart: 28, topEnd: 28 })).padding({ horizontal: E, top: 10 }),
        out ? null : say(tip.short, 15, Bold, SUN, M.padding({ bottom: 2 }), { maxLines: 2 }), rows), floor(8, FL));
  },
};
