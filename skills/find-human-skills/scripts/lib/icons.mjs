// Icon catalogue (Phosphor, MIT) and the rules that pick one. Resolution never fails.

import { readFileSync } from 'node:fs';

export const ICONS = JSON.parse(readFileSync(new URL('../../assets/icons.json', import.meta.url), 'utf8'));
export const ICON_GRID = 256;

export const AREA_ICONS = {
  body: 'barbell',
  mind: 'brain',
  craft: 'hammer',
  art: 'palette',
  people: 'users-three',
  nature: 'tree',
  work: 'briefcase',
  give: 'hand-heart',
};

// First match wins, so specific words come before general ones. English and Spanish.
const KEYWORDS = [
  ['person-simple-swim', 'swim|natacion|nadar|pool'],
  ['person-simple-bike', 'bike|cycling|bici|ciclismo'],
  ['person-simple-hike', 'hik|trek|senderismo|trail|montanismo'],
  ['person-simple-run', 'run|jog|correr|marathon|parkrun'],
  ['person-simple-walk', 'walk|paseo|caminar|caminata'],
  ['person-simple-tai-chi', 'tai chi|qigong|martial|karate|judo|aikido|taekwondo'],
  ['boxing-glove', 'boxing|boxeo|kickbox'],
  ['flower-lotus', 'yoga|meditat|mindful|pilates|breath|respiracion'],
  ['person-simple-ski', 'ski|esqui'],
  ['person-simple-snowboard', 'snowboard|skate|surf'],
  ['soccer-ball', 'football|soccer|futbol'],
  ['basketball', 'basket|baloncesto'],
  ['tennis-ball', 'tennis|tenis|padel|squash'],
  ['volleyball', 'volley|voleibol'],
  ['racquet', 'badminton|ping pong|table tennis'],
  ['golf', 'golf'],
  ['mountains', 'climb|boulder|escalada|mountain|montana'],
  ['barbell', 'gym|weights|strength|crossfit|gimnasio|pesas|fitness'],
  ['person-arms-spread', 'dance|baile|bailar|danza|salsa|swing|bachata|tango'],
  ['sailboat', 'sail|vela|navega'],
  ['boat', 'kayak|rowing|remo|paddle|canoe'],
  ['tent', 'camp|acampada'],
  ['compass', 'orienteering|scout|orientacion'],
  ['binoculars', 'bird ?watch|aves|wildlife'],
  ['horse', 'horse|riding|hipica|equitacion'],
  ['dog', 'dog|perro|canine'],
  ['cat', 'cat|gato|felin'],
  ['fish', 'fishing|pesca|aquarium'],
  ['paw-print', 'animal|shelter|protectora'],
  ['potted-plant', 'garden|huerto|jardin|bonsai'],
  ['plant', 'plant|botan|compost'],
  ['guitar', 'guitar|guitarra|ukulele|bass'],
  ['piano-keys', 'piano|keyboard lesson|teclado'],
  ['microphone-stage', 'choir|coro|sing|cant|karaoke|open mic'],
  ['disc', 'dj|vinyl'],
  ['music-notes', 'music|musica|orchestra|drum|violin|percusion'],
  ['mask-happy', 'theatre|theater|teatro|improv|impro|acting|drama'],
  ['film-slate', 'film|cine|movie'],
  ['video-camera', 'video|youtube'],
  ['camera', 'photo|fotograf'],
  ['yarn', 'knit|crochet|punto|ganchillo|weav|tejer'],
  ['needle', 'sew|costura|embroider|bordado|coser'],
  ['scissors', 'collage|origami|papercraft|hair'],
  ['paint-brush', 'paint|pintura|pintar|watercolou?r|acuarela'],
  ['pencil-simple', 'draw|dibujo|sketch|illustrat|comic'],
  ['pen-nib', 'writ|escrit|poetry|poesia|journal|calligraph|caligraf'],
  ['pottery', 'potter|ceramic|alfarer'],
  ['cooking-pot', 'cook|cocin'],
  ['bread', 'bread|pan casero|sourdough|baking|horno'],
  ['cake', 'pastry|reposteria|cake|tarta'],
  ['coffee', 'coffee|cafe|barista'],
  ['wine', 'wine|vino|cata'],
  ['beer-stein', 'beer|cerveza|brew'],
  ['wrench', 'repair|repara|fix|mechanic|mecanic|bricolaje|diy'],
  ['toolbox', 'woodwork|carpinter|maker|workshop|taller'],
  ['cooking-pot', 'kitchen'],
  ['hand-heart', 'volunteer|voluntari|charity|solidari|food bank|banco de alimentos'],
  ['recycle', 'recycl|recicl|cleanup|limpieza|sustainab'],
  ['first-aid-kit', 'first aid|primeros auxilios|red cross|cruz roja'],
  ['translate', 'language|idioma|english|ingles|spanish|french|frances|german|aleman|japanese|chinese|sign language|signos'],
  ['chats', 'conversation|conversacion|exchange|intercambio|tandem'],
  ['megaphone', 'debate|speak|toastmasters|oratoria'],
  ['robot', 'robot|electronic|arduino'],
  ['code', 'code|coding|program'],
  ['game-controller', 'video ?game|videojuego|gaming'],
  ['dice-five', 'board game|juego de mesa|rol|dungeons|quiz|trivia'],
  ['strategy', 'chess|ajedrez|go club'],
  ['books', 'library|biblioteca|book club|club de lectura'],
  ['book-open', 'read|lectura|leer|book|libro'],
  ['graduation-cap', 'course|curso|class|clase|degree|study|estudi'],
  ['planet', 'astronom|space|espacio'],
  ['flask', 'science|ciencia|chemistry|quimica'],
  ['chart-line-up', 'invest|finance|finanzas|money|ahorro'],
  ['presentation-chart', 'presentation|leadership|liderazgo|marketing'],
  ['rocket-launch', 'startup|emprend|launch|side project'],
  ['handshake', 'network|mentor|meetup'],
  ['newspaper', 'news|periodis|podcast'],
  ['church', 'church|iglesia|parish|parroquia'],
  ['globe-hemisphere-west', 'travel|viaj'],
  ['waves', 'water|agua|beach|playa|mar'],
  ['tree', 'park|parque|forest|bosque|outdoor|nature|naturaleza'],
  ['heart', 'health|salud|wellbeing|bienestar'],
  ['users', 'club|group|grupo|community|comunidad|friends|amigos|social'],
];

// Keywords match from the start of a word, so "art" does not fire inside "start".
const RULES = KEYWORDS.map(([icon, words]) => [icon, new RegExp(`(^|[^a-z0-9])(${words})`)]);

const fold = (value) => value.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase();

export function iconName({ icon, title = '', area }) {
  if (icon && Object.hasOwn(ICONS, icon)) return icon;
  const text = fold(title);
  const match = RULES.find(([, pattern]) => pattern.test(text));
  return match?.[0] ?? AREA_ICONS[area] ?? 'star';
}

// A custom drawing from the agent wins over the catalogue.
export const iconPath = (skill) => skill.iconPath ?? ICONS[iconName(skill)];

// Icons the dashboard needs for things that are not skills.
export const UI_ICONS = Object.fromEntries(
  ['footprints', 'target', 'medal', 'fire', 'clock', 'compass', 'trophy', 'crown', 'star', 'lock-key', 'lightning', 'sparkle'].map(
    (name) => [name, ICONS[name]],
  ),
);
