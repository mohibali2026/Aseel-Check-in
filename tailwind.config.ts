import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['system-ui', '-apple-system', '"Segoe UI"', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Fira Code"', 'ui-monospace', 'monospace'],
      },
      fontSize: {
        'ds-xs':   ['11px', { lineHeight: '1.4' }],
        'ds-sm':   ['13px', { lineHeight: '1.5' }],
        'ds-base': ['15px', { lineHeight: '1.6' }],
        'ds-md':   ['17px', { lineHeight: '1.5' }],
        'ds-lg':   ['20px', { lineHeight: '1.4' }],
        'ds-xl':   ['24px', { lineHeight: '1.3' }],
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        'ds-sm': '6px',
        'ds-md': '12px',
        'ds-lg': '16px',
      },
      boxShadow: {
        'ds-subtle': '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)',
        'ds-medium': '0 4px 16px rgba(0,0,0,0.10), 0 1px 4px rgba(0,0,0,0.06)',
        'ds-strong': '0 8px 32px rgba(0,0,0,0.14), 0 2px 8px rgba(0,0,0,0.08)',
      },
      colors: {
        /* ── shadcn component colors ── */
        background:  "hsl(var(--background))",
        foreground:  "hsl(var(--foreground))",
        card:        { DEFAULT: "hsl(var(--card))", foreground: "hsl(var(--card-foreground))" },
        popover:     { DEFAULT: "hsl(var(--popover))", foreground: "hsl(var(--popover-foreground))" },
        primary:     { DEFAULT: "hsl(var(--primary))", foreground: "hsl(var(--primary-foreground))" },
        secondary:   { DEFAULT: "hsl(var(--secondary))", foreground: "hsl(var(--secondary-foreground))" },
        muted:       { DEFAULT: "hsl(var(--muted))", foreground: "hsl(var(--muted-foreground))" },
        accent:      { DEFAULT: "hsl(var(--accent))", foreground: "hsl(var(--accent-foreground))" },
        destructive: { DEFAULT: "hsl(var(--destructive))", foreground: "hsl(var(--destructive-foreground))" },
        border:      "hsl(var(--border))",
        input:       "hsl(var(--input))",
        ring:        "hsl(var(--ring))",

        /* ── Design system semantic tokens ── */
        /* Backgrounds — use as bg-ds-* */
        "ds-page":          "var(--bg-base)",
        "ds-surface":       "var(--bg-elevated)",
        "ds-sunken":        "var(--bg-sunken)",
        "ds-brand":         "var(--interactive-primary)",
        "ds-brand-subtle":  "var(--bg-primary-subtle)",
        "ds-success-bg":    "var(--bg-success)",
        "ds-warning-bg":    "var(--bg-warning)",
        "ds-danger-bg":     "var(--bg-danger)",
        "ds-info-bg":       "var(--bg-info)",

        /* Text — use as text-ds-* */
        "ds-text":          "var(--text-primary)",
        "ds-text-2":        "var(--text-secondary)",
        "ds-text-3":        "var(--text-tertiary)",
        "ds-text-muted":    "var(--text-disabled)",
        "ds-text-inverse":  "var(--text-inverse)",
        "ds-text-brand":    "var(--text-link)",
        "ds-text-success":  "var(--text-success)",
        "ds-text-warning":  "var(--text-warning)",
        "ds-text-danger":   "var(--text-danger)",

        /* Borders — use as border-ds-* */
        "ds-border":        "var(--border-base)",
        "ds-border-subtle": "var(--border-subtle)",
        "ds-border-strong": "var(--border-strong)",
        "ds-border-brand":  "var(--border-primary)",
        "ds-border-danger": "var(--border-danger)",

        /* Interactive hover states */
        "ds-hover-ghost":      "var(--interactive-ghost-hover)",
        "ds-hover-primary":    "var(--interactive-primary-hover)",
        "ds-hover-secondary":  "var(--interactive-secondary-hover)",
        "ds-active":           "var(--interactive-primary-active)",
        "ds-danger":           "var(--interactive-danger)",
        "ds-danger-hover":     "var(--interactive-danger-hover)",

        /* Icons — use as text-ds-icon-* */
        "ds-icon":          "var(--icon-default)",
        "ds-icon-muted":    "var(--icon-subtle)",
        "ds-icon-brand":    "var(--icon-primary)",
        "ds-icon-success":  "var(--icon-success)",
        "ds-icon-warning":  "var(--icon-warning)",
        "ds-icon-danger":   "var(--icon-danger)",
      },
    },
  },
  plugins: [],
};

export default config;
