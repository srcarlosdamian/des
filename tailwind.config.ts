import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

function scaleVars(prefix: string) {
  return {
    50: `hsl(var(--${prefix}-50))`,
    100: `hsl(var(--${prefix}-100))`,
    200: `hsl(var(--${prefix}-200))`,
    300: `hsl(var(--${prefix}-300))`,
    400: `hsl(var(--${prefix}-400))`,
    500: `hsl(var(--${prefix}-500))`,
    600: `hsl(var(--${prefix}-600))`,
    700: `hsl(var(--${prefix}-700))`,
    800: `hsl(var(--${prefix}-800))`,
    900: `hsl(var(--${prefix}-900))`,
    950: `hsl(var(--${prefix}-950))`,
  };
}

export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["var(--font-display)", "ui-sans-serif", "system-ui", "sans-serif"],
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        sidebar: "hsl(var(--sidebar-bg))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          hover: "hsl(var(--primary-hover))",
          soft: "hsl(var(--primary-soft))",
          foreground: "hsl(var(--primary-foreground))",
          ...scaleVars("primary"),
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          hover: "hsl(var(--secondary-hover))",
          soft: "hsl(var(--secondary-soft))",
          foreground: "hsl(var(--secondary-foreground))",
          ...scaleVars("secondary"),
        },
        tertiary: {
          DEFAULT: "hsl(var(--tertiary))",
          hover: "hsl(var(--tertiary-hover))",
          soft: "hsl(var(--tertiary-soft))",
          foreground: "hsl(var(--tertiary-foreground))",
          ...scaleVars("tertiary"),
        },
        neutral: scaleVars("neutral"),
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
          ...scaleVars("accent"),
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        success: {
          DEFAULT: "hsl(var(--success))",
          foreground: "hsl(var(--success-foreground))",
        },
        warning: {
          DEFAULT: "hsl(var(--warning))",
          foreground: "hsl(var(--warning-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius-card)",
        md: "var(--radius-box)",
        sm: "var(--radius-item)",
        control: "var(--radius)",
        button: "var(--radius-button)",
        box: "var(--radius-box)",
        item: "var(--radius-item)",
        card: "var(--radius-card)",
      },
      borderWidth: {
        DEFAULT: "var(--border-width)",
        0: "0px",
        px: "1px",
        control: "var(--control-border-width)",
        2: "2px",
        4: "4px",
        8: "8px",
      },
      boxShadow: {
        input: "var(--shadow-input)",
        control: "var(--shadow-control)",
        card: "var(--shadow-card)",
        raised: "var(--shadow-raised)",
        elevated: "var(--shadow-elevated)",
        floating: "var(--shadow-floating)",
        modal: "var(--shadow-modal)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [tailwindcssAnimate],
} satisfies Config;
