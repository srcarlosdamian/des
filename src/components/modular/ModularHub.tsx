import React, { useEffect, useState } from "react";
import { MOD_CATEGORIES, MOD_TOOLS, type ModCategory, type ModTool } from "@/data/mods";
import { Toaster, toast } from "sonner";
import { ArrowUpRight, ChevronDown, Copy, Globe, Image as ImageIcon, Layers, Search, Share2, X, type LucideIcon } from "lucide-react";

// Modular uses its own fixed icon set (Lucide) so it never inherits UID icon settings.
const MOD_ICONS: Record<string, LucideIcon> = {
  "arrow-up-right": ArrowUpRight,
  "chevron-down": ChevronDown,
  copy: Copy,
  globe: Globe,
  image: ImageIcon,
  layers: Layers,
  search: Search,
  share: Share2,
  x: X,
};

const DISPLAY_FONT = "'Google Sans', 'Google Sans Text', 'Product Sans', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif";

const ModIcon: React.FC<{ name: string; size?: number; className?: string; scaleWithSystem?: boolean }> = ({
  name,
  size = 16,
  className,
}) => {
  const Cmp = MOD_ICONS[name] ?? Layers;
  return <Cmp size={size} strokeWidth={1.75} className={className} />;
};
import { cn } from "@/lib/utils";

export const ModularHub: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<ModCategory>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "az">("newest");
  const [sortOpen, setSortOpen] = useState(false);
  const [langMode, setLangMode] = useState<"auto" | "en" | "es">(() => {
    try {
      const saved = localStorage.getItem("modular_lang");
      return saved === "en" || saved === "es" || saved === "auto" ? saved : "auto";
    } catch {
      return "auto";
    }
  });
  const [langOpen, setLangOpen] = useState(false);
  const [selectedMod, setSelectedMod] = useState<ModTool | null>(null);
  const [shareOpen, setShareOpen] = useState(false);

  const isEs =
    langMode === "es" ||
    (langMode === "auto" &&
      typeof navigator !== "undefined" &&
      navigator.language.toLowerCase().startsWith("es"));

  useEffect(() => {
    try {
      localStorage.setItem("modular_lang", langMode);
    } catch {
      // ignore
    }
  }, [langMode]);

  // Isolate Modular from UID: strip every token, data-attribute, and class the UID
  // design-system engine writes onto <html>, and pin Modular to its fixed dark skin.
  useEffect(() => {
    const root = document.documentElement;
    root.removeAttribute("style");
    Object.keys(root.dataset).forEach((key) => delete root.dataset[key]);
    root.classList.add("dark");
    root.style.colorScheme = "dark";
    document.body.style.backgroundColor = "#17191C";
    return () => {
      document.body.style.backgroundColor = "";
    };
  }, []);

  const populatedCategories = MOD_CATEGORIES.filter(
    (cat) => cat.id === "all" || MOD_TOOLS.some((t) => t.category === cat.id)
  );

  const filteredTools = (
    activeCategory === "all"
      ? MOD_TOOLS
      : MOD_TOOLS.filter((t) => t.category === activeCategory)
  )
    .filter((t) => {
      const q = searchQuery.trim().toLowerCase();
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q) ||
        t.shortDesc.en.toLowerCase().includes(q) ||
        t.shortDesc.es.toLowerCase().includes(q) ||
        t.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    })
    .slice()
    .sort((a, b) => {
      if (sortBy === "az") return a.name.localeCompare(b.name);
      if (sortBy === "oldest") return a.id.localeCompare(b.id);
      return b.id.localeCompare(a.id);
    });

  const handleCopyLink = (slug: string) => {
    const url = `${window.location.origin}${slug}`;
    navigator.clipboard?.writeText(url);
    toast.success(isEs ? `Enlace copiado: ${url}` : `Link copied: ${url}`);
  };

  return (
    <div
      style={{ fontFamily: DISPLAY_FONT }}
      className="modular-root min-h-screen bg-[#17191C] text-[#E3E5E8] flex flex-col antialiased selection:bg-white/20"
    >
      <Toaster theme="dark" position="bottom-right" />
      {/* Header (Abstro: sticky, h-14, bg-background, no border) */}
      <header className="sticky top-0 z-50 w-full bg-[#17191C]">
        <nav className="max-w-[1400px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <a href="/" aria-label="Modular Home" className="flex items-center py-1">
            <span
              style={{ fontFamily: DISPLAY_FONT }}
              className="text-[22px] leading-6 font-bold tracking-[-0.025em] text-[#E3E5E8]"
            >
              Modular
            </span>
          </a>

          <div className="flex items-center gap-2">
            <div className="relative">
              <button
                type="button"
                onClick={() => setLangOpen((o) => !o)}
                aria-expanded={langOpen}
                aria-label="Language"
                title="Language"
                className="h-9 w-9 rounded-[10px] bg-[#17191C] border-[1px] border-solid border-[#26282B] hover:border-[#4F555E] text-[#E3E5E8] inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                <ModIcon name="globe" size={15} scaleWithSystem={false} />
              </button>
              {langOpen && (
                <div className="absolute right-0 top-full mt-2 w-36 rounded-[10px] border-[1px] border-solid border-[#26282B] bg-[#17191C] shadow-xl p-1.5 z-50 space-y-0.5">
                  {(
                    [
                      { id: "auto", label: isEs ? "Automático" : "Auto" },
                      { id: "en", label: "English" },
                      { id: "es", label: "Español" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setLangMode(opt.id);
                        setLangOpen(false);
                      }}
                      className={cn(
                        "w-full text-left px-3 py-1.5 rounded-[6px] text-xs transition-colors cursor-pointer",
                        langMode === opt.id
                          ? "bg-[#26282B] text-[#E3E5E8] font-semibold"
                          : "text-[#9EA4AD] font-medium hover:bg-[#26282B]/60 hover:text-[#E3E5E8]"
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <a
              href="https://carlosdamian.com"
              target="_blank"
              rel="noopener noreferrer"
              className="h-9 px-3.5 rounded-[10px] bg-[#17191C] border-[1px] border-solid border-[#26282B] hover:border-[#4F555E] text-[#E3E5E8] text-xs font-semibold inline-flex items-center justify-center transition-colors"
            >
              <span>{isEs ? "Visitar portafolio" : "Visit portfolio"}</span>
            </a>
          </div>
        </nav>
      </header>

      {/* Main */}
      <main className="flex-1 w-full">
        {/* Hero SEO (Abstro hero tokens) */}
        <section className="max-w-[1400px] w-full mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-2">
          <h1
            style={{ fontFamily: DISPLAY_FONT, fontWeight: 900 }}
            className="w-full text-2xl sm:text-4xl md:text-5xl lg:text-[3.25rem] xl:text-[3.75rem] 2xl:text-[4.15rem] font-black tracking-tight text-[#E3E5E8] leading-[1.08] text-left block pb-1"
          >
            {isEs ? (
              <>
                Modular — Herramientas de vibe coding
                <br className="hidden sm:block" /> para diseñadores creativos y visuales
              </>
            ) : (
              <>
                Modular — Vibe coding tools
                <br className="hidden sm:block" /> for creative &amp; visual designers
              </>
            )}
          </h1>
          <p className="mt-1.5 sm:mt-2 text-base sm:text-lg md:text-xl text-[#9EA4AD] w-full block text-left leading-snug">
            {isEs
              ? "Micro-herramientas rápidas en tu navegador para sistemas de diseño, tokens de color y flujos visuales. Sin registro ni base de datos."
              : "Fast, browser-native micro-tools for design systems, color tokens, and visual workflows. Create, customize, and export directly in your browser — no signup required."}
          </p>

        {/* Category Filters (left) + Sort (right) */}
        <div className="mt-8 sm:mt-12 flex flex-wrap items-center justify-between gap-4 pb-3 border-b-[1px] border-solid border-[#26282B]">
          <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
            {populatedCategories.map((cat) => {
              const active = activeCategory === cat.id;
              const count =
                cat.id === "all"
                  ? MOD_TOOLS.length
                  : MOD_TOOLS.filter((t) => t.category === cat.id).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={cn(
                    "flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] text-xs font-medium transition-colors cursor-pointer",
                    active
                      ? "bg-[#26282B] text-[#F4F4F5] font-semibold border-0"
                      : "text-[#9EA4AD] hover:bg-[#26282B]/60 hover:text-[#E3E5E8] border border-transparent"
                  )}
                >
                  {cat.id === "all" && (
                    <ModIcon name="layers" size={14} scaleWithSystem={false} />
                  )}
                  <span>{isEs ? cat.label.es : cat.label.en}</span>
                  {cat.id !== "all" && (
                    <span className="text-[10px] opacity-60">({count})</span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <ModIcon
                name="search"
                size={13}
                className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[#9EA4AD]"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isEs ? "Buscar..." : "Search..."}
                aria-label={isEs ? "Buscar módulos" : "Search modules"}
                className="w-40 sm:w-48 h-[30px] pl-8 pr-2.5 rounded-[10px] bg-transparent hover:bg-[#26282B]/40 border-[1px] border-solid border-[#26282B] text-xs text-[#E3E5E8] placeholder:text-[#6E747D] focus:outline-none focus:border-[#4F555E] transition-colors"
              />
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setSortOpen((o) => !o)}
                aria-expanded={sortOpen}
                aria-label="Sort modules"
                className="h-[30px] px-3 rounded-[10px] bg-transparent hover:bg-[#26282B]/60 border-[1px] border-solid border-[#26282B] text-xs font-semibold text-[#E3E5E8] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>
                  {sortBy === "newest"
                    ? isEs
                      ? "Más recientes"
                      : "Recently added"
                    : sortBy === "oldest"
                    ? isEs
                      ? "Más antiguos"
                      : "Oldest"
                    : "A – Z"}
                </span>
                <ModIcon
                  name="chevron-down"
                  size={14}
                  className={cn(
                    "text-[#9EA4AD] transition-transform duration-150",
                    sortOpen && "rotate-180"
                  )}
                />
              </button>

              {sortOpen && (
                <div className="absolute right-0 top-full mt-2 w-44 rounded-[10px] border-[1px] border-solid border-[#26282B] bg-[#17191C] shadow-xl p-1.5 z-50 space-y-0.5">
                  {(
                    [
                      { id: "newest", label: isEs ? "Más recientes" : "Recently added" },
                      { id: "oldest", label: isEs ? "Más antiguos" : "Oldest" },
                      { id: "az", label: "A – Z" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setSortBy(opt.id);
                        setSortOpen(false);
                      }}
                      className={cn(
                        "w-full text-left px-3 py-2 rounded-[6px] text-xs transition-colors cursor-pointer",
                        sortBy === opt.id
                          ? "bg-[#26282B] text-[#E3E5E8] font-semibold"
                          : "text-[#9EA4AD] font-medium hover:bg-[#26282B]/60 hover:text-[#E3E5E8]"
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
        </section>

        <div className="max-w-[1400px] w-full mx-auto px-4 sm:px-6 pt-6 pb-16 space-y-12">
        {/* Tools Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4 sm:gap-5">
          {filteredTools.map((tool) => (
            <button
              key={tool.id}
              type="button"
              onClick={() => setSelectedMod(tool)}
              className="group text-left cursor-pointer flex flex-col gap-3"
            >
              {/* Square Image Placeholder (no card background, rounded corners) */}
              <div className="aspect-square w-full rounded-[10px] bg-[#26282B] flex flex-col items-center justify-center gap-2 relative overflow-hidden group-hover:ring-1 group-hover:ring-white/20 transition-all">
                <ModIcon
                  name="layers"
                  size={28}
                  scaleWithSystem={false}
                  className="text-[#E3E5E8]/25 group-hover:scale-105 transition-transform"
                />
                <span className="text-[10px] uppercase tracking-wider text-[#E3E5E8]/35">
                  {tool.id} · {isEs ? "Vista previa" : "Preview"}
                </span>
              </div>

              <div className="space-y-1 px-0.5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold text-[#E3E5E8]">
                    {tool.name}
                  </h2>
                  <span className="text-[10px] text-[#9EA4AD]">
                    {tool.id}
                  </span>
                </div>
                <p className="text-xs text-[#9EA4AD] line-clamp-2 leading-relaxed">
                  {isEs ? tool.shortDesc.es : tool.shortDesc.en}
                </p>
              </div>
            </button>
          ))}
        </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t-[1px] border-solid border-[#26282B] py-6">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 flex items-center justify-between text-xs text-[#6E747D]">
          <span>
            Modular · {MOD_TOOLS.length}{" "}
            {isEs
              ? MOD_TOOLS.length === 1
                ? "módulo"
                : "módulos"
              : MOD_TOOLS.length === 1
              ? "module"
              : "modules"}
          </span>
          <span>mod.carlosdamian.com</span>
        </div>
      </footer>

      {/* Appstro-style Preview + SEO Mini-Blog Modal */}
      {selectedMod && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-lg flex items-center justify-center p-4 sm:p-6"
          onClick={() => setSelectedMod(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl max-h-[88vh] rounded-2xl bg-[#17191C] text-[#E3E5E8] border-[1px] border-solid border-[#383B40] shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-5"
          >
            {/* Left: Preview + Mini-Blog SEO */}
            <div className="md:col-span-3 p-6 overflow-y-auto space-y-5">
              <div className="aspect-video w-full rounded-xl bg-[#26282B] border-[1px] border-solid border-[#26282B] flex flex-col items-center justify-center gap-2">
                <ModIcon
                  name="image"
                  size={28}
                  scaleWithSystem={false}
                  className="text-[#E3E5E8]/30"
                />
                <span className="text-[11px] text-[#6E747D]">
                  {selectedMod.name} · {isEs ? "Vista previa" : "Preview media"}
                </span>
              </div>

              <article className="space-y-4">
                <div className="space-y-2 pb-4 border-b-[1px] border-solid border-[#26282B]">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] px-2 py-0.5 rounded-[6px] bg-[#26282B] text-[#9EA4AD]">
                      {selectedMod.id}
                    </span>
                    <span className="text-xs text-[#9EA4AD]">
                      {isEs ? selectedMod.categoryLabel.es : selectedMod.categoryLabel.en}
                    </span>
                  </div>
                  <h2
                    style={{ fontFamily: DISPLAY_FONT }}
                    className="text-xl font-bold text-[#E3E5E8] tracking-tight"
                  >
                    {isEs ? selectedMod.seoTitle.es : selectedMod.seoTitle.en}
                  </h2>
                  <p className="text-xs font-medium text-[#9EA4AD] leading-relaxed">
                    {isEs ? selectedMod.seoDescription.es : selectedMod.seoDescription.en}
                  </p>
                </div>
                <div className="space-y-3 text-sm text-[#D3D5D9] leading-relaxed">
                  {(isEs ? selectedMod.blogBody.es : selectedMod.blogBody.en).map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>
              </article>
            </div>

            {/* Right: Information + Actions (Abstro-style linear panel) */}
            <aside className="md:col-span-2 p-5 flex flex-col justify-between gap-6 bg-[#17191C]">
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#E3E5E8]">
                    {isEs ? "Información" : "Information"}
                  </span>
                  <div className="flex items-center gap-1.5 relative">
                    <button
                      type="button"
                      onClick={() => setShareOpen((o) => !o)}
                      title="Compartir enlace"
                      aria-label="Compartir enlace"
                      className="h-8 w-8 rounded-[10px] border-[1px] border-solid border-[#26282B] hover:border-[#4F555E] flex items-center justify-center text-[#9EA4AD] hover:text-[#E3E5E8] transition-colors cursor-pointer"
                    >
                      <ModIcon name="share" size={13} scaleWithSystem={false} />
                    </button>
                    {shareOpen && (
                      <div className="absolute right-0 top-full mt-2 w-48 rounded-[10px] border-[1px] border-solid border-[#26282B] bg-[#17191C] shadow-xl p-1.5 z-50 space-y-0.5 text-xs">
                        <button
                          type="button"
                          onClick={() => {
                            handleCopyLink(selectedMod.slug);
                            setShareOpen(false);
                          }}
                          className="w-full text-left px-3 py-1.5 rounded-[6px] text-[#E3E5E8] hover:bg-[#26282B] transition-colors cursor-pointer"
                        >
                          {isEs ? "Copiar enlace directo" : "Copy direct link"}
                        </button>
                        <a
                          href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(isEs ? selectedMod.seoTitle.es : selectedMod.seoTitle.en)}&url=${encodeURIComponent(`https://mod.carlosdamian.com${selectedMod.slug}`)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => setShareOpen(false)}
                          className="block w-full text-left px-3 py-1.5 rounded-[6px] text-[#9EA4AD] hover:text-[#E3E5E8] hover:bg-[#26282B] transition-colors"
                        >
                          {isEs ? "Compartir en X" : "Share on X"}
                        </a>
                        <a
                          href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(`https://mod.carlosdamian.com${selectedMod.slug}`)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => setShareOpen(false)}
                          className="block w-full text-left px-3 py-1.5 rounded-[6px] text-[#9EA4AD] hover:text-[#E3E5E8] hover:bg-[#26282B] transition-colors"
                        >
                          {isEs ? "Compartir en LinkedIn" : "Share on LinkedIn"}
                        </a>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setShareOpen(false);
                        setSelectedMod(null);
                      }}
                      aria-label="Close modal"
                      className="h-8 w-8 rounded-[10px] border-[1px] border-solid border-[#26282B] hover:border-[#4F555E] flex items-center justify-center text-[#9EA4AD] hover:text-[#E3E5E8] transition-colors cursor-pointer"
                    >
                      <ModIcon name="x" size={14} scaleWithSystem={false} />
                    </button>
                  </div>
                </div>

                <dl className="text-xs">
                  <div className="flex items-center justify-between py-2.5 border-b border-solid border-[#2E3034]">
                    <dt className="text-[#9EA4AD]">{isEs ? "ID del módulo" : "Module ID"}</dt>
                    <dd className="font-medium text-[#E3E5E8]">{selectedMod.id}</dd>
                  </div>
                  <div className="flex items-center justify-between py-2.5 border-b border-solid border-[#2E3034]">
                    <dt className="text-[#9EA4AD]">{isEs ? "Nombre" : "Name"}</dt>
                    <dd className="font-medium text-[#E3E5E8]">{selectedMod.name}</dd>
                  </div>
                  <div className="flex items-center justify-between py-2.5 border-b border-solid border-[#2E3034]">
                    <dt className="text-[#9EA4AD]">{isEs ? "Categoría" : "Category"}</dt>
                    <dd className="font-medium text-[#E3E5E8]">
                      {isEs ? selectedMod.categoryLabel.es : selectedMod.categoryLabel.en}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2.5 border-b border-solid border-[#2E3034]">
                    <dt className="text-[#9EA4AD]">{isEs ? "Ruta" : "Route"}</dt>
                    <dd className="font-medium text-[#E3E5E8]">{selectedMod.slug}</dd>
                  </div>
                </dl>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {selectedMod.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-0.5 rounded-[6px] bg-[#26282B]/70 text-[#9EA4AD] text-[11px]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-2 pt-4 border-t-[1px] border-solid border-[#26282B]">
                <a
                  href={selectedMod.slug}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full h-10 rounded-[10px] bg-[#F5F5F5] text-[#171717] text-xs font-semibold inline-flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
                >
                  <span>{isEs ? "Abrir herramienta" : "Open tool"}</span>
                  <ModIcon name="arrow-up-right" size={14} scaleWithSystem={false} />
                </a>
                <button
                  type="button"
                  onClick={() => handleCopyLink(selectedMod.slug)}
                  className="w-full h-9 rounded-[10px] bg-transparent hover:bg-[#26282B]/60 border-[1px] border-solid border-[#26282B] text-[#E3E5E8] text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <ModIcon name="copy" size={13} scaleWithSystem={false} />
                  <span>{isEs ? "Copiar enlace" : "Copy link"}</span>
                </button>
              </div>
            </aside>
          </div>
        </div>
      )}
    </div>
  );
};
