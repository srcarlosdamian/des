# Des · Sistema de Diseño Interactivo para Vibe Coding

**Des** es un estudio y sistema de diseño completo diseñado específicamente para **Vibe Coding** con agentes de IA (Cursor, Claude Code, Antigravity, Windsurf, v0, Lovable). Combina:

1. **Estética Base de Folio4**: Superficies editoriales limpias (`#FFFFFF` + escalas `50–950`), tinta expresiva (`950`) en lugar de `#000000` agresivo, scrollbars minimalistas de `5px` y opción *Zero-Shadow Flatness*.
2. **Los 66 Componentes Oficiales de `shadcn/ui`**: Documentados e interactivos de la `A` a la `Z` (`Accordion` hasta `Typography`), incluyendo las primitivas nuevas para interfaces de IA (`Attachment`, `Bubble`, `Code Block`, `Marker`, `Message`, `Message Scroller`, `Questionnaire`, `Trace`).
3. **Jerarquía de Botones Material Design 3 + Variante Notem + Tamaños Shadcn**: Incluye `default`, `secondary`, `stone`, `shell`, `outline`, `filter`, `ghost`, `destructive`, `link`, `m3-filled`, `m3-tonal`, `m3-elevated`, `m3-outlined`, `m3-text`, `notem` y `notem-soft`, conservando estrictamente las alturas compactas de `shadcn` (`h-7` a `h-11`).
4. **Sección Aislada de Fondos & Retículas Material 3**: `Dot Grid`, `Line Grid`, `Technical Blueprint` y `Diagonal Hatch` con `mask-radial-fade` contenidos exclusivamente en la sección de fondos.
5. **Dock Lateral Interactivo (Patrón Asbtro)**: Barra izquierda esbelta (`68px`) con cajón deslizable para configurar en vivo:
   - **8 Presets curados** (*Folio4 Editorial Rose*, *Folio4 Studio Lavender*, *Notem Mindful*, *Shadcn Crisp Zinc*, *Material 3 Expressive*, *Editorial Warm Paper*, *Linear Dark*, *Swiss Neo-Brutalist*).
   - **Escalas `50–950`** en tiempo real para Primario, Secundario, Neutro y Acento + las **28 escalas completas de Folio4 y Tailwind CSS**.
   - **215+ Tipografías Multi-Foundry** (*Google Fonts*, *Fontshare ITF* como Satoshi, General Sans, Clash Display, Cabinet Grotesk, Zodiak, Switzer, y *Open Foundries* como Geist, Mona Sans, Hubot Sans, Cal Sans, Pretendard) + cargador dinámico para las +1,600 fuentes de Google Fonts.
   - **Radios, Bordes, Sombras, Modo Claro/Oscuro, Dirección LTR/RTL e Iconografía** (`@phosphor-icons/react`, `@tabler/icons-react`, `lucide-react`).
6. **Exportación Dual Instantánea**:
   - **`DESIGN.md`**: Especificación completa (YAML frontmatter + CSS Variables + reglas anti-*AI-slop*) lista para colocar en la raíz de cualquier repositorio de Vibe Coding.
   - **`.html` Standalone**: Guía visual autocontenida lista para abrir en cualquier navegador o compartir.

## Desarrollo Local

```bash
npm install
npm run dev
```

## Compilación de Producción

```bash
npm run build
```
