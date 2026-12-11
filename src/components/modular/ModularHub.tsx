import React, { useState } from "react";
import { MOD_CATEGORIES, MOD_TOOLS, type ModCategory, type ModTool } from "@/data/mods";
import { LiveIcon } from "@/components/ds/LiveIcon";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export const ModularHub: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<ModCategory>("all");
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "az">("newest");
  const [selectedMod, setSelectedMod] = useState<ModTool | null>(null);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const populatedCategories = MOD_CATEGORIES.filter(
    (cat) => cat.id === "all" || MOD_TOOLS.some((t) => t.category === cat.id)
  );

  const filteredTools = (
    activeCategory === "all"
      ? MOD_TOOLS
      : MOD_TOOLS.filter((t) => t.category === activeCategory)
  )
    .slice()
    .sort((a, b) => {
      if (sortBy === "az") return a.name.localeCompare(b.name);
      if (sortBy === "oldest") return a.id.localeCompare(b.id);
      return b.id.localeCompare(a.id);
    });

  const handleCopyLink = (slug: string) => {
    const url = `${window.location.origin}${slug}`;
    navigator.clipboard?.writeText(url);
    toast.success(`Link copied: ${url}`);
  };

  return (
    <div
      style={{ fontFamily: "'Google Sans', 'Plus Jakarta Sans', 'Inter', system-ui, sans-serif" }}
      className="min-h-screen bg-[#131416] text-[#F5F5F7] flex flex-col antialiased selection:bg-white/20"
    >
      {/* Header */}
      <header className="w-full border-b border-white/[0.06] bg-[#131416]/90 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-[1400px] mx-auto px-6 sm:px-10 h-14 flex items-center justify-between">
          <span className="font-semibold tracking-tight text-[15px] text-white">
            Modular
          </span>

          <a
            href="https://carlosdamian.com"
            target="_blank"
            rel="noopener noreferrer"
            className="h-8 px-3.5 rounded-full bg-transparent hover:bg-white/[0.06] border border-white/[0.16] text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
          >
            <span>Visitar portafolio</span>
            <LiveIcon name="arrow-up-right" size={13} scaleWithSystem={false} />
          </a>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 max-w-[1400px] w-full mx-auto px-6 sm:px-10 py-10 space-y-8">
        {/* Hero SEO */}
        <section className="w-full space-y-3 pt-2">
          <h1 className="text-4xl sm:text-[48px] font-bold tracking-[-0.03em] text-white leading-[1.08]">
            Modular — Vibe coding tools
            <br className="hidden sm:block" /> for creative &amp; visual designers
          </h1>
          <p className="text-[13px] sm:text-sm text-[#8E929B] leading-relaxed">
            Fast, browser-native micro-tools for design systems, color tokens, and visual workflows. Zero database, instant export.
          </p>
        </section>

        {/* Category Filters (left) + Sort (right) */}
        <section className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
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
                    "h-8 px-3 rounded-lg text-xs font-medium transition-colors cursor-pointer inline-flex items-center gap-1.5",
                    active
                      ? "bg-white/[0.12] text-white"
                      : "text-[#8E929B] hover:text-white hover:bg-white/[0.06]"
                  )}
                >
                  {cat.id === "all" && (
                    <LiveIcon name="layers" size={13} scaleWithSystem={false} />
                  )}
                  <span>{cat.id === "all" ? "All assets" : cat.label}</span>
                  {cat.id !== "all" && (
                    <span className="text-[11px] opacity-60">({count})</span>
                  )}
                </button>
              );
            })}
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            aria-label="Sort modules"
            className="h-8 px-3 rounded-lg bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.08] text-xs text-[#D4D4D8] focus:outline-none cursor-pointer"
          >
            <option value="newest" className="bg-[#1C1E22] text-white">Newest</option>
            <option value="oldest" className="bg-[#1C1E22] text-white">Oldest</option>
            <option value="az" className="bg-[#1C1E22] text-white">A – Z</option>
          </select>
        </section>

        {/* Tools Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredTools.map((tool) => (
            <button
              key={tool.id}
              type="button"
              onClick={() => setSelectedMod(tool)}
              className="group text-left cursor-pointer flex flex-col gap-3"
            >
              {/* Square Image Placeholder (no card background, rounded corners) */}
              <div className="aspect-square w-full rounded-2xl bg-[#1C1E22] flex flex-col items-center justify-center gap-2 relative overflow-hidden group-hover:ring-1 group-hover:ring-white/20 transition-all">
                <LiveIcon
                  name="layers"
                  size={28}
                  scaleWithSystem={false}
                  className="text-white/25 group-hover:scale-105 transition-transform"
                />
                <span className="font-mono text-[10px] uppercase tracking-wider text-white/35">
                  {tool.id} · Preview
                </span>
              </div>

              <div className="space-y-1 px-0.5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold text-white">
                    {tool.name}
                  </h2>
                  <span className="font-mono text-[10px] text-[#8E929B]">
                    {tool.id}
                  </span>
                </div>
                <p className="text-xs text-[#8E929B] line-clamp-2 leading-relaxed">
                  {tool.shortDesc}
                </p>
              </div>
            </button>
          ))}
        </section>

        {/* SEO & FAQ Accordions */}
        <section className="pt-8 border-t border-white/[0.06] space-y-4 max-w-3xl">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-white tracking-tight">
              About Modular &amp; FAQ
            </h2>
            <p className="text-xs text-[#8E929B]">
              Everything you need to know about our browser-native design and vibe-coding tools.
            </p>
          </div>

          <div className="divide-y divide-white/[0.06] border border-white/[0.07] rounded-2xl bg-[#18191C] overflow-hidden">
            {[
              {
                q: "What is Modular (mod.carlosdamian.com)?",
                a: "Modular is a curated hub of fast, browser-native micro-tools for visual designers, UI engineers, and vibe-coding workflows. Every module runs 100% client-side with zero database and no signup required.",
              },
              {
                q: "What is UID (mod-1) and what can I build with it?",
                a: "UID (mod-1) is our real-time Design System & Token Studio. You can configure 50–950 chromatic scales, neutral surface depths (from pure OLED black to soft slate), typography, borders, shadows, and icon libraries across 65+ live UI components.",
              },
              {
                q: "How do I export tokens to Figma, CSS, or AI coding agents?",
                a: "Inside UID (/ui), open the Export panel to copy or download DESIGN.md (ready for AI coding agents), CSS Variables, JSON Tokens, Standalone HTML, or Figma (Tokens JSON) compatible with Figma Variables and Tokens Studio.",
              },
              {
                q: "Are my design systems or assets stored on a server?",
                a: "No. Everything runs locally in your browser and persists in localStorage, so your palettes, presets, and configurations stay private and load instantly.",
              },
            ].map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-white/[0.03] transition-colors cursor-pointer"
                  >
                    <span className="text-sm font-medium text-white">{item.q}</span>
                    <LiveIcon
                      name="chevron-down"
                      size={15}
                      scaleWithSystem={false}
                      className={cn(
                        "text-[#8E929B] transition-transform duration-150 shrink-0",
                        isOpen && "rotate-180"
                      )}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-xs sm:text-[13px] text-[#A1A1AA] leading-relaxed">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/[0.07] py-6">
        <div className="max-w-[1400px] mx-auto px-6 sm:px-10 flex items-center justify-between text-xs text-[#71717A]">
          <span>Modular · {MOD_TOOLS.length} module(s)</span>
          <span className="font-mono">mod.carlosdamian.com</span>
        </div>
      </footer>

      {/* Appstro-style Preview + SEO Mini-Blog Modal */}
      {selectedMod && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
          onClick={() => setSelectedMod(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl max-h-[88vh] rounded-2xl bg-[#131316] text-[#F5F5F7] border border-white/[0.1] shadow-2xl overflow-hidden flex flex-col"
          >
            {/* Modal Top Bar */}
            <div className="px-6 py-4 border-b border-white/[0.08] flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-[11px] px-2 py-0.5 rounded-full bg-white/[0.07] text-[#A1A1AA]">
                  {selectedMod.id}
                </span>
                <span className="font-semibold text-base text-white">
                  {selectedMod.name}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMod(null)}
                className="h-8 w-8 rounded-lg hover:bg-white/[0.08] flex items-center justify-center text-[#A1A1AA] hover:text-white cursor-pointer"
                aria-label="Close modal"
              >
                <LiveIcon name="x" size={16} scaleWithSystem={false} />
              </button>
            </div>

            {/* Modal Body: Left SEO Blog + Right Information */}
            <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-3">
              {/* Left: Preview + Mini-Blog SEO */}
              <div className="md:col-span-2 p-6 space-y-6 border-b md:border-b-0 md:border-r border-white/[0.08]">
                <div className="aspect-video w-full rounded-xl bg-[#1A1A1F] border border-white/[0.06] flex flex-col items-center justify-center gap-2">
                  <LiveIcon
                    name="image"
                    size={28}
                    scaleWithSystem={false}
                    className="text-white/30"
                  />
                  <span className="font-mono text-[11px] text-[#71717A]">
                    {selectedMod.name} · Preview media
                  </span>
                </div>

                <article className="space-y-3">
                  <h2 className="text-xl font-semibold text-white">
                    {selectedMod.seoTitle}
                  </h2>
                  <p className="text-xs font-medium text-[#A1A1AA] leading-relaxed">
                    {selectedMod.seoDescription}
                  </p>
                  <div className="space-y-3 pt-2 text-sm text-[#D4D4D8] leading-relaxed">
                    {selectedMod.blogBody.map((para, i) => (
                      <p key={i}>{para}</p>
                    ))}
                  </div>
                </article>
              </div>

              {/* Right: Information + Actions */}
              <aside className="p-6 flex flex-col justify-between gap-6 bg-[#0F0F12]">
                <div className="space-y-5">
                  <h3 className="text-xs font-mono uppercase tracking-wider text-[#71717A]">
                    Information
                  </h3>

                  <dl className="space-y-3 text-xs">
                    <div className="flex items-center justify-between">
                      <dt className="text-[#71717A]">Module ID</dt>
                      <dd className="font-mono font-medium text-white">{selectedMod.id}</dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="text-[#71717A]">Name</dt>
                      <dd className="font-medium text-white">{selectedMod.name}</dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="text-[#71717A]">Category</dt>
                      <dd className="text-[#D4D4D8]">{selectedMod.categoryLabel}</dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="text-[#71717A]">Route</dt>
                      <dd className="font-mono text-[#D4D4D8]">{selectedMod.slug}</dd>
                    </div>
                  </dl>

                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {selectedMod.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded-full bg-white/[0.06] text-[#A1A1AA] text-[11px]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-2.5 pt-4 border-t border-white/[0.08]">
                  <a
                    href={selectedMod.slug}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full h-10 rounded-full bg-white text-[#0A0A0B] text-[13px] font-semibold inline-flex items-center justify-center gap-2 hover:bg-white/90 transition-colors"
                  >
                    <span>Abrir herramienta</span>
                    <LiveIcon name="arrow-up-right" size={14} scaleWithSystem={false} />
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopyLink(selectedMod.slug)}
                    className="w-full h-9 rounded-full bg-white/[0.08] hover:bg-white/[0.14] text-white text-[13px] font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <LiveIcon name="copy" size={13} scaleWithSystem={false} />
                    <span>Copiar enlace</span>
                  </button>
                </div>
              </aside>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
