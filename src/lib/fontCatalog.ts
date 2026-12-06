export type FontFoundry = "google" | "fontshare" | "foundry" | "system";
export type FontCategory = "sans" | "grotesk" | "serif" | "display" | "mono" | "humanist";

export interface FontEntry {
  name: string;
  foundry: FontFoundry;
  category: FontCategory;
  foundryLabel: string;
  vibe?: string;
  customCssUrl?: string;
}

function g(name: string, category: FontCategory, vibe?: string): FontEntry {
  return { name, foundry: "google", category, foundryLabel: "Google Fonts", vibe };
}

function fs(name: string, category: FontCategory, vibe?: string): FontEntry {
  const slug = name.toLowerCase().replace(/\s+/g, "-");
  return {
    name,
    foundry: "fontshare",
    category,
    foundryLabel: "Fontshare (ITF)",
    vibe,
    customCssUrl: `https://api.fontshare.com/v2/css?f[]=${slug}@300,400,500,600,700,800&display=swap`,
  };
}

function cdn(name: string, category: FontCategory, foundryLabel: string, customCssUrl: string, vibe?: string): FontEntry {
  return { name, foundry: "foundry", category, foundryLabel, customCssUrl, vibe };
}

/**
 * 215+ Real Web Fonts across Google Fonts, Fontshare (Indian Type Foundry),
 * Vercel/GitHub/Korean/Open Foundries, and Native System Stacks.
 */
export const FONT_CATALOG: FontEntry[] = [
  // === FEATURED FOLIO / VIBE CODING TOP PICKS ===
  g("Sora", "grotesk", "Folio4 Display · Geométrica luminosa"),
  g("Archivo", "grotesk", "Folio4 Body · Neo-grotesca editorial"),
  fs("Satoshi", "grotesk", "Modernista suiza top #1 anti-AI-slop"),
  fs("General Sans", "sans", "Racional, nítida y ultra equilibrada para UI"),
  fs("Cabinet Grotesk", "display", "Personalidad editorial fuerte en titulares"),
  fs("Clash Display", "display", "Geométrica con aperturas cerradas de lujo"),
  fs("Clash Grotesk", "grotesk", "Versátil y contemporánea para SaaS"),
  fs("Switzer", "sans", "Neo-grotesca limpia inspirada en los 70s"),
  cdn(
    "Geist",
    "sans",
    "Vercel Foundry",
    "https://cdn.jsdelivr.net/npm/geist@1.3.1/dist/fonts/geist-sans/style.css",
    "Tipografía técnica de ingeniería de Vercel"
  ),
  cdn(
    "Geist Mono",
    "mono",
    "Vercel Foundry",
    "https://cdn.jsdelivr.net/npm/geist@1.3.1/dist/fonts/geist-mono/style.css",
    "Monoespaciada tabular de precisión"
  ),
  cdn(
    "Mona Sans",
    "grotesk",
    "GitHub Foundry",
    "https://fonts.cdnfonts.com/css/mona-sans",
    "Grotesca expresiva de GitHub"
  ),
  cdn(
    "Hubot Sans",
    "grotesk",
    "GitHub Foundry",
    "https://fonts.cdnfonts.com/css/hubot-sans",
    "Geométrica robótica técnica de GitHub"
  ),
  cdn(
    "Cal Sans",
    "display",
    "Cal.com Open Foundry",
    "https://cdn.jsdelivr.net/npm/cal-sans@1.0.1/index.css",
    "Titulares geométricos con fuerza SaaS"
  ),
  cdn(
    "Pretendard",
    "sans",
    "Orion Cactus Foundry",
    "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css",
    "Alternativa súper refinada a Inter / SF Pro"
  ),
  cdn(
    "Uncut Sans",
    "grotesk",
    "Uncut Foundry",
    "https://fonts.cdnfonts.com/css/uncut-sans-2",
    "Contemporánea con trampas de tinta sutiles"
  ),
  cdn(
    "Overused Grotesk",
    "grotesk",
    "RandomMaerks Open",
    "https://fonts.cdnfonts.com/css/overused-grotesk",
    "Alternativa libre a Helvetica Now"
  ),

  // === FONTSHARE (INDIAN TYPE FOUNDRY — 34 NON-GOOGLE FONTS) ===
  fs("Zodiak", "serif", "Serif editorial de alto contraste"),
  fs("Sentient", "serif", "Serif cálida y literaria para lectura larga"),
  fs("Boska", "serif", "Serif display elegante para revistas y moda"),
  fs("Gambetta", "serif", "Serif periodística seria y nítida"),
  fs("Erode", "serif", "Transicional contemporánea con carácter"),
  fs("Recia", "serif", "Serif tranquila para ensayos y blogs"),
  fs("Rowan", "serif", "Clásica refinada para texto denso"),
  fs("Synonym", "sans", "Sans técnica ultra legible"),
  fs("Amulya", "humanist", "Humanista cálida para apps amigables"),
  fs("Chillax", "display", "Geométrica redondeada suave y moderna"),
  fs("Panchang", "display", "Extendida audaz para encabezados hero"),
  fs("Nippo", "grotesk", "Industrial techno japonesa-europea"),
  fs("Ranade", "sans", "Geométrica clásica y serena"),
  fs("Supreme", "sans", "Rediseño moderno de Futura para pantallas"),
  fs("Excon", "sans", "Versátil y amigable para interfaces"),
  fs("Author", "humanist", "Fluida y humanista"),
  fs("Bespoke Sans", "sans", "Sistema corporativo neutro"),
  fs("Bespoke Serif", "serif", "Compañera serif editorial de Bespoke"),
  fs("Bespoke Slab", "serif", "Egipcia sólida para datos y titulares"),
  fs("Bespoke Stencil", "display", "Esténcil arquitectónica"),
  fs("Melodrama", "display", "Display alta costura dramática"),
  fs("Telma", "display", "Caligráfica orgánica suave"),
  fs("Tanker", "display", "Condensada potente estilo cartel"),
  fs("Khand", "display", "Condensada geométrica deportiva/tech"),
  fs("Technor", "display", "Modular futurista limpia"),
  fs("Array", "display", "Matriz electrónica punteada"),
  fs("Pilcrow Rounded", "sans", "Redondeada editorial táctil"),
  fs("Pally", "humanist", "Cálida y accesible"),
  fs("Hind", "humanist", "UI limpia para alta densidad"),
  fs("Poppins", "sans", "Geométrica circular universal"),
  fs("Plus Jakarta Sans", "sans", "Moderna con terminales afilados"),
  fs("Outfit", "sans", "Geométrica pura inspirada en marcas"),

  // === GOOGLE FONTS: MODERN GROTESK & UI SANS (75+) ===
  g("Inter", "sans", "Estándar de interfaces digitales"),
  g("Inter Tight", "grotesk", "Inter con tracking compacto para titulares"),
  g("DM Sans", "sans", "Geométrica amable de bajo contraste"),
  g("Bricolage Grotesque", "grotesk", "Expresiva con personalidad británica-francesa"),
  g("Instrument Sans", "grotesk", "Precisión editorial neo-suiza"),
  g("Rethink Sans", "grotesk", "Diseñada para claridad en producto digital"),
  g("Space Grotesk", "grotesk", "Toque técnico idiosincrático"),
  g("Manrope", "sans", "Semi-geométrica moderna súper limpia"),
  g("Urbanist", "sans", "Minimalista geométrica lineal"),
  g("Figtree", "sans", "Amigable y nítida para apps SaaS"),
  g("Onest", "sans", "Híbrida geométrica-humanista muy legible"),
  g("Hanken Grotesk", "grotesk", "Clarity suiza inspirada en señalética"),
  g("Schibsted Grotesk", "grotesk", "Editorial nórdica para plataformas digitales"),
  g("Host Grotesk", "grotesk", "Grotesca pragmática moderna"),
  g("Funnel Sans", "sans", "Contemporánea limpia para lectura"),
  g("Funnel Display", "display", "Titulares con carácter sutil"),
  g("Parkinsans", "sans", "Geométrica humanizada con calidez"),
  g("Geologica", "sans", "Eje de nitidez arquitectónica"),
  g("Albert Sans", "sans", "Geométrica escandinava versátil"),
  g("Work Sans", "grotesk", "Grotesca optimizada para pantalla"),
  g("Public Sans", "sans", "Neutral gubernamental de alto impacto"),
  g("Wix Madefor Text", "sans", "Diseñada al milímetro para interfaces UI"),
  g("Wix Madefor Display", "display", "Titulares de producto ultra definidos"),
  g("Golos Text", "sans", "UI cerrada, sólida y compacta"),
  g("Familjen Grotesk", "grotesk", "Curvas vivas contemporáneas"),
  g("Spline Sans", "grotesk", "Creada para herramientas de diseño 3D/UI"),
  g("Readex Pro", "sans", "Fluidez visual y reducción de fatiga"),
  g("Lexend", "sans", "Científicamente diseñada para velocidad lectora"),
  g("Lexend Deca", "sans", "Espaciado equilibrado de máxima claridad"),
  g("Red Hat Display", "display", "Abierta y tecnológica"),
  g("Red Hat Text", "sans", "Cuerpo de texto técnico impecable"),
  g("IBM Plex Sans", "grotesk", "Ingeniería corporativa neo-grotesca"),
  g("IBM Plex Sans Condensed", "grotesk", "Alta densidad para tablas y dashboards"),
  g("Source Sans 3", "humanist", "Humanista limpia de Adobe"),
  g("Atkinson Hyperlegible", "humanist", "Máxima accesibilidad y distinción de glifos"),
  g("Be Vietnam Pro", "sans", "Ingeniería moderna para startups"),
  g("Epilogue", "grotesk", "Sans variable con peso editorial"),
  g("Syne", "display", "Centro de arte vanguardista"),
  g("Rubik", "sans", "Esquinas ligeramente redondeadas"),
  g("Karla", "grotesk", "Grotesca peculiar y carismática"),
  g("Barlow", "grotesk", "Inspirada en placas y trenes de California"),
  g("Barlow Semi Condensed", "grotesk", "Ideal para KPIs y cabeceras compactas"),
  g("Cabin", "humanist", "Inspirada en Gill Sans con toque moderno"),
  g("Mulish", "sans", "Minimalista limpia para web"),
  g("Nunito Sans", "sans", "Equilibrada con terminales suaves"),
  g("Nunito", "humanist", "Redondeada cálida para educación/consumo"),
  g("Quicksand", "humanist", "Geométrica redondeada ligera"),
  g("Jost", "sans", "Homenaje fiel a Futura en la era variable"),
  g("League Spartan", "display", "Geométrica contundente"),
  g("Questrial", "sans", "Moderna circular limpia"),
  g("Josefin Sans", "display", "Elegancia vintage geométrica de los años 20"),
  g("Montserrat", "sans", "Urbana geométrica clásica"),
  g("Raleway", "display", "Elegante y estilizada en pesos finos"),
  g("Lato", "humanist", "Seria pero cálida"),
  g("Open Sans", "humanist", "Neutralidad universal"),
  g("Roboto", "sans", "Base nativa de Material Design"),
  g("Roboto Flex", "sans", "Ejes variables completos de Material 3"),
  g("Noto Sans", "sans", "Cobertura multilingüe absoluta"),
  g("Commissioner", "humanist", "Casi clásica con detalles contemporáneos"),
  g("Sofia Sans", "sans", "Grotesca técnica europea"),
  g("Asap", "sans", "Métrica estandarizada sin saltos de ancho"),
  g("Titillium Web", "sans", "Diseño académico técnico italiano"),
  g("Exo 2", "sans", "Tecnológica orgánica"),
  g("Maven Pro", "sans", "Curvas geométricas distintivas"),
  g("Signika", "humanist", "Señalética suave de alta claridad"),
  g("Overpass", "grotesk", "Inspirada en Highway Gothic"),
  g("heebo", "sans", "Limpia y directa"),
  g("Catamaran", "sans", "Equilibrio entre caligrafía y geometría"),
  g("Kanit", "sans", "Futurista sin remates"),
  g("Prompt", "sans", "Aireada y geométrica"),
  g("Sarabun", "sans", "Documental y clara"),
  g("Kumbh Sans", "sans", "Geométrica pura moderna"),
  g("Tenor Sans", "humanist", "Editorial de revista sin serifa"),
  g("Sen", "sans", "Geométrica sensata y amigable"),
  g("Gantari", "sans", "Suave y versátil"),
  g("Radio Canada Big", "grotesk", "Editorial canadiense de radio pública"),

  // === GOOGLE FONTS: EDITORIAL SERIF & SLAB (48+) ===
  g("Instrument Serif", "serif", "El hit editorial #1 actual (estilo Apple/Claude/Substack)"),
  g("Fraunces", "serif", "Old-style 'wonky' expresiva con carácter cálido"),
  g("Newsreader", "serif", "Diseñada para periodismo digital y lectura profunda"),
  g("Playfair Display", "serif", "Alto contraste transicional clásico"),
  g("Lora", "serif", "Raíces caligráficas contemporáneas"),
  g("Merriweather", "serif", "Óptima legibilidad en pantallas"),
  g("Source Serif 4", "serif", "Compañera literaria de Source Sans"),
  g("IBM Plex Serif", "serif", "Equilibrio entre editorial e ingeniería"),
  g("Crimson Pro", "serif", "Tradición Garamond refinada"),
  g("Cormorant Garamond", "serif", "Lujo editorial de trazos finos"),
  g("Cormorant", "serif", "Display clásica monumental"),
  g("EB Garamond", "serif", "Renacentista auténtica"),
  g("Libre Baskerville", "serif", "Clásica literaria para cuerpos de texto"),
  g("Libre Caslon Text", "serif", "Autoridad editorial norteamericana"),
  g("Libre Caslon Display", "serif", "Titulares de revista clásica"),
  g("Spectral", "serif", "Creada por Production Type para Google Docs/lectura"),
  g("Literata", "serif", "La tipografía oficial de Google Play Books"),
  g("Young Serif", "serif", "Serif robusta cálida estilo años 70"),
  g("DM Serif Display", "serif", "Titulares dramáticos de alto contraste"),
  g("DM Serif Text", "serif", "Versión optimizada para tamaños medianos"),
  g("Bodoni Moda", "serif", "Didona moderna extrema para moda y lujo"),
  g("Prata", "serif", "Didona con remates en gota elegantes"),
  g("Marcellus", "serif", "Inscripciones romanas minimalistas"),
  g("Cinzel", "serif", "Mayúsculas clásicas imperiales"),
  g("Cardo", "serif", "Académica humanista"),
  g("Alegreya", "serif", "Premiada para literatura dinámica"),
  g("Vollkorn", "serif", "Pan integral tipográfico cálido y robusto"),
  g("Bitter", "serif", "Slab serif diseñada píxel a píxel para lectura"),
  g("Zilla Slab", "serif", "La tipografía periodística de Mozilla"),
  g("Roboto Slab", "serif", "Geométrica slab abierta"),
  g("Arvo", "serif", "Egipcia geométrica equilibrada"),
  g("Domine", "serif", "Clarendon amigable para diarios web"),
  g("Petrona", "serif", "Editorial suave con encanto orgánico"),
  g("Brygada 1918", "serif", "Tipografía histórica reconstruida digitalmente"),
  g("Besley", "serif", "Clarendon original de peso firme"),
  g("Castoro", "serif", " Grabado neerlandés nítido"),
  g("Gloock", "serif", "Contraste contemporáneo afilado"),
  g("Imbue", "serif", "Condensada editorial ultra estilizada"),
  g("Oranienbaum", "serif", "Antigua moderna de cartel"),
  g("Noticia Text", "serif", "Periodismo digital contemporáneo"),
  g("PT Serif", "serif", "Transicional universal"),
  g("Gelasio", "serif", "Métrica compatible con Georgia"),
  g("Frank Ruhl Libre", "serif", "Editorial firme y limpia"),
  g("goudy Bookletter 1911", "serif", "Libro clásico artesanal"),

  // === DISPLAY, BRUTALIST & TECH EXPRESSIVE (25+) ===
  g("Unbounded", "display", "Web3/Tech ancha financiada on-chain"),
  g("Dela Gothic One", "display", "Ultra-pesada japonesa para impacto brutalista"),
  g("Bebas Neue", "display", "Condensada en caja alta icónica"),
  g("Anton", "display", "Impacto publicitario sin concesiones"),
  g("Oswald", "display", "Gótica americana condensada"),
  g("Big Shoulders Display", "display", "Industrial alta de Chicago"),
  g("Archivo Black", "display", "Titulares masivos de la familia Archivo"),
  g("Climate Crisis", "display", "Variable ultra-pesada experimental"),
  g("Righteous", "display", "Geométrica deco futurista"),
  g("Fredoka", "display", "Redondeada juguetona y limpia"),
  g("Comfortaa", "display", "Geométrica aireada y curva"),
  g("Chakra Petch", "display", "Mecha / HUD técnico cuadrado"),
  g("Rajdhani", "display", "Modular cuadrada para interfaces sci-fi"),
  g("Orbitron", "display", "Ciencia ficción geométrica"),
  g("Michroma", "display", "Extendida espacial minimalista"),
  g("Audiowide", "display", "Sintetizador techno suave"),
  g("Russo One", "display", "Firme y directa"),
  g("Krona One", "display", "Baja altura con ancho expresivo"),
  g("Silkscreen", "display", "Pixel art ultra nítida para badges retro"),
  g("Press Start 2P", "display", "Arcade 8-bit auténtica"),
  g("Permanent Marker", "display", "Anotaciones manuales expresivas"),
  g("Caveat", "display", "Notas manuscritas naturales para onboarding"),

  // === MONOSPACE & CODE / TABULAR FONTS (26+) ===
  g("JetBrains Mono", "mono", "Folio4 Timers & Code · Claridad absoluta para devs"),
  g("Fira Code", "mono", "Ligaduras clásicas basadas en Fira Mono"),
  g("IBM Plex Mono", "mono", "Carácter técnico editorial inconfundible"),
  g("Space Mono", "mono", "Retro-futurista editorial de Colophon Foundry"),
  g("DM Mono", "mono", "Monoespaciada suave y amable para badges y precios"),
  g("Martian Mono", "mono", "Brutalista grotesca de Evil Martians"),
  g("Azeret Mono", "mono", "Moderna y geométrica para tablas financieras"),
  g("Fragment Mono", "mono", "Inspirada en Helvetica monoespaciada"),
  g("Red Hat Mono", "mono", "Ingeniería limpia para terminales y logs"),
  g("Source Code Pro", "mono", "Clásica equilibrada de Adobe"),
  g("Roboto Mono", "mono", "Precisión tabular de Material"),
  g("Inconsolata", "mono", "Humanista inspirada en código impreso"),
  g("Ubuntu Mono", "mono", "Compacta con personalidad única"),
  g("Victor Mono", "mono", "Cursivas caligráficas en código"),
  g("Chivo Mono", "mono", "Grotesca sólida monoespaciada"),
  g("Spline Sans Mono", "mono", "Coordenadas e inspectores de diseño"),
  g("Overpass Mono", "mono", "Señalética técnica tabular"),
  g("Anonymous Pro", "mono", "Diseñada especialmente para programadores"),
  g("Cousine", "mono", "Métrica exacta de Courier modernizada"),
  g("Share Tech Mono", "mono", "Display técnico de telemetría"),
  g("PT Mono", "mono", "Formularios y tablas limpias"),
  g("Noto Sans Mono", "mono", "Alineación perfecta multilingüe"),
  cdn(
    "Commit Mono",
    "mono",
    "Commit Mono Open",
    "https://fonts.cdnfonts.com/css/commit-mono",
    "Espaciado inteligente neutro para programación"
  ),
  cdn(
    "Hack",
    "mono",
    "Source Foundry",
    "https://cdn.jsdelivr.net/npm/hack-font@3.3.0/build/web/hack.css",
    "Código abierto de máxima nitidez en tamaños pequeños"
  ),

  // === NATIVE SYSTEM STACKS ===
  {
    name: "System UI",
    foundry: "system",
    category: "sans",
    foundryLabel: "Sistema Nativo (SF Pro / Segoe)",
    vibe: "Cero latencia de red, apariencia nativa del SO",
  },
];

const loadedFontUrls = new Set<string>();

export function getFontStylesheetUrl(fontName: string): string | null {
  if (!fontName || fontName === "System UI") return null;
  const match = FONT_CATALOG.find(
    (f) => f.name.toLowerCase() === fontName.trim().toLowerCase()
  );
  if (match) {
    if (match.foundry === "system") return null;
    if (match.customCssUrl) return match.customCssUrl;
  }
  // Fallback: treat any custom name as a Google Font family so users have 1,600+ Google Fonts too!
  const encoded = encodeURIComponent(fontName.trim()).replace(/%20/g, "+");
  return `https://fonts.googleapis.com/css2?family=${encoded}:wght@300;400;500;600;700;800&display=swap`;
}

export function ensureFontLoaded(fontName: string): void {
  if (typeof document === "undefined") return;
  const url = getFontStylesheetUrl(fontName);
  if (!url || loadedFontUrls.has(url)) return;
  loadedFontUrls.add(url);

  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = url;
  document.head.appendChild(link);
}

export function getCssFontFamilyValue(fontName: string, fallback: "sans" | "serif" | "mono" = "sans"): string {
  if (fontName === "System UI") {
    return "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', system-ui, sans-serif";
  }
  const entry = FONT_CATALOG.find((f) => f.name.toLowerCase() === fontName.toLowerCase());
  const cat = entry?.category ?? fallback;
  if (cat === "mono") {
    return `'${fontName}', ui-monospace, SFMono-Regular, Menlo, monospace`;
  }
  if (cat === "serif") {
    return `'${fontName}', Georgia, Cambria, 'Times New Roman', serif`;
  }
  return `'${fontName}', ui-sans-serif, system-ui, -apple-system, sans-serif`;
}
