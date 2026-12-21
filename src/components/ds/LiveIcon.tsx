/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import {
  AlertCircle as LuAlert,
  AlertTriangle as LuAlertTriangle,
  AlignCenter as LuAlignCenter,
  AlignLeft as LuAlignLeft,
  AlignRight as LuAlignRight,
  ArrowDown as LuArrowDown,
  ArrowLeft as LuArrowLeft,
  ArrowRight as LuArrowRight,
  ArrowUpDown as LuArrowUpDown,
  ArrowUpRight as LuArrowUpRight,
  Bell as LuBell,
  Bold as LuBold,
  Box as LuBox,
  Calendar as LuCalendar,
  Camera as LuCamera,
  CreditCard as LuCard,
  BarChart3 as LuChart,
  Check as LuCheck,
  CheckCircle2 as LuCheckCircle,
  ChevronDown as LuChevronDown,
  ChevronLeft as LuChevronLeft,
  ChevronRight as LuChevronRight,
  ChevronsUpDown as LuChevronsUpDown,
  Circle as LuCircle,
  Clock as LuClock,
  Code2 as LuCode,
  Columns3 as LuColumns,
  Command as LuCommand,
  Compass as LuCompass,
  Copy as LuCopy,
  Cpu as LuCpu,
  Download as LuDownload,
  Droplets as LuDroplets,
  Pencil as LuEdit,
  Eye as LuEye,
  FileText as LuFile,
  FileCode2 as LuFileCode,
  Folder as LuFolder,
  Globe as LuGlobe,
  LayoutGrid as LuGrid,
  GripVertical as LuGripVertical,
  Home as LuHome,
  Image as LuImage,
  Inbox as LuInbox,
  Layers as LuLayers,
  Link2 as LuLink,
  List as LuList,
  Loader2 as LuLoader,
  Lock as LuLock,
  Mail as LuMail,
  Menu as LuMenu,
  MessageSquare as LuMessage,
  Minus as LuMinus,
  Moon as LuMoon,
  MoreHorizontal as LuMoreHorizontal,
  Music as LuMusic,
  Palette as LuPalette,
  PanelRight as LuPanelRight,
  PanelRightClose as LuPanelRightClose,
  Paperclip as LuPaperclip,
  Pause as LuPause,
  Pin as LuPin,
  Play as LuPlay,
  Plus as LuPlus,
  RefreshCw as LuRefresh,
  RotateCcw as LuRotateCcw,
  Search as LuSearch,
  Send as LuSend,
  Settings as LuSettings,
  Share2 as LuShare,
  SlidersHorizontal as LuSliders,
  Sparkles as LuSparkles,
  Star as LuStar,
  Sun as LuSun,
  Tag as LuTag,
  Terminal as LuTerminal,
  ThumbsUp as LuThumbsUp,
  Trash2 as LuTrash,
  Type as LuType,
  Upload as LuUpload,
  User as LuUser,
  Users as LuUsers,
  Wifi as LuWifi,
  X as LuX,
} from "lucide-react";
import { useDesignSystem } from "@/context/DesignSystemContext";
import { cn } from "@/lib/utils";

export type IconCategoryKey =
  | "all"
  | "navigation"
  | "actions"
  | "communication"
  | "media"
  | "commerce"
  | "system";

type AnyIconComponent = React.ComponentType<any>;
type DualIconEntry = { outline: AnyIconComponent; solid: AnyIconComponent };
type IconPackMap = Record<string, AnyIconComponent | DualIconEntry>;

export interface UniversalIconDef {
  id: string;
  label: string;
  category: Exclude<IconCategoryKey, "all">;
  showcase: boolean;
  lucide: AnyIconComponent;
}

export const ICON_CATEGORIES: { id: IconCategoryKey; label: string }[] = [
  { id: "all", label: "All categories" },
  { id: "navigation", label: "Navigation" },
  { id: "actions", label: "Actions & Editing" },
  { id: "communication", label: "Communication & AI" },
  { id: "media", label: "Files & Media" },
  { id: "commerce", label: "Data & Commerce" },
  { id: "system", label: "System & Status" },
];

export const ALL_REGISTERED_ICONS: UniversalIconDef[] = [
  {
    id: "home",
    label: "Home",
    category: "navigation",
    showcase: true,
    lucide: LuHome,
  },
  {
    id: "search",
    label: "Search",
    category: "navigation",
    showcase: true,
    lucide: LuSearch,
  },
  {
    id: "compass",
    label: "Compass",
    category: "navigation",
    showcase: true,
    lucide: LuCompass,
  },
  {
    id: "layers",
    label: "Layers",
    category: "navigation",
    showcase: true,
    lucide: LuLayers,
  },
  {
    id: "grid",
    label: "Grid",
    category: "navigation",
    showcase: true,
    lucide: LuGrid,
  },
  {
    id: "arrow-right",
    label: "Arrow",
    category: "navigation",
    showcase: true,
    lucide: LuArrowRight,
  },
  {
    id: "menu",
    label: "Menu",
    category: "navigation",
    showcase: false,
    lucide: LuMenu,
  },
  {
    id: "arrow-left",
    label: "Back",
    category: "navigation",
    showcase: false,
    lucide: LuArrowLeft,
  },
  {
    id: "arrow-down",
    label: "Down",
    category: "navigation",
    showcase: false,
    lucide: LuArrowDown,
  },
  {
    id: "arrow-up-right",
    label: "External",
    category: "navigation",
    showcase: false,
    lucide: LuArrowUpRight,
  },
  {
    id: "arrow-up-down",
    label: "Sort",
    category: "navigation",
    showcase: false,
    lucide: LuArrowUpDown,
  },
  {
    id: "chevron-down",
    label: "Chevron Down",
    category: "navigation",
    showcase: false,
    lucide: LuChevronDown,
  },
  {
    id: "chevron-left",
    label: "Chevron Left",
    category: "navigation",
    showcase: false,
    lucide: LuChevronLeft,
  },
  {
    id: "chevron-right",
    label: "Chevron Right",
    category: "navigation",
    showcase: false,
    lucide: LuChevronRight,
  },
  {
    id: "chevrons-up-down",
    label: "Select",
    category: "navigation",
    showcase: false,
    lucide: LuChevronsUpDown,
  },
  {
    id: "panel-right",
    label: "Sidebar",
    category: "navigation",
    showcase: false,
    lucide: LuPanelRight,
  },
  {
    id: "panel-right-close",
    label: "Collapse",
    category: "navigation",
    showcase: false,
    lucide: LuPanelRightClose,
  },
  {
    id: "plus",
    label: "Plus",
    category: "actions",
    showcase: true,
    lucide: LuPlus,
  },
  {
    id: "edit",
    label: "Edit",
    category: "actions",
    showcase: true,
    lucide: LuEdit,
  },
  {
    id: "copy",
    label: "Copy",
    category: "actions",
    showcase: true,
    lucide: LuCopy,
  },
  {
    id: "trash",
    label: "Trash",
    category: "actions",
    showcase: true,
    lucide: LuTrash,
  },
  {
    id: "download",
    label: "Download",
    category: "actions",
    showcase: true,
    lucide: LuDownload,
  },
  {
    id: "upload",
    label: "Upload",
    category: "actions",
    showcase: false,
    lucide: LuUpload,
  },
  {
    id: "minus",
    label: "Minus",
    category: "actions",
    showcase: false,
    lucide: LuMinus,
  },
  {
    id: "star",
    label: "Star",
    category: "actions",
    showcase: false,
    lucide: LuStar,
  },
  {
    id: "users",
    label: "Users",
    category: "actions",
    showcase: false,
    lucide: LuUsers,
  },
  {
    id: "wifi",
    label: "Wi-Fi",
    category: "actions",
    showcase: false,
    lucide: LuWifi,
  },
  {
    id: "music",
    label: "Music",
    category: "actions",
    showcase: false,
    lucide: LuMusic,
  },
  {
    id: "pause",
    label: "Pause",
    category: "actions",
    showcase: false,
    lucide: LuPause,
  },
  {
    id: "play",
    label: "Play",
    category: "actions",
    showcase: false,
    lucide: LuPlay,
  },
  {
    id: "share",
    label: "Share",
    category: "actions",
    showcase: true,
    lucide: LuShare,
  },
  {
    id: "x",
    label: "Close",
    category: "actions",
    showcase: false,
    lucide: LuX,
  },
  {
    id: "pin",
    label: "Pin",
    category: "actions",
    showcase: false,
    lucide: LuPin,
  },
  {
    id: "link",
    label: "Link",
    category: "actions",
    showcase: false,
    lucide: LuLink,
  },
  {
    id: "eye",
    label: "View",
    category: "actions",
    showcase: false,
    lucide: LuEye,
  },
  {
    id: "thumbs-up",
    label: "Like",
    category: "actions",
    showcase: false,
    lucide: LuThumbsUp,
  },
  {
    id: "more-horizontal",
    label: "More",
    category: "actions",
    showcase: false,
    lucide: LuMoreHorizontal,
  },
  {
    id: "grip-vertical",
    label: "Drag",
    category: "actions",
    showcase: false,
    lucide: LuGripVertical,
  },
  {
    id: "sliders",
    label: "Filters",
    category: "actions",
    showcase: false,
    lucide: LuSliders,
  },
  {
    id: "refresh",
    label: "Refresh",
    category: "actions",
    showcase: false,
    lucide: LuRefresh,
  },
  {
    id: "rotate-ccw",
    label: "Reset",
    category: "actions",
    showcase: false,
    lucide: LuRotateCcw,
  },
  {
    id: "bold",
    label: "Bold",
    category: "actions",
    showcase: false,
    lucide: LuBold,
  },
  {
    id: "align-left",
    label: "Align Left",
    category: "actions",
    showcase: false,
    lucide: LuAlignLeft,
  },
  {
    id: "align-center",
    label: "Align Center",
    category: "actions",
    showcase: false,
    lucide: LuAlignCenter,
  },
  {
    id: "align-right",
    label: "Align Right",
    category: "actions",
    showcase: false,
    lucide: LuAlignRight,
  },
  {
    id: "sparkles",
    label: "AI",
    category: "communication",
    showcase: true,
    lucide: LuSparkles,
  },
  {
    id: "message",
    label: "Chat",
    category: "communication",
    showcase: true,
    lucide: LuMessage,
  },
  {
    id: "send",
    label: "Send",
    category: "communication",
    showcase: true,
    lucide: LuSend,
  },
  {
    id: "bell",
    label: "Bell",
    category: "communication",
    showcase: true,
    lucide: LuBell,
  },
  {
    id: "mail",
    label: "Mail",
    category: "communication",
    showcase: true,
    lucide: LuMail,
  },
  {
    id: "user",
    label: "User",
    category: "communication",
    showcase: true,
    lucide: LuUser,
  },
  {
    id: "folder",
    label: "Folder",
    category: "media",
    showcase: true,
    lucide: LuFolder,
  },
  {
    id: "file",
    label: "File",
    category: "media",
    showcase: true,
    lucide: LuFile,
  },
  {
    id: "paperclip",
    label: "Attach",
    category: "media",
    showcase: true,
    lucide: LuPaperclip,
  },
  {
    id: "image",
    label: "Image",
    category: "media",
    showcase: true,
    lucide: LuImage,
  },
  {
    id: "play",
    label: "Play",
    category: "media",
    showcase: true,
    lucide: LuPlay,
  },
  {
    id: "camera",
    label: "Camera",
    category: "media",
    showcase: true,
    lucide: LuCamera,
  },
  {
    id: "code",
    label: "Code",
    category: "media",
    showcase: true,
    lucide: LuCode,
  },
  {
    id: "file-code",
    label: "HTML",
    category: "media",
    showcase: false,
    lucide: LuFileCode,
  },
  {
    id: "chart",
    label: "Chart",
    category: "commerce",
    showcase: true,
    lucide: LuChart,
  },
  {
    id: "calendar",
    label: "Calendar",
    category: "commerce",
    showcase: true,
    lucide: LuCalendar,
  },
  {
    id: "clock",
    label: "Clock",
    category: "commerce",
    showcase: true,
    lucide: LuClock,
  },
  {
    id: "tag",
    label: "Tag",
    category: "commerce",
    showcase: true,
    lucide: LuTag,
  },
  {
    id: "card",
    label: "Billing",
    category: "commerce",
    showcase: true,
    lucide: LuCard,
  },
  {
    id: "globe",
    label: "Globe",
    category: "commerce",
    showcase: true,
    lucide: LuGlobe,
  },
  {
    id: "inbox",
    label: "Inbox",
    category: "commerce",
    showcase: false,
    lucide: LuInbox,
  },
  {
    id: "list",
    label: "List",
    category: "commerce",
    showcase: false,
    lucide: LuList,
  },
  {
    id: "columns",
    label: "Columns",
    category: "commerce",
    showcase: false,
    lucide: LuColumns,
  },
  {
    id: "settings",
    label: "Settings",
    category: "system",
    showcase: true,
    lucide: LuSettings,
  },
  {
    id: "check-circle",
    label: "Success",
    category: "system",
    showcase: true,
    lucide: LuCheckCircle,
  },
  {
    id: "alert",
    label: "Alert",
    category: "system",
    showcase: true,
    lucide: LuAlert,
  },
  {
    id: "lock",
    label: "Lock",
    category: "system",
    showcase: true,
    lucide: LuLock,
  },
  {
    id: "terminal",
    label: "Terminal",
    category: "system",
    showcase: true,
    lucide: LuTerminal,
  },
  {
    id: "cpu",
    label: "Agent",
    category: "system",
    showcase: true,
    lucide: LuCpu,
  },
  {
    id: "check",
    label: "Check",
    category: "system",
    showcase: false,
    lucide: LuCheck,
  },
  {
    id: "alert-triangle",
    label: "Warning",
    category: "system",
    showcase: false,
    lucide: LuAlertTriangle,
  },
  {
    id: "command",
    label: "Command",
    category: "system",
    showcase: false,
    lucide: LuCommand,
  },
  {
    id: "loader",
    label: "Loader",
    category: "system",
    showcase: false,
    lucide: LuLoader,
  },
  {
    id: "circle",
    label: "Circle",
    category: "system",
    showcase: false,
    lucide: LuCircle,
  },
  {
    id: "sun",
    label: "Light",
    category: "system",
    showcase: false,
    lucide: LuSun,
  },
  {
    id: "moon",
    label: "Dark",
    category: "system",
    showcase: false,
    lucide: LuMoon,
  },
  {
    id: "palette",
    label: "Palette",
    category: "system",
    showcase: false,
    lucide: LuPalette,
  },
  {
    id: "type",
    label: "Typography",
    category: "system",
    showcase: false,
    lucide: LuType,
  },
  {
    id: "box",
    label: "Geometry",
    category: "system",
    showcase: false,
    lucide: LuBox,
  },
  {
    id: "droplets",
    label: "Elevation",
    category: "system",
    showcase: false,
    lucide: LuDroplets,
  },
];

export const UNIVERSAL_ICONS: UniversalIconDef[] = ALL_REGISTERED_ICONS.filter(
  (i) => i.showcase
);

const ICON_LOOKUP = new Map<string, UniversalIconDef>(
  ALL_REGISTERED_ICONS.map((i) => [i.id, i])
);

const iconPackCache = new Map<string, IconPackMap>();
const iconPackPromises = new Map<string, Promise<void>>();
const packListeners = new Set<() => void>();

const PACK_LOADERS: Record<string, () => Promise<{ default: IconPackMap }>> = {
  phosphor: () => import("./icons/phosphor"),
  tabler: () => import("./icons/tabler"),
  heroicons: () => import("./icons/heroicons"),
  radix: () => import("./icons/radix"),
  carbon: () => import("./icons/carbon"),
  remix: () => import("./icons/remix"),
  iconoir: () => import("./icons/iconoir"),
  material: () => import("./icons/material"),
  ionicons: () => import("./icons/ionicons"),
  octicons: () => import("./icons/octicons"),
  bootstrap: () => import("./icons/bootstrap"),
};

function ensureIconPack(lib: string) {
  if (lib === "lucide" || iconPackCache.has(lib) || iconPackPromises.has(lib)) return;
  const loader = PACK_LOADERS[lib];
  if (!loader) return;
  const p = loader()
    .then((mod) => {
      iconPackCache.set(lib, mod.default);
      packListeners.forEach((fn) => fn());
    })
    .catch(() => {})
    .finally(() => {
      iconPackPromises.delete(lib);
    });
  iconPackPromises.set(lib, p);
}

export const LiveIcon: React.FC<{
  name: string;
  size?: number;
  scaleWithSystem?: boolean;
  className?: string;
  withContainer?: boolean;
  role?: "primary" | "secondary" | "tertiary";
}> = ({
  name,
  size,
  scaleWithSystem = true,
  className,
  withContainer = false,
  role = "primary",
}) => {
  const { config } = useDesignSystem();
  const [, setTick] = useState(0);

  useEffect(() => {
    if (config.iconLibrary === "lucide" || iconPackCache.has(config.iconLibrary)) return;
    const onLoad = () => setTick((t) => t + 1);
    packListeners.add(onLoad);
    ensureIconPack(config.iconLibrary);
    return () => {
      packListeners.delete(onLoad);
    };
  }, [config.iconLibrary]);

  const def = ICON_LOOKUP.get(name) ?? ALL_REGISTERED_ICONS[0];
  const resolvedSize =
    size === undefined
      ? config.iconSizePx
      : scaleWithSystem
      ? Math.max(10, Math.round(size * (config.iconSizePx / 16)))
      : size;

  const isSolid = config.iconStyle === "solid";
  const pxStyle = { width: resolvedSize, height: resolvedSize };
  const pack = config.iconLibrary !== "lucide" ? iconPackCache.get(config.iconLibrary) : undefined;
  const entry = pack?.[def.id];

  let node: React.ReactNode;
  if (!entry) {
    const Cmp = def.lucide;
    node = (
      <Cmp
        size={resolvedSize}
        strokeWidth={config.iconStrokeWidth}
        className={cn("shrink-0", className)}
      />
    );
  } else if (config.iconLibrary === "phosphor") {
    const Cmp = entry as AnyIconComponent;
    node = (
      <Cmp
        size={resolvedSize}
        weight={config.phosphorWeight}
        className={cn("shrink-0", className)}
      />
    );
  } else if (config.iconLibrary === "tabler" || config.iconLibrary === "iconoir") {
    const Cmp = entry as AnyIconComponent;
    node = (
      <Cmp
        size={resolvedSize}
        width={resolvedSize}
        height={resolvedSize}
        stroke={config.iconLibrary === "tabler" ? config.iconStrokeWidth : undefined}
        strokeWidth={config.iconStrokeWidth}
        className={cn("shrink-0", className)}
      />
    );
  } else if (config.iconLibrary === "radix") {
    const Cmp = entry as AnyIconComponent;
    node = <Cmp style={pxStyle} className={cn("shrink-0", className)} />;
  } else if (config.iconLibrary === "carbon" || config.iconLibrary === "octicons") {
    const Cmp = entry as AnyIconComponent;
    node = <Cmp size={resolvedSize} className={cn("shrink-0", className)} />;
  } else if (typeof entry === "object" && "outline" in entry) {
    const Cmp = isSolid ? entry.solid : entry.outline;
    if (config.iconLibrary === "heroicons") {
      node = (
        <Cmp
          style={pxStyle}
          strokeWidth={isSolid ? undefined : config.iconStrokeWidth}
          className={cn("shrink-0", className)}
        />
      );
    } else {
      node = <Cmp size={resolvedSize} className={cn("shrink-0", className)} />;
    }
  } else {
    const Cmp = entry as AnyIconComponent;
    node = <Cmp size={resolvedSize} className={cn("shrink-0", className)} />;
  }

  if (!withContainer || config.iconContainerStyle === "none") {
    return <>{node}</>;
  }

  const tonalBg =
    role === "tertiary"
      ? "bg-tertiary-soft"
      : role === "secondary"
      ? "bg-secondary-soft"
      : "bg-primary-soft";

  const containerStyles = {
    soft: "rounded-item bg-muted text-foreground",
    tonal: cn("rounded-item text-foreground", tonalBg),
    circle: "rounded-full bg-muted text-foreground",
    outline: "rounded-item border border-border bg-background text-foreground",
  }[config.iconContainerStyle];

  return (
    <span
      className={cn(
        "inline-flex items-center justify-center shrink-0",
        containerStyles
      )}
      style={{
        width: resolvedSize + 16,
        height: resolvedSize + 16,
      }}
    >
      {node}
    </span>
  );
};
