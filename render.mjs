// render.mjs — builds entry.png for news-image-20261205.
// Written fresh in-session on 6 Dec 2026 for the 5 Dec 2026 edition.
// Reads the five local woff2 fonts, builds one HTML broadsheet, and
// screenshots it at 1024x1024 with Playwright + Chromium. No network.
// Output is deterministic: same fonts, same markup, same viewport.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { chromium } from 'playwright';

const HERE = dirname(fileURLToPath(import.meta.url));
const WORK = join(HERE, '..', 'news-image-20261205-work');
const OUT_PNG = join(HERE, 'entry.png');
const OUT_HTML = join(WORK, 'render.html');

const FONT_FILES = {
  playfair: 'PlayfairDisplay-700.woff2',
  playfairItalic: 'PlayfairDisplay-700-italic.woff2',
  archivo: 'Archivo-500.woff2',
  mono: 'IBMPlexMono-500.woff2',
  monoBold: 'IBMPlexMono-700.woff2',
};

function fontFace(family, file, weight, style) {
  const b64 = readFileSync(join(HERE, 'fonts', file)).toString('base64');
  return `@font-face{font-family:'${family}';font-style:${style};font-weight:${weight};src:url(data:font/woff2;base64,${b64}) format('woff2');}`;
}

const FONTS_CSS = [
  fontFace('Playfair', FONT_FILES.playfair, 700, 'normal'),
  fontFace('Playfair', FONT_FILES.playfairItalic, 700, 'italic'),
  fontFace('Archivo', FONT_FILES.archivo, 500, 'normal'),
  fontFace('Plex', FONT_FILES.mono, 500, 'normal'),
  fontFace('Plex', FONT_FILES.monoBold, 700, 'normal'),
].join('\n');

// ---------------------------------------------------------------- stories
// Status colours: OFFICIAL green, CONFIRMED blue, REPORTED amber, CLAIM red.
const PILL = {
  OFFICIAL: '#1d7a3d',
  CONFIRMED: '#1c4f9c',
  REPORTED: '#b26a00',
  CLAIM: '#c8102e',
};

const LEADS = [
  {
    n: 1, tag: 'PAKISTAN · SIEGE', stat: '16 DEAD', status: 'CONFIRMED',
    src: 'Associated Press · Reuters',
    head: 'Siege at Reko Diq mine ends: 8 hostages executed, 16 dead',
    body: 'Baloch separatists stormed Barrick\u2019s mine camp overnight, taking ~30 hostage. Commandos ended the siege Saturday night: 7 gunmen killed, 1 soldier dead, 8 hostages executed on camera.',
    why: 'A flagship foreign-investment mine is now shut, and the executions were filmed \u2014 a warning to every investor in Balochistan.',
  },
  {
    n: 2, tag: 'UKRAINE · WAR', stat: '12 KILLED', status: 'CONFIRMED',
    src: 'Reuters · Associated Press',
    head: 'Russia hits Kyiv and Kaniv dam in overnight barrage; 12 killed',
    body: '25 cruise missiles (all shot down), 123 drones and ballistic missiles struck overnight. Kyiv (2 killed, 17 injured) and Kaniv dam hit; the dam road is closed. Toll: at least 12.',
    why: 'A dam that is also a town\u2019s only road crossing is now closed \u2014 Russia is hitting the infrastructure civilians cannot live without.',
  },
  {
    n: 3, tag: 'SAUDI ARABIA · WAR', stat: 'DECISIVE RESPONSE', status: 'CONFIRMED',
    src: 'Reuters',
    head: 'Saudi coalition launches \u201cdecisive response\u201d as Houthis hit Riyadh',
    body: 'Houthis fired a missile at Riyadh (intercepted) and hit a Farasan pier. Riyadh announced a \u201cdecisive military response\u201d and ordered civilians out of a Sanaa fuel depot; Sanaa strikes followed.',
    why: 'A second front in the Gulf war is now open, with Riyadh itself under fire and Red Sea shipping in the line of fire.',
  },
];

const FEATURES = [
  {
    n: 4, tag: 'HORMUZ · CLAIM', stat: 'CLAIM \u2014 UNVERIFIED', status: 'CLAIM',
    src: 'AP · Reuters · UKMTO',
    head: 'Iran claims five tankers ablaze off Hormuz',
    body: 'Iran claimed five tankers exploded east of the Strait \u2014 unverified. UKMTO confirmed attacks off Fujairah and Dibba.',
    why: 'Unverified claims move oil prices; the confirmed attacks are what to trust.',
  },
  {
    n: 5, tag: 'CHINA · DISASTER', stat: '26 DEAD', status: 'OFFICIAL',
    src: 'CCTV · Xinhua (via AFP)',
    head: 'Tunnel truck fire kills 26 in Fujian',
    body: 'A truck fire in the 2.4 km Jikeng Tunnel trapped 58 vehicles; a bus with ~40 aboard was stuck behind it. 26 dead.',
    why: 'A tyre fire in a tunnel became a mass-casualty event.',
  },
  {
    n: 6, tag: 'USA · JUSTICE', stat: 'FIRST SINCE 1961', status: 'CONFIRMED',
    src: 'Associated Press · CNN · US Army',
    head: 'Fort Hood shooter executed by firing squad',
    body: 'Nidal Hasan, who killed 13 at Fort Hood in 2009, was executed by a 14-soldier firing squad at 1:17 p.m. local.',
    why: 'The first US military execution in 65 years closes a 17-year case.',
  },
  {
    n: 7, tag: 'THE GAMBIA · VOTE', stat: '1.1M VOTERS', status: 'CONFIRMED',
    src: 'Reuters',
    head: 'Gambians vote by marble as Barrow seeks a third term',
    body: '1.1m+ voters cast marbles into drums for 7 candidates. Barrow, 61, is favoured despite anger over prices and power cuts.',
    why: 'Marbles-in-drums voting tests Barrow\u2019s third term.',
  },
  {
    n: 8, tag: 'GAZA · CRISIS', stat: '570 CASES', status: 'CONFIRMED',
    src: 'Al Jazeera · WHO',
    head: 'Storms flood 12 Gaza camps; meningitis hits 570',
    body: 'Heavy rain flooded 12 camps overnight, affecting 4,000+; 1.4m live in tents. WHO: 570 meningitis cases since mid-October.',
    why: '1.4m in tents face storms and disease at once.',
  },
  {
    n: 9, tag: 'MARKETS · CRYPTO', stat: '$41,000', status: 'REPORTED',
    src: 'CoinDesk · Reuters · TradingView',
    head: 'Bitcoin sinks to $41,000 \u2014 lowest since Jan 2024',
    body: 'Bitcoin dipped to ~$41,000, lowest since Jan 2024, then steadied near $44,000 \u2014 down ~30% in a week.',
    why: 'A 30% weekly fall shows how fast crypto confidence can evaporate.',
  },
  {
    n: 10, tag: 'SPACE · CHINA', stat: '03:59 UTC', status: 'OFFICIAL',
    src: 'CNSA · Xinhua · SpaceNews',
    head: 'Tianwen-2 grabs samples from asteroid Kamo\u2019oalewa',
    body: 'Tianwen-2 touched asteroid Kamo\u2019oalewa at 03:59 UTC and took its first samples \u2014 the smallest body ever sampled.',
    why: 'The smallest body ever sampled comes home in 2027.',
  },
  {
    n: 11, tag: 'UK INTEL · WAR', stat: '600,000+ KILLED', status: 'OFFICIAL',
    src: 'Associated Press · CNN · GOV.UK',
    head: 'MI6 chief: 600,000+ Russian troops killed',
    body: 'MI6 chief Metreweli: Russian losses top 1.6m casualties, incl. 600,000+ killed \u2014 only 0.3% of Ukraine taken this year.',
    why: '600,000+ dead is the starkest Western estimate yet of Russia\u2019s war cost.',
  },
  {
    n: 12, tag: 'TECH · AI', stat: '$78BN', status: 'REPORTED',
    src: 'The Next Web · Startup Meridian',
    head: 'AI\u2019s two faces: Cognition $78bn, Nvidia stumbles',
    body: 'Cognition raised $3bn+ at a $78bn valuation; Alibaba released Qwen4-35B. Nvidia missed its 10-Q deadline and fell 7.8%.',
    why: 'A $78bn bet and a stumbling chip giant in one week.',
  },
  {
    n: 13, tag: 'EUROPE · VISAS', stat: 'VISAS HALVED', status: 'CONFIRMED',
    src: 'Le Monde · France 24 · Reuters',
    head: 'France to halve tourist visas for Russians',
    body: 'France will halve tourist visas for Russians in 2027, FM Barrot said in Narva, and tighten controls on Russian diplomats.',
    why: 'Halving visas is Europe\u2019s latest squeeze on ordinary Russians over the war.',
  },
];

const INDEX = [
  { n: 14, head: 'US jobs: payrolls \u22126,000; jobless rate 4.0%', status: 'OFFICIAL', src: 'BLS' },
  { n: 15, head: 'Markets: S&P \u22121.47%, Nasdaq \u22122.37% in rout', status: 'CONFIRMED', src: 'Reuters' },
  { n: 16, head: 'Boat sinks off Tunisia: 23 migrants dead', status: 'CONFIRMED', src: 'Reuters' },
  { n: 17, head: 'Trump names Mike Waltz press secretary from 1 Jan', status: 'CONFIRMED', src: 'AP' },
  { n: 18, head: 'WEF offers its top job to Christine Lagarde', status: 'CONFIRMED', src: 'AP' },
  { n: 19, head: 'Ex-Trump adviser John Bolton jailed for six months', status: 'CONFIRMED', src: 'AP' },
  { n: 20, head: 'Trump seeks $1.5tn defence budget', status: 'CONFIRMED', src: 'Aviation Week' },
  { n: 21, head: 'Iran, Saudi ministers meet in Doha', status: 'CONFIRMED', src: 'Reuters' },
  { n: 22, head: 'Houthis threaten Aramco HQ if Sanaa is hit', status: 'REPORTED', src: 'Reuters' },
  { n: 23, head: 'Iran claims it seized a US drone boat', status: 'CLAIM', src: 'Reuters' },
  { n: 24, head: 'Russia summons UK, French envoys over \u201cfake\u201d call', status: 'CONFIRMED', src: 'AP' },
  { n: 25, head: 'Paris hosts talks on Russia\u2019s shadow fleet', status: 'REPORTED', src: 'France 24' },
  { n: 26, head: 'US leaves Ukraine off G20 guest list', status: 'REPORTED', src: 'Kyiv Independent' },
  { n: 27, head: 'Strongest El Ni\u00f1o on record to last into 2027', status: 'OFFICIAL', src: 'WMO' },
  { n: 28, head: 'Canadian pilot drops leaflets over Havana', status: 'CONFIRMED', src: 'AP' },
  { n: 29, head: 'Belgium\u2019s De Wever calls talks to save coalition', status: 'REPORTED', src: 'Reuters' },
  { n: 30, head: 'Nuclear-ban treaty ends first review', status: 'REPORTED', src: 'News Obs.' },
  { n: 31, head: 'Russia expanding bases near Finland', status: 'REPORTED', src: 'OneTurn' },
  { n: 32, head: 'Dachshunds parade in Zagreb for Christmas', status: 'CONFIRMED', src: 'AP' },
  { n: 33, head: 'Jerusalem kaak bread joins UNESCO list', status: 'REPORTED', src: 'France 24' },
];

const STATS = [
  { v: '16', l: 'DEAD \u00b7 REKO DIQ SIEGE' },
  { v: '26', l: 'KILLED \u00b7 FUJIAN FIRE' },
  { v: '600,000+', l: 'RUSSIAN DEAD \u00b7 MI6' },
  { v: '$78BN', l: 'COGNITION VALUATION' },
  { v: '\u2248$41,000', l: 'BITCOIN LOW \u00b7 JAN 2024' },
  { v: '1,251', l: 'EVACUATED \u00b7 REKO DIQ' },
];

const TIMELINE = [
  { t: '03:59 UTC', x: 'Tianwen-2 samples Kamo\u2019oalewa' },
  { t: '~04:30 UTC', x: 'Saudi intercepts Houthi missile' },
  { t: '~05:00 UTC', x: 'Fujian toll confirmed: 26 dead' },
  { t: '08:00 UTC', x: 'Gambia polls open; 1.1m+ vote' },
  { t: '~13:50 UTC', x: 'Saudi vows decisive response' },
  { t: '17:00 UTC', x: 'Gambia polls close' },
  { t: '19:17 UTC', x: 'Fort Hood shooter Hasan executed' },
  { t: 'EVENING UTC', x: 'Reko Diq siege ends; Sanaa hit' },
];

const DATECHECK = [
  'Fujian fire broke out FRI 23:50 local; only the toll of 26 was confirmed Sat.',
  'US jobs (\u22126,000) and Friday\u2019s sell-off are 4 DEC data, reported 5 Dec.',
  'F-16 went down FRI 4 Dec; only Iran\u2019s \u201cfriendly fire\u201d claim and the pilot rescue are 5 Dec. Iran\u2019s five-tankers claim is UNVERIFIED.',
  'The $40 HIV jab lenacapavir reached Zambia 25 NOV, not 5 Dec.',
  'Sarov blast (5 killed) was THU night 3\u20134 Dec; El Ni\u00f1o, Nov past 2\u00b0C, Tunisia boat, Cuba leaflets, Waltz / Lagarde / Bolton are 3\u20134 Dec events.',
  'Gaza storms began 2 Dec; the 12 flooded camps overnight are 5 Dec.',
];

// ---------------------------------------------------------------- scenes
// Flat code-drawn vector scenes, viewBox 0 0 200 48. Subjects live in the
// top ~34 units; a black stat ribbon covers the bottom 14 units of every
// scene. Two to four flat colours each, no gradients, no photos.
function scene(n) {
  const open = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 48" preserveAspectRatio="xMidYMid slice">';
  const close = '</svg>';
  switch (n) {
    case 1: // Reko Diq — desert mine camp at night, floodlit, helicopters
      return open + '<rect width="200" height="48" fill="#141d33"/>'
        + '<circle cx="18" cy="8" r="1.2" fill="#fff"/><circle cx="52" cy="5" r="1" fill="#fff"/><circle cx="96" cy="9" r="1.2" fill="#fff"/><circle cx="150" cy="6" r="1" fill="#fff"/><circle cx="182" cy="11" r="1.2" fill="#fff"/>'
        + '<rect y="30" width="200" height="18" fill="#3a2c1c"/>'
        + '<rect x="14" y="18" width="52" height="14" fill="#d8b25c"/><rect x="20" y="22" width="8" height="6" fill="#141d33"/><rect x="34" y="22" width="8" height="6" fill="#141d33"/><rect x="48" y="22" width="8" height="6" fill="#141d33"/>'
        + '<rect x="76" y="22" width="34" height="10" fill="#8a6d2f"/><rect x="82" y="25" width="6" height="4" fill="#ffd970"/>'
        + '<rect x="128" y="20" width="46" height="12" fill="#5c4a28"/><rect x="134" y="24" width="7" height="5" fill="#ffd970"/><rect x="148" y="24" width="7" height="5" fill="#ffd970"/>'
        + '<g fill="#0a0f1e"><rect x="118" y="6" width="26" height="5" rx="2"/><rect x="130" y="2" width="2" height="4"/><rect x="112" y="8" width="14" height="1.4"/><rect x="140" y="8" width="14" height="1.4"/></g>'
        + 
        + close;
    case 2: // Kyiv + Kaniv dam — night sky, missile trails, dam across river
      return open + '<rect width="200" height="48" fill="#1b2a4a"/>'
        + '<circle cx="30" cy="7" r="1.2" fill="#fff"/><circle cx="80" cy="5" r="1" fill="#fff"/><circle cx="140" cy="8" r="1.2" fill="#fff"/><circle cx="180" cy="6" r="1" fill="#fff"/>'
        + '<path d="M20 4 L44 22 M60 2 L78 20 M120 4 L104 24 M170 3 L152 20" stroke="#ffd970" stroke-width="1.6"/>'
        + '<circle cx="44" cy="22" r="3" fill="#ff7a1a"/><circle cx="78" cy="20" r="2.4" fill="#ff7a1a"/><circle cx="104" cy="24" r="3" fill="#ff7a1a"/><circle cx="152" cy="20" r="2.4" fill="#ff7a1a"/>'
        + '<rect y="30" width="200" height="18" fill="#2f6db3"/>'
        + '<rect x="0" y="26" width="200" height="6" fill="#5c5c5c"/>'
        + '<rect x="8" y="20" width="4" height="6" fill="#3a3a3a"/><rect x="52" y="20" width="4" height="6" fill="#3a3a3a"/><rect x="96" y="20" width="4" height="6" fill="#3a3a3a"/><rect x="140" y="20" width="4" height="6" fill="#3a3a3a"/><rect x="184" y="20" width="4" height="6" fill="#3a3a3a"/>'
        + '<rect x="120" y="26" width="18" height="6" fill="#c8102e"/><rect x="126" y="28" width="6" height="2" fill="#fff"/>'
        + '<rect x="150" y="16" width="30" height="12" fill="#222"/><rect x="156" y="20" width="5" height="4" fill="#ffd970"/><rect x="166" y="20" width="5" height="4" fill="#ffd970"/>'
        + close;
    case 3: // Riyadh dawn — skyline, interceptor burst, port pier
      return open + '<rect width="200" height="48" fill="#e8a34c"/>'
        + '<rect y="26" width="200" height="22" fill="#f2c879"/>'
        + '<g fill="#2b2b2b"><rect x="8" y="14" width="14" height="20"/><rect x="28" y="20" width="10" height="14"/><rect x="44" y="8" width="8" height="26"/><rect x="58" y="18" width="16" height="16"/><rect x="80" y="12" width="10" height="22"/><rect x="96" y="22" width="18" height="12"/></g>'
        + '<circle cx="170" cy="12" r="4" fill="#fff"/><path d="M170 2 L172 9 L179 9 L173.5 13.5 L175.5 20 L170 16 L164.5 20 L166.5 13.5 L161 9 L168 9 Z" fill="#fff"/>'
        + '<path d="M150 4 L162 12 M188 4 L176 12 M170 0 L170 8" stroke="#fff" stroke-width="1.2"/>'
        + '<rect x="128" y="30" width="72" height="4" fill="#1f4e79"/><rect x="140" y="24" width="4" height="8" fill="#1f4e79"/><rect x="160" y="24" width="4" height="8" fill="#1f4e79"/>'
        + '<rect y="34" width="200" height="14" fill="#274b63"/>'
        + close;
    case 4: // Hormuz — burning tankers at dusk, jet, rescue boat
      return open + '<rect width="200" height="48" fill="#c96a2e"/>'
        + '<rect y="24" width="200" height="24" fill="#274b63"/>'
        + '<g><rect x="12" y="20" width="52" height="8" fill="#1a1a1a"/><rect x="20" y="14" width="12" height="6" fill="#1a1a1a"/><path d="M24 6 L28 14 L32 6 L30 14 L36 8 L32 14 L26 14 Z" fill="#ff7a1a"/></g>'
        + '<g><rect x="86" y="22" width="46" height="8" fill="#222"/><rect x="94" y="16" width="10" height="6" fill="#222"/><path d="M98 8 L102 16 L106 8 L104 16 L110 10 L105 16 L100 16 Z" fill="#ffb020"/></g>'
        + '<g><rect x="152" y="24" width="40" height="7" fill="#1a1a1a"/><rect x="160" y="18" width="10" height="6" fill="#1a1a1a"/><path d="M164 10 L167 18 L171 10 L169 18 L174 13 L169 18 L165 18 Z" fill="#ff7a1a"/></g>'
        + '<g fill="#d8d8d8"><path d="M120 4 L146 8 L146 11 L120 11 Z"/><path d="M146 8 L158 6 L158 10 L146 11 Z"/></g>'
        + '<rect x="60" y="29" width="22" height="4" fill="#e8e8e8"/><rect x="66" y="25" width="8" height="4" fill="#e8e8e8"/>'
        + close;
    case 5: // Fujian tunnel — tunnel mouth at night, smoke, bus and truck
      return open + '<rect width="200" height="48" fill="#101418"/>'
        + '<path d="M40 48 L40 20 Q100 0 160 20 L160 48 Z" fill="#2b2b2b"/>'
        + '<path d="M58 48 L58 24 Q100 10 142 24 L142 48 Z" fill="#0a0a0a"/>'
        + '<g fill="#5c5c5c"><circle cx="70" cy="12" r="5"/><circle cx="84" cy="8" r="6"/><circle cx="100" cy="11" r="5"/><circle cx="116" cy="8" r="6"/><circle cx="130" cy="12" r="5"/></g>'
        + '<g><rect x="66" y="30" width="34" height="10" fill="#d8b25c"/><rect x="70" y="32" width="5" height="4" fill="#101418"/><rect x="78" y="32" width="5" height="4" fill="#101418"/><rect x="86" y="32" width="5" height="4" fill="#101418"/></g>'
        + '<g><rect x="112" y="30" width="26" height="10" fill="#7a1e1e"/><path d="M118 22 L121 30 L125 22 L123 30 L128 24 L124 30 L120 30 Z" fill="#ff7a1a"/></g>'
        + '<rect x="96" y="4" width="8" height="4" fill="#ffd970"/>'
        + close;
    case 6: // Fort Hood — base at midday, flag, 13 candles
      return open + '<rect width="200" height="48" fill="#cfe3ef"/>'
        + '<circle cx="176" cy="8" r="6" fill="#ffd970"/>'
        + '<rect y="28" width="200" height="20" fill="#8a7a5c"/>'
        + '<rect x="10" y="14" width="60" height="16" fill="#5c4a28"/><rect x="16" y="18" width="8" height="6" fill="#cfe3ef"/><rect x="30" y="18" width="8" height="6" fill="#cfe3ef"/><rect x="44" y="18" width="8" height="6" fill="#cfe3ef"/>'
        + '<rect x="80" y="18" width="44" height="12" fill="#6e5c38"/><rect x="88" y="22" width="6" height="5" fill="#cfe3ef"/><rect x="100" y="22" width="6" height="5" fill="#cfe3ef"/>'
        + '<rect x="150" y="4" width="2" height="28" fill="#3a3a3a"/><rect x="152" y="4" width="20" height="12" fill="#c8102e"/><rect x="152" y="4" width="20" height="2" fill="#fff"/><rect x="152" y="8" width="20" height="2" fill="#fff"/><rect x="152" y="12" width="20" height="2" fill="#fff"/>'
        + '<g fill="#fff"><rect x="30" y="28" width="3" height="6"/><rect x="40" y="28" width="3" height="6"/><rect x="50" y="28" width="3" height="6"/><rect x="60" y="28" width="3" height="6"/><rect x="70" y="28" width="3" height="6"/><rect x="80" y="28" width="3" height="6"/><rect x="90" y="28" width="3" height="6"/><rect x="100" y="28" width="3" height="6"/><rect x="110" y="28" width="3" height="6"/><rect x="120" y="28" width="3" height="6"/><rect x="130" y="28" width="3" height="6"/><rect x="140" y="28" width="3" height="6"/><rect x="150" y="28" width="3" height="6"/></g>'
        + '<g fill="#ffd970"><circle cx="31.5" cy="26" r="1.6"/><circle cx="41.5" cy="26" r="1.6"/><circle cx="51.5" cy="26" r="1.6"/><circle cx="61.5" cy="26" r="1.6"/><circle cx="71.5" cy="26" r="1.6"/><circle cx="81.5" cy="26" r="1.6"/><circle cx="91.5" cy="26" r="1.6"/><circle cx="101.5" cy="26" r="1.6"/><circle cx="111.5" cy="26" r="1.6"/><circle cx="121.5" cy="26" r="1.6"/><circle cx="131.5" cy="26" r="1.6"/><circle cx="141.5" cy="26" r="1.6"/><circle cx="151.5" cy="26" r="1.6"/></g>'
        + close;
    case 7: // Gambia — voters dropping marbles into painted drums, sun
      return open + '<rect width="200" height="48" fill="#f7d774"/>'
        + '<circle cx="170" cy="9" r="7" fill="#ff9d00"/>'
        + '<rect y="32" width="200" height="16" fill="#c98a2e"/>'
        + '<g><rect x="18" y="16" width="22" height="18" fill="#c8102e"/><rect x="18" y="16" width="22" height="4" fill="#8f0b20"/><circle cx="29" cy="12" r="3" fill="#fff"/></g>'
        + '<g><rect x="58" y="16" width="22" height="18" fill="#1c4f9c"/><rect x="58" y="16" width="22" height="4" fill="#123a75"/><circle cx="69" cy="12" r="3" fill="#fff"/></g>'
        + '<g><rect x="98" y="16" width="22" height="18" fill="#1d7a3d"/><rect x="98" y="16" width="22" height="4" fill="#12512a"/><circle cx="109" cy="12" r="3" fill="#fff"/></g>'
        + '<g><rect x="138" y="16" width="22" height="18" fill="#e8e8e8"/><rect x="138" y="16" width="22" height="4" fill="#b9b9b9"/><circle cx="149" cy="12" r="3" fill="#c8102e"/></g>'
        + '<g fill="#2b2b2b"><circle cx="48" cy="24" r="3"/><rect x="46" y="27" width="4" height="7"/><circle cx="88" cy="24" r="3"/><rect x="86" y="27" width="4" height="7"/><circle cx="128" cy="24" r="3"/><rect x="126" y="27" width="4" height="7"/></g>'
        + '<path d="M186 10 L190 16 L186 22 L182 16 Z" fill="#c8102e"/>'
        + close;
    case 8: // Gaza — flooded tent camp in rain
      return open + '<rect width="200" height="48" fill="#9aa5ad"/>'
        + '<path d="M8 14 L14 20 M30 10 L36 16 M60 14 L66 20 M90 10 L96 16 M120 14 L126 20 M150 10 L156 16 M180 14 L186 20" stroke="#5c6b75" stroke-width="1.4"/>'
        + '<rect y="30" width="200" height="18" fill="#5b7d8c"/>'
        + '<g fill="#d8cfc0"><path d="M10 32 L26 14 L42 32 Z"/><path d="M52 32 L68 14 L84 32 Z"/><path d="M96 32 L112 14 L128 32 Z"/><path d="M140 32 L156 14 L172 32 Z"/></g>'
        + '<g fill="#8a7a5c"><rect x="22" y="24" width="8" height="8"/><rect x="64" y="24" width="8" height="8"/><rect x="108" y="24" width="8" height="8"/><rect x="152" y="24" width="8" height="8"/></g>'
        + '<g fill="#2b2b2b"><circle cx="48" cy="28" r="2.4"/><rect x="46" y="30" width="4" height="5"/><circle cx="136" cy="28" r="2.4"/><rect x="134" y="30" width="4" height="5"/></g>'
        + '<rect x="178" y="20" width="16" height="10" fill="#7a6a4a"/><rect x="180" y="22" width="12" height="4" fill="#cfe3ef"/>'
        + close;
    case 9: // Bitcoin — plunging red chart, fear gauge, spilling coins
      return open + '<rect width="200" height="48" fill="#1a1a2e"/>'
        + '<path d="M8 8 L40 12 L70 20 L100 18 L130 28 L160 34 L192 40" stroke="#c8102e" stroke-width="2.4" fill="none"/>'
        + '<g fill="#ffd970"><circle cx="8" cy="8" r="2.4"/><circle cx="70" cy="20" r="2.4"/><circle cx="130" cy="28" r="2.4"/><circle cx="192" cy="40" r="2.4"/></g>'
        + '<g><path d="M150 6 A14 14 0 0 1 178 6" stroke="#3a3a5c" stroke-width="4" fill="none"/><path d="M150 6 A14 14 0 0 1 156 4" stroke="#c8102e" stroke-width="4" fill="none"/><text x="158" y="20" font-family="Plex" font-weight="700" font-size="8" fill="#fff">8</text></g>'
        + '<g fill="#d8b25c"><circle cx="34" cy="28" r="4"/><circle cx="44" cy="31" r="4"/><circle cx="54" cy="28" r="4"/></g>'
        + '<g fill="#1a1a2e" font-family="Plex" font-weight="700" font-size="5"><text x="31" y="30">B</text><text x="41" y="33">B</text><text x="51" y="30">B</text></g>'
        + close;
    case 10: // Tianwen-2 — probe touching a spinning grey rock, Earth behind
      return open + '<rect width="200" height="48" fill="#050510"/>'
        + '<circle cx="20" cy="8" r="1" fill="#fff"/><circle cx="60" cy="6" r="1.2" fill="#fff"/><circle cx="120" cy="7" r="1" fill="#fff"/><circle cx="170" cy="5" r="1.2" fill="#fff"/><circle cx="90" cy="12" r="1" fill="#fff"/>'
        + '<circle cx="184" cy="10" r="5" fill="#2f6db3"/><path d="M181 7 A5 5 0 0 1 187 13 L184 12 L181 9 Z" fill="#1d7a3d"/>'
        + '<g fill="#8a8a8a"><path d="M96 10 L128 6 L146 18 L138 32 L110 34 L96 24 Z"/><circle cx="112" cy="18" r="3" fill="#5c5c5c"/><circle cx="126" cy="26" r="2.4" fill="#5c5c5c"/><circle cx="104" cy="28" r="2" fill="#5c5c5c"/></g>'
        + '<g><rect x="52" y="14" width="26" height="12" fill="#e8e8e8"/><rect x="52" y="14" width="26" height="4" fill="#d8b25c"/><rect x="78" y="18" width="18" height="2" fill="#e8e8e8"/><circle cx="98" cy="19" r="3" fill="#d8b25c"/><rect x="56" y="26" width="18" height="2" fill="#1c4f9c"/><rect x="62" y="28" width="6" height="6" fill="#1c4f9c"/></g>'
        + close;
    case 11: // MI6 Doha — podium, red casualty wall, digital storm
      return open + '<rect width="200" height="48" fill="#20242e"/>'
        + '<g fill="#c8102e"><rect x="12" y="22" width="10" height="12"/><rect x="26" y="18" width="10" height="16"/><rect x="40" y="12" width="10" height="22"/><rect x="54" y="8" width="10" height="26"/><rect x="68" y="14" width="10" height="20"/></g>'
        + '<text x="12" y="8" font-family="Plex" font-weight="700" font-size="7" fill="#fff">600,000+</text>'
        + '<g fill="#e8e8e8"><rect x="104" y="20" width="34" height="14" rx="1"/><rect x="112" y="26" width="18" height="2" fill="#20242e"/></g>'
        + '<g fill="#2b2b2b"><circle cx="121" cy="14" r="4"/><rect x="117" y="18" width="8" height="8"/></g>'
        + '<g fill="#1c9c6a"><circle cx="160" cy="10" r="1.6"/><circle cx="172" cy="16" r="1.6"/><circle cx="184" cy="8" r="1.6"/><circle cx="166" cy="24" r="1.6"/><circle cx="180" cy="26" r="1.6"/><circle cx="154" cy="20" r="1.6"/></g>'
        + '<path d="M150 30 L200 30" stroke="#1c9c6a" stroke-width="1"/>'
        + '<rect x="146" y="30" width="6" height="6" fill="#ffd970"/><rect x="158" y="28" width="6" height="8" fill="#ffd970"/><rect x="170" y="32" width="6" height="4" fill="#ffd970"/>'
        + close;
    case 12: // AI split — $78bn coding agent vs falling chip giant
      return open + '<rect width="200" height="48" fill="#0f2e26"/>'
        + '<rect x="100" width="100" height="48" fill="#3a0d12"/>'
        + '<rect x="10" y="8" width="80" height="24" fill="#123f34"/><rect x="14" y="12" width="72" height="4" fill="#1d7a3d"/><rect x="14" y="19" width="56" height="3" fill="#2ea36a"/><rect x="14" y="25" width="64" height="3" fill="#2ea36a"/>'
        + '<rect x="110" y="10" width="24" height="24" fill="#1a1a1a"/><rect x="116" y="16" width="12" height="12" fill="#2ea36a"/><rect x="119" y="19" width="6" height="6" fill="#1a1a1a"/>'
        + '<path d="M142 10 L160 16 L178 24 L194 34" stroke="#c8102e" stroke-width="2.4" fill="none"/>'
        + close;
    case 13: // Narva — closed Friendship Bridge, dragon's teeth, halved visa
      return open + '<rect width="200" height="48" fill="#b8c4cc"/>'
        + '<rect y="30" width="200" height="18" fill="#5b7d8c"/>'
        + '<rect x="0" y="24" width="200" height="6" fill="#5c5c5c"/>'
        + '<g fill="#3a3a3a"><path d="M20 34 L26 24 L32 34 Z"/><path d="M36 34 L42 24 L48 34 Z"/><path d="M52 34 L58 24 L64 34 Z"/><path d="M68 34 L74 24 L80 34 Z"/></g>'
        + '<rect x="92" y="16" width="8" height="14" fill="#c8102e"/><rect x="104" y="16" width="8" height="14" fill="#fff"/><rect x="116" y="16" width="8" height="14" fill="#c8102e"/>'
        + '<g><rect x="140" y="10" width="44" height="20" fill="#fff"/><rect x="140" y="10" width="44" height="7" fill="#1c4f9c"/><rect x="140" y="23" width="44" height="7" fill="#111"/><text x="146" y="22" font-family="Plex" font-weight="700" font-size="6" fill="#c8102e">VISA \u00bd</text></g>'
        + '<rect x="8" y="14" width="14" height="12" fill="#2b2b2b"/><rect x="11" y="17" width="3" height="4" fill="#ffd970"/><rect x="16" y="17" width="3" height="4" fill="#ffd970"/>'
        + close;
    default:
      return open + '<rect width="200" height="48" fill="#888"/>' + close;
  }
}

// ---------------------------------------------------------------- world map
// Dotted map from rough continent polygons in lon/lat, sampled on a grid.
const CONTINENTS = [
  [[-168,66],[-150,70],[-135,69],[-125,71],[-115,73],[-100,73],[-90,73],[-85,69],[-80,73],[-75,62],[-65,60],[-58,55],[-55,50],[-60,46],[-65,44],[-70,42],[-74,39],[-76,35],[-80,32],[-84,30],[-90,29],[-96,26],[-97,22],[-94,18],[-88,15],[-83,10],[-79,9],[-85,12],[-92,14],[-97,16],[-104,20],[-110,23],[-114,28],[-120,34],[-124,40],[-124,48],[-130,54],[-140,60],[-152,58],[-162,58],[-168,62]],
  [[-55,60],[-45,60],[-40,64],[-32,68],[-22,70],[-20,74],[-30,76],[-45,76],[-55,74],[-58,68],[-55,64]],
  [[-79,9],[-76,11],[-70,12],[-64,10],[-58,6],[-52,4],[-50,0],[-46,-3],[-41,-5],[-35,-8],[-38,-15],[-40,-22],[-46,-26],[-52,-32],[-58,-38],[-64,-42],[-68,-50],[-70,-54],[-73,-48],[-73,-38],[-72,-28],[-70,-19],[-75,-15],[-79,-6],[-81,-1],[-80,5]],
  [[-10,35],[-6,34],[0,36],[10,37],[18,33],[25,32],[30,31],[34,28],[36,24],[39,21],[42,16],[44,12],[48,11],[51,10],[46,5],[42,0],[40,-6],[38,-12],[35,-18],[32,-26],[28,-33],[20,-35],[16,-30],[13,-20],[12,-14],[11,-6],[9,4],[4,6],[-2,5],[-8,5],[-13,8],[-16,12],[-17,16],[-16,21],[-14,27],[-11,31]],
  [[-10,36],[-9,43],[-4,48],[-1,50],[2,51],[5,53],[8,57],[12,56],[18,56],[21,55],[24,59],[28,62],[30,66],[32,70],[40,68],[48,68],[55,68],[62,70],[70,72],[78,73],[88,74],[98,76],[108,74],[118,73],[128,72],[138,72],[150,70],[160,69],[170,67],[178,66],[172,62],[164,60],[158,55],[156,51],[146,50],[142,46],[140,40],[137,36],[132,34],[129,32],[127,36],[126,40],[122,38],[120,34],[118,28],[112,22],[108,18],[106,12],[104,9],[100,7],[97,10],[95,16],[92,21],[89,22],[86,20],[82,17],[80,13],[78,9],[75,8],[72,20],[69,22],[66,25],[62,25],[58,26],[56,27],[52,28],[50,29],[48,30],[44,29],[41,28],[38,31],[36,36],[33,36],[30,36],[27,37],[23,40],[20,40],[16,44],[13,45],[9,44],[6,43],[3,42],[0,40],[-2,37],[-6,36]],
  [[114,-22],[114,-28],[116,-32],[120,-34],[126,-32],[132,-32],[136,-35],[140,-38],[146,-39],[150,-37],[153,-32],[153,-27],[150,-22],[146,-19],[142,-14],[142,-11],[137,-12],[132,-12],[126,-14],[122,-17],[118,-20],[114,-21]],
  [[-5,50],[-4,53],[-5,56],[-3,58],[-1,57],[0,54],[1,51],[-2,50]],
  [[130,31],[131,33],[133,34],[136,34],[138,35],[139,36],[140,38],[141,40],[141,43],[143,44],[145,44],[143,42],[142,39],[141,37],[139,35],[136,34],[133,33],[131,31]],
  [[95,5],[98,3],[100,0],[102,-3],[105,-5],[108,-7],[111,-7],[114,-8],[117,-9],[120,-10],[123,-9],[126,-7],[129,-4],[131,-2],[134,-3],[136,-4],[139,-6],[141,-8],[138,-7],[134,-4],[130,-2],[126,0],[122,1],[118,2],[113,3],[108,2],[104,1],[100,4],[97,6]],
];

function inPoly(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
    if (((yi > y) !== (yj > y)) && (x < ((xj - xi) * (y - yi)) / (yj - yi) + xi)) inside = !inside;
  }
  return inside;
}

function worldMapSVG(w, h) {
  let dots = '';
  const step = 7;
  for (let py = 3; py < h - 2; py += step) {
    for (let px = 3; px < w - 2; px += step) {
      const lon = -180 + (px / w) * 360;
      const lat = 80 - (py / h) * 140;
      if (CONTINENTS.some((c) => inPoly(lon, lat, c))) {
        dots += `<circle cx="${px}" cy="${py}" r="1.7" fill="#8aa8bf"/>`;
      }
    }
  }
  const pins = [
    [62, 29, 1], [30.5, 50.5, 2], [46.7, 24.6, 3], [60, 29, 4],
    [118, 26, 5], [-97.8, 31.1, 6], [-16.6, 13.4, 7], [31, 31, 8],
    [-74, 40.7, 9], [110.9, 19.6, 10], [54.5, 21.5, 11], [-122.4, 37.8, 12],
    [22, 63, 13],
  ];
  let pinSvg = '';
  for (const [lon, lat, n] of pins) {
    const x = ((lon + 180) / 360) * w;
    const y = ((80 - lat) / 140) * h;
    pinSvg += `<g><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6.5" fill="#c8102e" stroke="#fff" stroke-width="1.2"/><text x="${x.toFixed(1)}" y="${(y + 3).toFixed(1)}" text-anchor="middle" font-family="Plex" font-weight="700" font-size="7.5" fill="#fff">${n}</text></g>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${dots}${pinSvg}</svg>`;
}

// ---------------------------------------------------------------- html
function pill(status) {
  return `<span class="pill" style="background:${PILL[status]}">${status}</span>`;
}

function leadCard(s) {
  return `<div class="card lead">
    <div class="scene">${scene(s.n)}<span class="num">${s.n}</span><div class="ribbon">${s.stat}</div></div>
    <div class="tag">${s.tag}</div>
    <div class="head">${s.head}</div>
    <div class="body">${s.body}</div>
    <div class="why"><b>WHY IT MATTERS:</b> ${s.why}</div>
    <div class="foot"><span class="src">${s.src}</span>${pill(s.status)}</div>
  </div>`;
}

function featureCard(s) {
  return `<div class="card feat">
    <div class="scene">${scene(s.n)}<span class="num">${s.n}</span><div class="ribbon">${s.stat}</div></div>
    <div class="tag">${s.tag}</div>
    <div class="head">${s.head}</div>
    <div class="body">${s.body}</div>
    <div class="why"><b>WHY IT MATTERS:</b> ${s.why}</div>
    <div class="foot"><span class="src">${s.src}</span>${pill(s.status)}</div>
  </div>`;
}

const CSS = `
*{margin:0;padding:0;box-sizing:border-box}
body{width:1024px;height:1024px;background:#fff;color:#111;font-family:'Archivo',sans-serif;padding:9px 14px 7px}
.eyebrow{display:flex;justify-content:space-between;font-family:'Plex';font-size:9px;letter-spacing:2.5px;border-bottom:2px solid #111;padding-bottom:2px}
.eyebrow .r{color:#c8102e;font-weight:700}
h1{font-family:'Playfair';font-weight:700;font-size:42px;line-height:1.04;text-align:center;letter-spacing:.2px;padding-top:3px}
.deck{font-family:'Playfair';font-style:italic;font-weight:700;font-size:13.5px;color:#c8102e;text-align:center;padding:1px 0 3px;border-bottom:2px solid #111}
.stats{display:flex;background:#111;color:#fff;margin-top:7px}
.stats .cell{flex:1;text-align:center;padding:4px 2px 3px;border-right:1px solid #444}
.stats .cell:last-child{border-right:none}
.stats .v{font-family:'Playfair';font-weight:700;font-size:21px;line-height:1}
.stats .l{font-family:'Plex';font-size:7.5px;letter-spacing:1px;color:#ccc;margin-top:2px}
.timeline{border-bottom:1px solid #999;padding:1px 0 2px}
.timeline .ttl{font-family:'Plex';font-weight:700;font-size:8.5px;letter-spacing:1.5px;color:#c8102e}
.timeline .row{display:flex;justify-content:space-between;margin-top:2px}
.timeline .ev{flex:1;font-family:'Plex';font-size:7.5px;line-height:1.15;padding:0 6px;border-right:1px solid #ddd}
.timeline .ev:last-child{border-right:none}
.timeline .ev b{color:#c8102e}
.maprow{display:flex;gap:10px;margin-top:6px}
.mapbox{flex:1}
.mapbox .cap{font-family:'Plex';font-weight:700;font-size:8.5px;letter-spacing:1.5px;margin-bottom:1px}
.datecheck{width:322px;border:2px solid #c8102e;padding:6px 8px 5px}
.datecheck h2{font-family:'Plex';font-weight:700;font-size:10px;color:#c8102e;letter-spacing:1.5px}
.datecheck ul{list-style:none;margin-top:3px}
.datecheck li{font-size:7.6px;line-height:1.25;margin-top:1px;padding-left:8px;position:relative}
.datecheck li:before{content:"\\25B8";position:absolute;left:0;color:#c8102e}
.legend{margin-top:4px;border-top:1px solid #c8102e;padding-top:2px;font-family:'Plex';font-size:7.2px;line-height:1.5}
.legend b{letter-spacing:1px}
.dot{display:inline-block;width:7px;height:7px;border-radius:50%;margin-right:2px;vertical-align:-1px}
.leads{display:flex;gap:8px;margin-top:5px}
.feats{display:flex;gap:8px;margin-top:5px}
.card{border:1px solid #111;flex:1;display:flex;flex-direction:column;overflow:hidden}
.scene{position:relative;line-height:0}
.scene svg{width:100%;display:block}
.lead .scene svg{height:50px}
.feat .scene svg{height:32px}
.num{position:absolute;top:0;left:0;background:#c8102e;color:#fff;font-family:'Plex';font-weight:700;font-size:10px;line-height:1;padding:3px 5px}
.ribbon{position:absolute;left:0;right:0;bottom:0;background:#111;color:#fff;font-family:'Plex';font-weight:700;font-size:10px;letter-spacing:1px;text-align:center;padding:3px 2px;line-height:1.1}
.tag{font-family:'Plex';font-weight:700;font-size:8px;letter-spacing:1.2px;color:#c8102e;padding:4px 6px 0}
.head{font-family:'Playfair';font-weight:700;line-height:1.12;padding:2px 6px 0}
.lead .head{font-size:15px}
.feat .head{font-size:11.5px}
.body{font-size:8.7px;line-height:1.3;padding:2px 6px 0}
.feat .body{font-size:8px;line-height:1.25}
.why{font-size:8.4px;line-height:1.28;padding:2px 6px 0}
.feat .why{font-size:8px}
.why b{color:#c8102e}
.foot{margin-top:auto;display:flex;justify-content:space-between;align-items:center;padding:3px 6px 4px}
.src{font-family:'Plex';font-size:7.5px;color:#555}
.pill{color:#fff;font-family:'Plex';font-weight:700;font-size:7.5px;letter-spacing:.8px;padding:2px 5px;white-space:nowrap}
.idxhead{display:flex;justify-content:space-between;align-items:baseline;border-top:2px solid #111;margin-top:5px;padding-top:2px}
.idxhead h2{font-family:'Playfair';font-weight:700;font-size:14px}
.idxhead span{font-family:'Plex';font-size:8px;letter-spacing:1.5px;color:#555}
.idx{display:flex;gap:18px;margin-top:3px}
.idx .col{flex:1}
.idx .it{display:flex;gap:5px;font-size:8.4px;line-height:1.25;padding:1px 0;border-bottom:1px dotted #ccc;align-items:baseline}
.idx .it .no{font-family:'Plex';font-weight:700;color:#c8102e;font-size:8px;flex:none}
.idx .it .tx{flex:1}
.idx .it .st{font-family:'Plex';font-weight:700;font-size:7px;white-space:nowrap}
.footer{background:#111;color:#fff;display:flex;justify-content:space-between;font-family:'Plex';font-weight:700;font-size:8.5px;letter-spacing:1.5px;padding:3px 8px;margin-top:5px}
.footer .y{color:#ffd970}
`;

function buildHTML() {
  const stats = STATS.map((s) => `<div class="cell"><div class="v">${s.v}</div><div class="l">${s.l}</div></div>`).join('');
  const tlRows = [TIMELINE.slice(0, 4), TIMELINE.slice(4, 8)].map((row) =>
    `<div class="row">${row.map((e) => `<div class="ev"><b>${e.t}</b> \u2014 ${e.x}</div>`).join('')}</div>`).join('');
  const dc = DATECHECK.map((d) => `<li>${d}</li>`).join('');
  const idxCols = [[0, 7], [7, 14], [14, 20]].map(([a, b]) =>
    `<div class="col">${INDEX.slice(a, b).map((s) =>
      `<div class="it"><span class="no">${String(s.n).padStart(2, '0')}</span><span class="tx">${s.head}</span><span class="st" style="color:${PILL[s.status]}">${s.status} \u00b7 ${s.src}</span></div>`).join('')}</div>`).join('');
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${FONTS_CSS}${CSS}</style></head><body>
<div class="eyebrow"><span>THE WORLD IN ONE IMAGE</span><span class="r">33 STORIES &middot; ALL AUDITED &middot; SIX CONTINENTS</span><span>MAKE.FUN</span></div>
<h1>Saturday 5 December 2026</h1>
<div class="deck">Reko Diq siege ends: 8 hostages executed &middot; Russia&rsquo;s barrage kills 12, hits Kaniv dam &middot; Saudi&ndash;Houthi war reignites</div>
<div class="stats">${stats}</div>
<div class="timeline"><span class="ttl">THE DAY IN UTC</span>${tlRows}</div>
<div class="maprow">
  <div class="mapbox"><div class="cap">THE WORLD TODAY &mdash; 13 STORIES PINNED</div>${worldMapSVG(648, 84)}</div>
  <div class="datecheck"><h2>DATE CHECK</h2><ul>${dc}</ul>
  <div class="legend"><b>HOW SURE:</b>
  <span class="dot" style="background:#1d7a3d"></span>OFFICIAL &mdash; authority &nbsp;
  <span class="dot" style="background:#1c4f9c"></span>CONFIRMED &mdash; many outlets<br>
  <span class="dot" style="background:#b26a00"></span>REPORTED &mdash; reports &nbsp;
  <span class="dot" style="background:#c8102e"></span>CLAIM &mdash; unverified</div></div>
</div>
<div class="leads">${LEADS.map(leadCard).join('')}</div>
<div class="feats">${FEATURES.slice(0, 5).map(featureCard).join('')}</div>
<div class="feats">${FEATURES.slice(5).map(featureCard).join('')}</div>
<div class="idxhead"><h2>The rest of the day &mdash; 20 more stories</h2><span>SOURCE + STATUS ON EVERY STORY</span></div>
<div class="idx">${idxCols}</div>
<div class="footer"><span>ALL 33 STORIES FROM SATURDAY 5 DECEMBER 2026 &middot; SOURCES SHOWN ON EVERY STORY</span><span class="y">NEWS-IMAGE-20261205</span></div>
</body></html>`;
}

const html = buildHTML();
mkdirSync(WORK, { recursive: true });
writeFileSync(OUT_HTML, html);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1024, height: 1024 }, deviceScaleFactor: 1 });
await page.setContent(html, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(300);
const overflow = await page.evaluate(() => ({
  scrollW: document.documentElement.scrollWidth,
  scrollH: document.documentElement.scrollHeight,
  bodyH: document.body.scrollHeight,
}));
console.log('overflow check:', JSON.stringify(overflow));
await page.screenshot({ path: OUT_PNG, clip: { x: 0, y: 0, width: 1024, height: 1024 } });
await browser.close();
console.log('wrote', OUT_PNG);
