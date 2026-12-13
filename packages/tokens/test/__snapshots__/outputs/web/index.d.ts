// 생성물 — 수정 금지. pnpm --filter @terracelab/trellis-tokens build
/** CSS 변수 참조. tokens.color.bg.surface === 'var(--tl-color-bg-surface)' */
export declare const tokens: {
  readonly border: {
    readonly width: {
      readonly "1": "var(--tl-border-width-1)";
      readonly "2": "var(--tl-border-width-2)";
      readonly "3": "var(--tl-border-width-3)";
    };
  };
  readonly breakpoint: {
    readonly sm: "var(--tl-breakpoint-sm)";
    readonly md: "var(--tl-breakpoint-md)";
    readonly lg: "var(--tl-breakpoint-lg)";
    readonly xl: "var(--tl-breakpoint-xl)";
    readonly "2xl": "var(--tl-breakpoint-2xl)";
  };
  readonly color: {
    readonly alpha: {
      readonly black: {
        readonly "40": "var(--tl-color-alpha-black-40)";
        readonly "48": "var(--tl-color-alpha-black-48)";
        readonly "60": "var(--tl-color-alpha-black-60)";
        readonly "64": "var(--tl-color-alpha-black-64)";
      };
      readonly white: {
        readonly "56": "var(--tl-color-alpha-white-56)";
      };
      readonly blue: {
        readonly "16": "var(--tl-color-alpha-blue-16)";
      };
      readonly neutral: {
        readonly "16": "var(--tl-color-alpha-neutral-16)";
      };
      readonly red: {
        readonly "16": "var(--tl-color-alpha-red-16)";
      };
      readonly green: {
        readonly "16": "var(--tl-color-alpha-green-16)";
      };
      readonly amber: {
        readonly "16": "var(--tl-color-alpha-amber-16)";
      };
      readonly violet: {
        readonly "16": "var(--tl-color-alpha-violet-16)";
      };
      readonly teal: {
        readonly "16": "var(--tl-color-alpha-teal-16)";
      };
      readonly brand: {
        readonly "8": "var(--tl-color-alpha-brand-8)";
        readonly "16": "var(--tl-color-alpha-brand-16)";
        readonly "24": "var(--tl-color-alpha-brand-24)";
      };
    };
    readonly brand: {
      readonly "50": "var(--tl-color-brand-50)";
      readonly "100": "var(--tl-color-brand-100)";
      readonly "200": "var(--tl-color-brand-200)";
      readonly "300": "var(--tl-color-brand-300)";
      readonly "400": "var(--tl-color-brand-400)";
      readonly "500": "var(--tl-color-brand-500)";
      readonly "600": "var(--tl-color-brand-600)";
      readonly "700": "var(--tl-color-brand-700)";
      readonly "800": "var(--tl-color-brand-800)";
      readonly "900": "var(--tl-color-brand-900)";
      readonly "950": "var(--tl-color-brand-950)";
      readonly default: "var(--tl-color-brand-default)";
      readonly hover: "var(--tl-color-brand-hover)";
      readonly active: "var(--tl-color-brand-active)";
      readonly subtle: "var(--tl-color-brand-subtle)";
      readonly onBrand: "var(--tl-color-brand-on-brand)";
      readonly tint: "var(--tl-color-brand-tint)";
      readonly accent: "var(--tl-color-brand-accent)";
    };
    readonly shell: {
      readonly "100": "var(--tl-color-shell-100)";
      readonly "300": "var(--tl-color-shell-300)";
      readonly "600": "var(--tl-color-shell-600)";
      readonly "700": "var(--tl-color-shell-700)";
      readonly "750": "var(--tl-color-shell-750)";
      readonly "800": "var(--tl-color-shell-800)";
      readonly "850": "var(--tl-color-shell-850)";
      readonly "900": "var(--tl-color-shell-900)";
      readonly "925": "var(--tl-color-shell-925)";
      readonly "950": "var(--tl-color-shell-950)";
    };
    readonly cvd: {
      readonly vermilion: "var(--tl-color-cvd-vermilion)";
      readonly blue: "var(--tl-color-cvd-blue)";
      readonly orange: "var(--tl-color-cvd-orange)";
      readonly sky: "var(--tl-color-cvd-sky)";
      readonly purple: "var(--tl-color-cvd-purple)";
      readonly gray: "var(--tl-color-cvd-gray)";
      readonly dark: {
        readonly vermilion: "var(--tl-color-cvd-dark-vermilion)";
        readonly blue: "var(--tl-color-cvd-dark-blue)";
        readonly orange: "var(--tl-color-cvd-dark-orange)";
        readonly sky: "var(--tl-color-cvd-dark-sky)";
        readonly purple: "var(--tl-color-cvd-dark-purple)";
        readonly gray: "var(--tl-color-cvd-dark-gray)";
      };
    };
    readonly base: {
      readonly white: "var(--tl-color-base-white)";
      readonly black: "var(--tl-color-base-black)";
    };
    readonly blue: {
      readonly "50": "var(--tl-color-blue-50)";
      readonly "100": "var(--tl-color-blue-100)";
      readonly "200": "var(--tl-color-blue-200)";
      readonly "300": "var(--tl-color-blue-300)";
      readonly "400": "var(--tl-color-blue-400)";
      readonly "500": "var(--tl-color-blue-500)";
      readonly "600": "var(--tl-color-blue-600)";
      readonly "700": "var(--tl-color-blue-700)";
      readonly "800": "var(--tl-color-blue-800)";
      readonly "900": "var(--tl-color-blue-900)";
      readonly "950": "var(--tl-color-blue-950)";
    };
    readonly neutral: {
      readonly "50": "var(--tl-color-neutral-50)";
      readonly "100": "var(--tl-color-neutral-100)";
      readonly "200": "var(--tl-color-neutral-200)";
      readonly "300": "var(--tl-color-neutral-300)";
      readonly "400": "var(--tl-color-neutral-400)";
      readonly "500": "var(--tl-color-neutral-500)";
      readonly "600": "var(--tl-color-neutral-600)";
      readonly "700": "var(--tl-color-neutral-700)";
      readonly "800": "var(--tl-color-neutral-800)";
      readonly "900": "var(--tl-color-neutral-900)";
      readonly "950": "var(--tl-color-neutral-950)";
    };
    readonly graphite: {
      readonly "50": "var(--tl-color-graphite-50)";
      readonly "100": "var(--tl-color-graphite-100)";
      readonly "200": "var(--tl-color-graphite-200)";
      readonly "300": "var(--tl-color-graphite-300)";
      readonly "400": "var(--tl-color-graphite-400)";
      readonly "500": "var(--tl-color-graphite-500)";
      readonly "600": "var(--tl-color-graphite-600)";
      readonly "700": "var(--tl-color-graphite-700)";
      readonly "800": "var(--tl-color-graphite-800)";
      readonly "900": "var(--tl-color-graphite-900)";
      readonly "950": "var(--tl-color-graphite-950)";
    };
    readonly red: {
      readonly "50": "var(--tl-color-red-50)";
      readonly "100": "var(--tl-color-red-100)";
      readonly "200": "var(--tl-color-red-200)";
      readonly "300": "var(--tl-color-red-300)";
      readonly "400": "var(--tl-color-red-400)";
      readonly "500": "var(--tl-color-red-500)";
      readonly "600": "var(--tl-color-red-600)";
      readonly "700": "var(--tl-color-red-700)";
      readonly "800": "var(--tl-color-red-800)";
      readonly "900": "var(--tl-color-red-900)";
      readonly "950": "var(--tl-color-red-950)";
    };
    readonly green: {
      readonly "50": "var(--tl-color-green-50)";
      readonly "100": "var(--tl-color-green-100)";
      readonly "200": "var(--tl-color-green-200)";
      readonly "300": "var(--tl-color-green-300)";
      readonly "400": "var(--tl-color-green-400)";
      readonly "500": "var(--tl-color-green-500)";
      readonly "600": "var(--tl-color-green-600)";
      readonly "700": "var(--tl-color-green-700)";
      readonly "800": "var(--tl-color-green-800)";
      readonly "900": "var(--tl-color-green-900)";
      readonly "950": "var(--tl-color-green-950)";
    };
    readonly amber: {
      readonly "50": "var(--tl-color-amber-50)";
      readonly "100": "var(--tl-color-amber-100)";
      readonly "200": "var(--tl-color-amber-200)";
      readonly "300": "var(--tl-color-amber-300)";
      readonly "400": "var(--tl-color-amber-400)";
      readonly "500": "var(--tl-color-amber-500)";
      readonly "600": "var(--tl-color-amber-600)";
      readonly "700": "var(--tl-color-amber-700)";
      readonly "800": "var(--tl-color-amber-800)";
      readonly "900": "var(--tl-color-amber-900)";
      readonly "950": "var(--tl-color-amber-950)";
    };
    readonly violet: {
      readonly "50": "var(--tl-color-violet-50)";
      readonly "100": "var(--tl-color-violet-100)";
      readonly "200": "var(--tl-color-violet-200)";
      readonly "300": "var(--tl-color-violet-300)";
      readonly "400": "var(--tl-color-violet-400)";
      readonly "500": "var(--tl-color-violet-500)";
      readonly "600": "var(--tl-color-violet-600)";
      readonly "700": "var(--tl-color-violet-700)";
      readonly "800": "var(--tl-color-violet-800)";
      readonly "900": "var(--tl-color-violet-900)";
      readonly "950": "var(--tl-color-violet-950)";
    };
    readonly teal: {
      readonly "50": "var(--tl-color-teal-50)";
      readonly "100": "var(--tl-color-teal-100)";
      readonly "200": "var(--tl-color-teal-200)";
      readonly "300": "var(--tl-color-teal-300)";
      readonly "400": "var(--tl-color-teal-400)";
      readonly "500": "var(--tl-color-teal-500)";
      readonly "600": "var(--tl-color-teal-600)";
      readonly "700": "var(--tl-color-teal-700)";
      readonly "800": "var(--tl-color-teal-800)";
      readonly "900": "var(--tl-color-teal-900)";
      readonly "950": "var(--tl-color-teal-950)";
    };
    readonly bg: {
      readonly canvas: "var(--tl-color-bg-canvas)";
      readonly surface: "var(--tl-color-bg-surface)";
      readonly elevated: "var(--tl-color-bg-elevated)";
      readonly sunken: "var(--tl-color-bg-sunken)";
      readonly nav: "var(--tl-color-bg-nav)";
      readonly overlay: "var(--tl-color-bg-overlay)";
      readonly rowSelected: "var(--tl-color-bg-row-selected)";
    };
    readonly nav: {
      readonly fg: "var(--tl-color-nav-fg)";
      readonly fgMuted: "var(--tl-color-nav-fg-muted)";
      readonly fgActive: "var(--tl-color-nav-fg-active)";
      readonly hover: "var(--tl-color-nav-hover)";
      readonly selected: "var(--tl-color-nav-selected)";
      readonly border: "var(--tl-color-nav-border)";
      readonly focus: "var(--tl-color-nav-focus)";
      readonly sub: "var(--tl-color-nav-sub)";
    };
    readonly avatar: {
      readonly "1": {
        readonly bg: "var(--tl-color-avatar-1-bg)";
        readonly fg: "var(--tl-color-avatar-1-fg)";
      };
      readonly "2": {
        readonly bg: "var(--tl-color-avatar-2-bg)";
        readonly fg: "var(--tl-color-avatar-2-fg)";
      };
      readonly "3": {
        readonly bg: "var(--tl-color-avatar-3-bg)";
        readonly fg: "var(--tl-color-avatar-3-fg)";
      };
      readonly "4": {
        readonly bg: "var(--tl-color-avatar-4-bg)";
        readonly fg: "var(--tl-color-avatar-4-fg)";
      };
      readonly "5": {
        readonly bg: "var(--tl-color-avatar-5-bg)";
        readonly fg: "var(--tl-color-avatar-5-fg)";
      };
      readonly "6": {
        readonly bg: "var(--tl-color-avatar-6-bg)";
        readonly fg: "var(--tl-color-avatar-6-fg)";
      };
    };
    readonly fg: {
      readonly primary: "var(--tl-color-fg-primary)";
      readonly secondary: "var(--tl-color-fg-secondary)";
      readonly tertiary: "var(--tl-color-fg-tertiary)";
      readonly disabled: "var(--tl-color-fg-disabled)";
      readonly inverse: "var(--tl-color-fg-inverse)";
      readonly link: "var(--tl-color-fg-link)";
      readonly strong: "var(--tl-color-fg-strong)";
      readonly watermark: "var(--tl-color-fg-watermark)";
      readonly watermarkShadow: "var(--tl-color-fg-watermark-shadow)";
    };
    readonly border: {
      readonly default: "var(--tl-color-border-default)";
      readonly strong: "var(--tl-color-border-strong)";
      readonly focus: "var(--tl-color-border-focus)";
      readonly selected: "var(--tl-color-border-selected)";
      readonly divider: "var(--tl-color-border-divider)";
      readonly focusStrong: "var(--tl-color-border-focus-strong)";
      readonly hover: "var(--tl-color-border-hover)";
    };
    readonly status: {
      readonly info: {
        readonly default: "var(--tl-color-status-info-default)";
        readonly subtle: "var(--tl-color-status-info-subtle)";
        readonly on: "var(--tl-color-status-info-on)";
      };
      readonly success: {
        readonly default: "var(--tl-color-status-success-default)";
        readonly subtle: "var(--tl-color-status-success-subtle)";
        readonly on: "var(--tl-color-status-success-on)";
      };
      readonly warning: {
        readonly default: "var(--tl-color-status-warning-default)";
        readonly subtle: "var(--tl-color-status-warning-subtle)";
        readonly on: "var(--tl-color-status-warning-on)";
      };
      readonly danger: {
        readonly default: "var(--tl-color-status-danger-default)";
        readonly subtle: "var(--tl-color-status-danger-subtle)";
        readonly on: "var(--tl-color-status-danger-on)";
      };
    };
    readonly finance: {
      readonly income: "var(--tl-color-finance-income)";
      readonly expense: "var(--tl-color-finance-expense)";
      readonly neutral: "var(--tl-color-finance-neutral)";
    };
    readonly approval: {
      readonly draft: {
        readonly default: "var(--tl-color-approval-draft-default)";
        readonly subtle: "var(--tl-color-approval-draft-subtle)";
        readonly text: "var(--tl-color-approval-draft-text)";
      };
      readonly pending: {
        readonly default: "var(--tl-color-approval-pending-default)";
        readonly subtle: "var(--tl-color-approval-pending-subtle)";
        readonly text: "var(--tl-color-approval-pending-text)";
      };
      readonly approved: {
        readonly default: "var(--tl-color-approval-approved-default)";
        readonly subtle: "var(--tl-color-approval-approved-subtle)";
        readonly text: "var(--tl-color-approval-approved-text)";
      };
      readonly rejected: {
        readonly default: "var(--tl-color-approval-rejected-default)";
        readonly subtle: "var(--tl-color-approval-rejected-subtle)";
        readonly text: "var(--tl-color-approval-rejected-text)";
      };
      readonly withdrawn: {
        readonly default: "var(--tl-color-approval-withdrawn-default)";
        readonly subtle: "var(--tl-color-approval-withdrawn-subtle)";
        readonly text: "var(--tl-color-approval-withdrawn-text)";
      };
    };
    readonly module: {
      readonly erp: {
        readonly default: "var(--tl-color-module-erp-default)";
        readonly subtle: "var(--tl-color-module-erp-subtle)";
        readonly gradientFrom: "var(--tl-color-module-erp-gradient-from)";
        readonly gradientTo: "var(--tl-color-module-erp-gradient-to)";
      };
      readonly groupware: {
        readonly default: "var(--tl-color-module-groupware-default)";
        readonly subtle: "var(--tl-color-module-groupware-subtle)";
        readonly gradientFrom: "var(--tl-color-module-groupware-gradient-from)";
        readonly gradientTo: "var(--tl-color-module-groupware-gradient-to)";
      };
      readonly ecm: {
        readonly default: "var(--tl-color-module-ecm-default)";
        readonly subtle: "var(--tl-color-module-ecm-subtle)";
        readonly gradientFrom: "var(--tl-color-module-ecm-gradient-from)";
        readonly gradientTo: "var(--tl-color-module-ecm-gradient-to)";
      };
      readonly crm: {
        readonly default: "var(--tl-color-module-crm-default)";
        readonly subtle: "var(--tl-color-module-crm-subtle)";
        readonly gradientFrom: "var(--tl-color-module-crm-gradient-from)";
        readonly gradientTo: "var(--tl-color-module-crm-gradient-to)";
      };
      readonly scm: {
        readonly default: "var(--tl-color-module-scm-default)";
        readonly subtle: "var(--tl-color-module-scm-subtle)";
        readonly gradientFrom: "var(--tl-color-module-scm-gradient-from)";
        readonly gradientTo: "var(--tl-color-module-scm-gradient-to)";
      };
      readonly commerce: {
        readonly default: "var(--tl-color-module-commerce-default)";
        readonly subtle: "var(--tl-color-module-commerce-subtle)";
        readonly gradientFrom: "var(--tl-color-module-commerce-gradient-from)";
        readonly gradientTo: "var(--tl-color-module-commerce-gradient-to)";
      };
      readonly mes: {
        readonly default: "var(--tl-color-module-mes-default)";
        readonly subtle: "var(--tl-color-module-mes-subtle)";
        readonly gradientFrom: "var(--tl-color-module-mes-gradient-from)";
        readonly gradientTo: "var(--tl-color-module-mes-gradient-to)";
      };
      readonly onTile: "var(--tl-color-module-on-tile)";
    };
    readonly chart: {
      readonly series: {
        readonly "1": "var(--tl-color-chart-series-1)";
        readonly "2": "var(--tl-color-chart-series-2)";
        readonly "3": "var(--tl-color-chart-series-3)";
        readonly "4": "var(--tl-color-chart-series-4)";
        readonly "5": "var(--tl-color-chart-series-5)";
      };
      readonly compare: "var(--tl-color-chart-compare)";
      readonly grid: "var(--tl-color-chart-grid)";
      readonly axis: "var(--tl-color-chart-axis)";
      readonly track: "var(--tl-color-chart-track)";
      readonly heat: {
        readonly "1": "var(--tl-color-chart-heat-1)";
        readonly "2": "var(--tl-color-chart-heat-2)";
        readonly "3": "var(--tl-color-chart-heat-3)";
        readonly "4": "var(--tl-color-chart-heat-4)";
        readonly "5": "var(--tl-color-chart-heat-5)";
      };
      readonly heatInk: "var(--tl-color-chart-heat-ink)";
    };
  };
  readonly font: {
    readonly family: {
      readonly sans: "var(--tl-font-family-sans)";
      readonly mono: "var(--tl-font-family-mono)";
    };
    readonly weight: {
      readonly "400": "var(--tl-font-weight-400)";
      readonly "500": "var(--tl-font-weight-500)";
      readonly "600": "var(--tl-font-weight-600)";
      readonly "700": "var(--tl-font-weight-700)";
    };
    readonly numeric: "var(--tl-font-numeric)";
    readonly letterSpacing: {
      readonly tight: "var(--tl-font-letter-spacing-tight)";
      readonly normal: "var(--tl-font-letter-spacing-normal)";
    };
  };
  readonly layout: {
    readonly globalBar: {
      readonly height: "var(--tl-layout-global-bar-height)";
    };
    readonly sidebar: {
      readonly width: "var(--tl-layout-sidebar-width)";
      readonly collapsedWidth: "var(--tl-layout-sidebar-collapsed-width)";
    };
    readonly content: {
      readonly maxWidth: "var(--tl-layout-content-max-width)";
      readonly maxWidthWide: "var(--tl-layout-content-max-width-wide)";
    };
    readonly gutter: {
      readonly default: "var(--tl-layout-gutter-default)";
      readonly compact: "var(--tl-layout-gutter-compact)";
    };
    readonly desktop: {
      readonly minWidth: "var(--tl-layout-desktop-min-width)";
    };
    readonly wide: {
      readonly minWidth: "var(--tl-layout-wide-min-width)";
    };
  };
  readonly duration: {
    readonly "100": "var(--tl-duration-100)";
    readonly "150": "var(--tl-duration-150)";
    readonly "200": "var(--tl-duration-200)";
    readonly "300": "var(--tl-duration-300)";
    readonly fast: "var(--tl-duration-fast)";
    readonly normal: "var(--tl-duration-normal)";
    readonly slow: "var(--tl-duration-slow)";
    readonly slower: "var(--tl-duration-slower)";
    readonly spin: "var(--tl-duration-spin)";
    readonly pulse: "var(--tl-duration-pulse)";
    readonly essential: "var(--tl-duration-essential)";
  };
  readonly easing: {
    readonly standard: "var(--tl-easing-standard)";
    readonly decelerate: "var(--tl-easing-decelerate)";
    readonly accelerate: "var(--tl-easing-accelerate)";
    readonly enter: "var(--tl-easing-enter)";
    readonly exit: "var(--tl-easing-exit)";
  };
  readonly radius: {
    readonly xs: "var(--tl-radius-xs)";
    readonly sm: "var(--tl-radius-sm)";
    readonly md: "var(--tl-radius-md)";
    readonly lg: "var(--tl-radius-lg)";
    readonly xl: "var(--tl-radius-xl)";
    readonly full: "var(--tl-radius-full)";
  };
  readonly shadow: {
    readonly sm: "var(--tl-shadow-sm)";
    readonly md: "var(--tl-shadow-md)";
    readonly lg: "var(--tl-shadow-lg)";
  };
  readonly size: {
    readonly icon: {
      readonly "16": "var(--tl-size-icon-16)";
      readonly "20": "var(--tl-size-icon-20)";
      readonly "24": "var(--tl-size-icon-24)";
    };
    readonly moduleIcon: {
      readonly "32": "var(--tl-size-module-icon-32)";
      readonly "40": "var(--tl-size-module-icon-40)";
      readonly "48": "var(--tl-size-module-icon-48)";
    };
    readonly avatar: {
      readonly "24": "var(--tl-size-avatar-24)";
      readonly "32": "var(--tl-size-avatar-32)";
      readonly "40": "var(--tl-size-avatar-40)";
      readonly "48": "var(--tl-size-avatar-48)";
    };
    readonly touch: {
      readonly min: "var(--tl-size-touch-min)";
      readonly control: "var(--tl-size-touch-control)";
      readonly main: "var(--tl-size-touch-main)";
    };
  };
  readonly space: {
    readonly "0": "var(--tl-space-0)";
    readonly "2": "var(--tl-space-2)";
    readonly "4": "var(--tl-space-4)";
    readonly "6": "var(--tl-space-6)";
    readonly "8": "var(--tl-space-8)";
    readonly "10": "var(--tl-space-10)";
    readonly "12": "var(--tl-space-12)";
    readonly "14": "var(--tl-space-14)";
    readonly "16": "var(--tl-space-16)";
    readonly "18": "var(--tl-space-18)";
    readonly "20": "var(--tl-space-20)";
    readonly "24": "var(--tl-space-24)";
    readonly "28": "var(--tl-space-28)";
    readonly "32": "var(--tl-space-32)";
    readonly "40": "var(--tl-space-40)";
    readonly "48": "var(--tl-space-48)";
    readonly "64": "var(--tl-space-64)";
  };
  readonly z: {
    readonly base: "var(--tl-z-base)";
    readonly sticky: "var(--tl-z-sticky)";
    readonly dropdown: "var(--tl-z-dropdown)";
    readonly overlay: "var(--tl-z-overlay)";
    readonly modal: "var(--tl-z-modal)";
    readonly toast: "var(--tl-z-toast)";
  };
  readonly density: {
    readonly row: {
      readonly height: "var(--tl-density-row-height)";
      readonly heightTall: "var(--tl-density-row-height-tall)";
    };
    readonly control: {
      readonly height: {
        readonly xs: "var(--tl-density-control-height-xs)";
        readonly sm: "var(--tl-density-control-height-sm)";
        readonly md: "var(--tl-density-control-height-md)";
        readonly lg: "var(--tl-density-control-height-lg)";
        readonly xl: "var(--tl-density-control-height-xl)";
      };
    };
    readonly card: {
      readonly padding: "var(--tl-density-card-padding)";
    };
    readonly body: {
      readonly fontSize: "var(--tl-density-body-font-size)";
      readonly lineHeight: "var(--tl-density-body-line-height)";
    };
    readonly input: {
      readonly fontSize: "var(--tl-density-input-font-size)";
    };
    readonly gutter: "var(--tl-density-gutter)";
  };
  readonly type: {
    readonly display: {
      readonly fontSize: "var(--tl-type-display-font-size)";
      readonly lineHeight: "var(--tl-type-display-line-height)";
      readonly fontWeight: "var(--tl-type-display-font-weight)";
      readonly letterSpacing: "var(--tl-type-display-letter-spacing)";
    };
    readonly h1: {
      readonly fontSize: "var(--tl-type-h1-font-size)";
      readonly lineHeight: "var(--tl-type-h1-line-height)";
      readonly fontWeight: "var(--tl-type-h1-font-weight)";
      readonly letterSpacing: "var(--tl-type-h1-letter-spacing)";
    };
    readonly h2: {
      readonly fontSize: "var(--tl-type-h2-font-size)";
      readonly lineHeight: "var(--tl-type-h2-line-height)";
      readonly fontWeight: "var(--tl-type-h2-font-weight)";
      readonly letterSpacing: "var(--tl-type-h2-letter-spacing)";
    };
    readonly h3: {
      readonly fontSize: "var(--tl-type-h3-font-size)";
      readonly lineHeight: "var(--tl-type-h3-line-height)";
      readonly fontWeight: "var(--tl-type-h3-font-weight)";
      readonly letterSpacing: "var(--tl-type-h3-letter-spacing)";
    };
    readonly h4: {
      readonly fontSize: "var(--tl-type-h4-font-size)";
      readonly lineHeight: "var(--tl-type-h4-line-height)";
      readonly fontWeight: "var(--tl-type-h4-font-weight)";
      readonly letterSpacing: "var(--tl-type-h4-letter-spacing)";
    };
    readonly body: {
      readonly fontSize: "var(--tl-type-body-font-size)";
      readonly lineHeight: "var(--tl-type-body-line-height)";
      readonly fontWeight: "var(--tl-type-body-font-weight)";
      readonly letterSpacing: "var(--tl-type-body-letter-spacing)";
    };
    readonly label: {
      readonly fontSize: "var(--tl-type-label-font-size)";
      readonly lineHeight: "var(--tl-type-label-line-height)";
      readonly fontWeight: "var(--tl-type-label-font-weight)";
      readonly letterSpacing: "var(--tl-type-label-letter-spacing)";
    };
    readonly caption: {
      readonly fontSize: "var(--tl-type-caption-font-size)";
      readonly lineHeight: "var(--tl-type-caption-line-height)";
      readonly fontWeight: "var(--tl-type-caption-font-weight)";
      readonly letterSpacing: "var(--tl-type-caption-letter-spacing)";
    };
    readonly micro: {
      readonly fontSize: "var(--tl-type-micro-font-size)";
      readonly lineHeight: "var(--tl-type-micro-line-height)";
      readonly fontWeight: "var(--tl-type-micro-font-weight)";
      readonly letterSpacing: "var(--tl-type-micro-letter-spacing)";
    };
    readonly mono: {
      readonly fontSize: "var(--tl-type-mono-font-size)";
      readonly lineHeight: "var(--tl-type-mono-line-height)";
      readonly fontWeight: "var(--tl-type-mono-font-weight)";
      readonly letterSpacing: "var(--tl-type-mono-letter-spacing)";
    };
    readonly amount: {
      readonly fontSize: "var(--tl-type-amount-font-size)";
      readonly lineHeight: "var(--tl-type-amount-line-height)";
      readonly fontWeight: "var(--tl-type-amount-font-weight)";
      readonly letterSpacing: "var(--tl-type-amount-letter-spacing)";
    };
    readonly amountLg: {
      readonly fontSize: "var(--tl-type-amount-lg-font-size)";
      readonly lineHeight: "var(--tl-type-amount-lg-line-height)";
      readonly fontWeight: "var(--tl-type-amount-lg-font-weight)";
      readonly letterSpacing: "var(--tl-type-amount-lg-letter-spacing)";
    };
  };
  readonly paper: {
    readonly bg: "var(--tl-paper-bg)";
    readonly fg: "var(--tl-paper-fg)";
    readonly muted: "var(--tl-paper-muted)";
    readonly line: "var(--tl-paper-line)";
    readonly lineStrong: "var(--tl-paper-line-strong)";
    readonly fill: "var(--tl-paper-fill)";
    readonly shadow: "var(--tl-paper-shadow)";
    readonly size: {
      readonly a4: {
        readonly width: "var(--tl-paper-size-a4-width)";
        readonly height: "var(--tl-paper-size-a4-height)";
      };
      readonly a5: {
        readonly width: "var(--tl-paper-size-a5-width)";
        readonly height: "var(--tl-paper-size-a5-height)";
      };
    };
    readonly margin: {
      readonly sm: "var(--tl-paper-margin-sm)";
      readonly md: "var(--tl-paper-margin-md)";
    };
    readonly type: {
      readonly display: {
        readonly fontSize: "var(--tl-paper-type-display-font-size)";
        readonly lineHeight: "var(--tl-paper-type-display-line-height)";
      };
      readonly h1: {
        readonly fontSize: "var(--tl-paper-type-h1-font-size)";
        readonly lineHeight: "var(--tl-paper-type-h1-line-height)";
      };
      readonly h2: {
        readonly fontSize: "var(--tl-paper-type-h2-font-size)";
        readonly lineHeight: "var(--tl-paper-type-h2-line-height)";
      };
      readonly h3: {
        readonly fontSize: "var(--tl-paper-type-h3-font-size)";
        readonly lineHeight: "var(--tl-paper-type-h3-line-height)";
      };
      readonly body: {
        readonly fontSize: "var(--tl-paper-type-body-font-size)";
        readonly lineHeight: "var(--tl-paper-type-body-line-height)";
      };
      readonly label: {
        readonly fontSize: "var(--tl-paper-type-label-font-size)";
        readonly lineHeight: "var(--tl-paper-type-label-line-height)";
      };
      readonly caption: {
        readonly fontSize: "var(--tl-paper-type-caption-font-size)";
        readonly lineHeight: "var(--tl-paper-type-caption-line-height)";
      };
    };
  };
};

/** primitive raw 값(CSS 표기). 컴포넌트 코드에서는 쓰지 않는다. */
export declare const primitives: {
  readonly border: {
    readonly width: {
      readonly "1": "1px";
      readonly "2": "2px";
      readonly "3": "3px";
    };
  };
  readonly breakpoint: {
    readonly sm: "640px";
    readonly md: "768px";
    readonly lg: "1024px";
    readonly xl: "1280px";
    readonly "2xl": "1536px";
  };
  readonly color: {
    readonly alpha: {
      readonly black: {
        readonly "40": "#00000066";
        readonly "48": "#0000007A";
        readonly "60": "#00000099";
        readonly "64": "#000000A3";
      };
      readonly white: {
        readonly "56": "#FFFFFF8F";
      };
      readonly blue: {
        readonly "16": "#5F91FF29";
      };
      readonly neutral: {
        readonly "16": "#9CA3AF29";
      };
      readonly red: {
        readonly "16": "#F6727029";
      };
      readonly green: {
        readonly "16": "#5AB57729";
      };
      readonly amber: {
        readonly "16": "#FBB85C29";
      };
      readonly violet: {
        readonly "16": "#9486FF29";
      };
      readonly teal: {
        readonly "16": "#5AB8B829";
      };
      readonly brand: {
        readonly "8": "#FF886714";
        readonly "16": "#FF886729";
        readonly "24": "#FF88673D";
      };
    };
    readonly brand: {
      readonly "50": "#FFF2EE";
      readonly "100": "#FFE4DC";
      readonly "200": "#FFD0C3";
      readonly "300": "#FFB39D";
      readonly "400": "#FF8867";
      readonly "500": "#FE5C2B";
      readonly "600": "#CC3A00";
      readonly "700": "#A22C00";
      readonly "800": "#7A1F00";
      readonly "900": "#541200";
      readonly "950": "#2E0600";
    };
    readonly shell: {
      readonly "100": "#EAE1DE";
      readonly "300": "#BDB4B2";
      readonly "600": "#5B5351";
      readonly "700": "#4A4341";
      readonly "750": "#423A38";
      readonly "800": "#3A3331";
      readonly "850": "#352E2C";
      readonly "900": "#332C2A";
      readonly "925": "#2B2422";
      readonly "950": "#251E1D";
    };
    readonly cvd: {
      readonly vermilion: "#D55E00";
      readonly blue: "#0072B2";
      readonly orange: "#E69F00";
      readonly sky: "#56B4E9";
      readonly purple: "#CC79A7";
      readonly gray: "#8B929C";
      readonly dark: {
        readonly vermilion: "#D97324";
        readonly blue: "#006A9F";
        readonly orange: "#B68B13";
        readonly sky: "#339DD0";
        readonly purple: "#C473A6";
        readonly gray: "#9A9A9A";
      };
    };
    readonly base: {
      readonly white: "#FFFFFF";
      readonly black: "#000000";
    };
    readonly blue: {
      readonly "50": "#F0F5FF";
      readonly "100": "#DBE7FF";
      readonly "200": "#BFD4FF";
      readonly "300": "#94B8FF";
      readonly "400": "#5F91FF";
      readonly "500": "#2F6BFF";
      readonly "600": "#1F56E2";
      readonly "700": "#1141BE";
      readonly "800": "#082E96";
      readonly "900": "#031D6E";
      readonly "950": "#000B46";
    };
    readonly neutral: {
      readonly "50": "#F7F7F8";
      readonly "100": "#F3F4F6";
      readonly "200": "#E5E7EB";
      readonly "300": "#D1D5DB";
      readonly "400": "#9CA3AF";
      readonly "500": "#646B78";
      readonly "600": "#4B5563";
      readonly "700": "#374151";
      readonly "800": "#1F2937";
      readonly "900": "#111827";
      readonly "950": "#030712";
    };
    readonly graphite: {
      readonly "50": "#F2F2F2";
      readonly "100": "#DCDCDC";
      readonly "200": "#A6A6A6";
      readonly "300": "#9A9A9A";
      readonly "400": "#6E6E73";
      readonly "500": "#4A4A4E";
      readonly "600": "#3A3A3D";
      readonly "700": "#2C2C2F";
      readonly "800": "#232326";
      readonly "900": "#1C1C1E";
      readonly "950": "#141414";
    };
    readonly red: {
      readonly "50": "#FFF2F0";
      readonly "100": "#FFE0DE";
      readonly "200": "#FFC8C4";
      readonly "300": "#FFA29D";
      readonly "400": "#F67270";
      readonly "500": "#E5484D";
      readonly "600": "#C7313A";
      readonly "700": "#A31A27";
      readonly "800": "#7E0818";
      readonly "900": "#59000C";
      readonly "950": "#320004";
    };
    readonly green: {
      readonly "50": "#EEF8F0";
      readonly "100": "#DAEEDF";
      readonly "200": "#BBE2C5";
      readonly "300": "#91CFA1";
      readonly "400": "#5AB577";
      readonly "500": "#1F9D55";
      readonly "600": "#008543";
      readonly "700": "#006934";
      readonly "800": "#004F25";
      readonly "900": "#003617";
      readonly "950": "#001C09";
    };
    readonly amber: {
      readonly "50": "#FCF4EA";
      readonly "100": "#FCEBD8";
      readonly "200": "#FEDFBA";
      readonly "300": "#FFCE91";
      readonly "400": "#FBB85C";
      readonly "500": "#F5A524";
      readonly "600": "#CD8600";
      readonly "700": "#9F6700";
      readonly "800": "#734A00";
      readonly "900": "#4A2E00";
      readonly "950": "#221200";
    };
    readonly violet: {
      readonly "50": "#F4F4FF";
      readonly "100": "#E5E5FF";
      readonly "200": "#D1D0FF";
      readonly "300": "#B5B1FF";
      readonly "400": "#9486FF";
      readonly "500": "#7C5CFF";
      readonly "600": "#6846E1";
      readonly "700": "#5331BC";
      readonly "800": "#3F2094";
      readonly "900": "#2B116C";
      readonly "950": "#170244";
    };
    readonly teal: {
      readonly "50": "#EDF7F7";
      readonly "100": "#DAEEEE";
      readonly "200": "#BCE3E2";
      readonly "300": "#92D0D0";
      readonly "400": "#5AB8B8";
      readonly "500": "#1BA3A3";
      readonly "600": "#008989";
      readonly "700": "#006B6B";
      readonly "800": "#005050";
      readonly "900": "#003535";
      readonly "950": "#001B1B";
    };
  };
  readonly font: {
    readonly family: {
      readonly sans: "'Pretendard Variable', Pretendard, -apple-system, BlinkMacSystemFont, 'Apple SD Gothic Neo', 'Noto Sans KR', system-ui, sans-serif";
      readonly mono: "ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace";
    };
    readonly weight: {
      readonly "400": 400;
      readonly "500": 500;
      readonly "600": 600;
      readonly "700": 700;
    };
    readonly numeric: "tabular-nums";
    readonly letterSpacing: {
      readonly tight: "-0.01em";
      readonly normal: "0em";
    };
  };
  readonly layout: {
    readonly globalBar: {
      readonly height: "48px";
    };
    readonly sidebar: {
      readonly width: "240px";
      readonly collapsedWidth: "64px";
    };
    readonly content: {
      readonly maxWidth: "1440px";
      readonly maxWidthWide: "1600px";
    };
    readonly gutter: {
      readonly default: "24px";
      readonly compact: "16px";
    };
    readonly desktop: {
      readonly minWidth: "1024px";
    };
    readonly wide: {
      readonly minWidth: "1920px";
    };
  };
  readonly duration: {
    readonly "100": "100ms";
    readonly "150": "150ms";
    readonly "200": "200ms";
    readonly "300": "300ms";
    readonly fast: "100ms";
    readonly normal: "150ms";
    readonly slow: "200ms";
    readonly slower: "300ms";
    readonly spin: "900ms";
    readonly pulse: "1500ms";
    readonly essential: "900ms";
  };
  readonly easing: {
    readonly standard: "cubic-bezier(0.2, 0, 0, 1)";
    readonly decelerate: "cubic-bezier(0, 0, 0, 1)";
    readonly accelerate: "cubic-bezier(0.3, 0, 1, 1)";
    readonly enter: "cubic-bezier(0, 0, 0, 1)";
    readonly exit: "cubic-bezier(0.3, 0, 1, 1)";
  };
  readonly radius: {
    readonly xs: "4px";
    readonly sm: "6px";
    readonly md: "8px";
    readonly lg: "12px";
    readonly xl: "16px";
    readonly full: "9999px";
  };
  readonly shadow: {
    readonly sm: "0px 1px 3px 0px #0000000F";
    readonly md: "0px 4px 12px 0px #00000014";
    readonly lg: "0px 8px 24px 0px #0000001A";
  };
  readonly size: {
    readonly icon: {
      readonly "16": "16px";
      readonly "20": "20px";
      readonly "24": "24px";
    };
    readonly moduleIcon: {
      readonly "32": "32px";
      readonly "40": "40px";
      readonly "48": "48px";
    };
    readonly avatar: {
      readonly "24": "24px";
      readonly "32": "32px";
      readonly "40": "40px";
      readonly "48": "48px";
    };
    readonly touch: {
      readonly min: "44px";
      readonly control: "48px";
      readonly main: "56px";
    };
  };
  readonly space: {
    readonly "0": "0px";
    readonly "2": "2px";
    readonly "4": "4px";
    readonly "6": "6px";
    readonly "8": "8px";
    readonly "10": "10px";
    readonly "12": "12px";
    readonly "14": "14px";
    readonly "16": "16px";
    readonly "18": "18px";
    readonly "20": "20px";
    readonly "24": "24px";
    readonly "28": "28px";
    readonly "32": "32px";
    readonly "40": "40px";
    readonly "48": "48px";
    readonly "64": "64px";
  };
  readonly z: {
    readonly base: 0;
    readonly sticky: 100;
    readonly dropdown: 450;
    readonly overlay: 300;
    readonly modal: 400;
    readonly toast: 500;
  };
};

export type TokenName =
  | "border.width.1"
  | "border.width.2"
  | "border.width.3"
  | "breakpoint.sm"
  | "breakpoint.md"
  | "breakpoint.lg"
  | "breakpoint.xl"
  | "breakpoint.2xl"
  | "color.alpha.black.40"
  | "color.alpha.black.48"
  | "color.alpha.black.60"
  | "color.alpha.black.64"
  | "color.alpha.white.56"
  | "color.alpha.blue.16"
  | "color.alpha.neutral.16"
  | "color.alpha.red.16"
  | "color.alpha.green.16"
  | "color.alpha.amber.16"
  | "color.alpha.violet.16"
  | "color.alpha.teal.16"
  | "color.brand.50"
  | "color.brand.100"
  | "color.brand.200"
  | "color.brand.300"
  | "color.brand.400"
  | "color.brand.500"
  | "color.brand.600"
  | "color.brand.700"
  | "color.brand.800"
  | "color.brand.900"
  | "color.brand.950"
  | "color.shell.100"
  | "color.shell.300"
  | "color.shell.600"
  | "color.shell.700"
  | "color.shell.750"
  | "color.shell.800"
  | "color.shell.850"
  | "color.shell.900"
  | "color.shell.925"
  | "color.shell.950"
  | "color.alpha.brand.8"
  | "color.alpha.brand.16"
  | "color.alpha.brand.24"
  | "color.cvd.vermilion"
  | "color.cvd.blue"
  | "color.cvd.orange"
  | "color.cvd.sky"
  | "color.cvd.purple"
  | "color.cvd.gray"
  | "color.cvd.dark.vermilion"
  | "color.cvd.dark.blue"
  | "color.cvd.dark.orange"
  | "color.cvd.dark.sky"
  | "color.cvd.dark.purple"
  | "color.cvd.dark.gray"
  | "color.base.white"
  | "color.base.black"
  | "color.blue.50"
  | "color.blue.100"
  | "color.blue.200"
  | "color.blue.300"
  | "color.blue.400"
  | "color.blue.500"
  | "color.blue.600"
  | "color.blue.700"
  | "color.blue.800"
  | "color.blue.900"
  | "color.blue.950"
  | "color.neutral.50"
  | "color.neutral.100"
  | "color.neutral.200"
  | "color.neutral.300"
  | "color.neutral.400"
  | "color.neutral.500"
  | "color.neutral.600"
  | "color.neutral.700"
  | "color.neutral.800"
  | "color.neutral.900"
  | "color.neutral.950"
  | "color.graphite.50"
  | "color.graphite.100"
  | "color.graphite.200"
  | "color.graphite.300"
  | "color.graphite.400"
  | "color.graphite.500"
  | "color.graphite.600"
  | "color.graphite.700"
  | "color.graphite.800"
  | "color.graphite.900"
  | "color.graphite.950"
  | "color.red.50"
  | "color.red.100"
  | "color.red.200"
  | "color.red.300"
  | "color.red.400"
  | "color.red.500"
  | "color.red.600"
  | "color.red.700"
  | "color.red.800"
  | "color.red.900"
  | "color.red.950"
  | "color.green.50"
  | "color.green.100"
  | "color.green.200"
  | "color.green.300"
  | "color.green.400"
  | "color.green.500"
  | "color.green.600"
  | "color.green.700"
  | "color.green.800"
  | "color.green.900"
  | "color.green.950"
  | "color.amber.50"
  | "color.amber.100"
  | "color.amber.200"
  | "color.amber.300"
  | "color.amber.400"
  | "color.amber.500"
  | "color.amber.600"
  | "color.amber.700"
  | "color.amber.800"
  | "color.amber.900"
  | "color.amber.950"
  | "color.violet.50"
  | "color.violet.100"
  | "color.violet.200"
  | "color.violet.300"
  | "color.violet.400"
  | "color.violet.500"
  | "color.violet.600"
  | "color.violet.700"
  | "color.violet.800"
  | "color.violet.900"
  | "color.violet.950"
  | "color.teal.50"
  | "color.teal.100"
  | "color.teal.200"
  | "color.teal.300"
  | "color.teal.400"
  | "color.teal.500"
  | "color.teal.600"
  | "color.teal.700"
  | "color.teal.800"
  | "color.teal.900"
  | "color.teal.950"
  | "font.family.sans"
  | "font.family.mono"
  | "font.weight.400"
  | "font.weight.500"
  | "font.weight.600"
  | "font.weight.700"
  | "font.numeric"
  | "font.letterSpacing.tight"
  | "font.letterSpacing.normal"
  | "layout.globalBar.height"
  | "layout.sidebar.width"
  | "layout.sidebar.collapsedWidth"
  | "layout.content.maxWidth"
  | "layout.content.maxWidthWide"
  | "layout.gutter.default"
  | "layout.gutter.compact"
  | "layout.desktop.minWidth"
  | "layout.wide.minWidth"
  | "duration.100"
  | "duration.150"
  | "duration.200"
  | "duration.300"
  | "duration.fast"
  | "duration.normal"
  | "duration.slow"
  | "duration.slower"
  | "duration.spin"
  | "duration.pulse"
  | "duration.essential"
  | "easing.standard"
  | "easing.decelerate"
  | "easing.accelerate"
  | "easing.enter"
  | "easing.exit"
  | "radius.xs"
  | "radius.sm"
  | "radius.md"
  | "radius.lg"
  | "radius.xl"
  | "radius.full"
  | "shadow.sm"
  | "shadow.md"
  | "shadow.lg"
  | "size.icon.16"
  | "size.icon.20"
  | "size.icon.24"
  | "size.moduleIcon.32"
  | "size.moduleIcon.40"
  | "size.moduleIcon.48"
  | "size.avatar.24"
  | "size.avatar.32"
  | "size.avatar.40"
  | "size.avatar.48"
  | "size.touch.min"
  | "size.touch.control"
  | "size.touch.main"
  | "space.0"
  | "space.2"
  | "space.4"
  | "space.6"
  | "space.8"
  | "space.10"
  | "space.12"
  | "space.14"
  | "space.16"
  | "space.18"
  | "space.20"
  | "space.24"
  | "space.28"
  | "space.32"
  | "space.40"
  | "space.48"
  | "space.64"
  | "z.base"
  | "z.sticky"
  | "z.dropdown"
  | "z.overlay"
  | "z.modal"
  | "z.toast"
  | "color.bg.canvas"
  | "color.bg.surface"
  | "color.bg.elevated"
  | "color.bg.sunken"
  | "color.bg.nav"
  | "color.bg.overlay"
  | "color.bg.rowSelected"
  | "color.nav.fg"
  | "color.nav.fgMuted"
  | "color.nav.fgActive"
  | "color.nav.hover"
  | "color.nav.selected"
  | "color.nav.border"
  | "color.nav.focus"
  | "color.nav.sub"
  | "color.avatar.1.bg"
  | "color.avatar.1.fg"
  | "color.avatar.2.bg"
  | "color.avatar.2.fg"
  | "color.avatar.3.bg"
  | "color.avatar.3.fg"
  | "color.avatar.4.bg"
  | "color.avatar.4.fg"
  | "color.avatar.5.bg"
  | "color.avatar.5.fg"
  | "color.avatar.6.bg"
  | "color.avatar.6.fg"
  | "color.fg.primary"
  | "color.fg.secondary"
  | "color.fg.tertiary"
  | "color.fg.disabled"
  | "color.fg.inverse"
  | "color.fg.link"
  | "color.fg.strong"
  | "color.fg.watermark"
  | "color.fg.watermarkShadow"
  | "color.border.default"
  | "color.border.strong"
  | "color.border.focus"
  | "color.border.selected"
  | "color.border.divider"
  | "color.border.focusStrong"
  | "color.border.hover"
  | "color.brand.default"
  | "color.brand.hover"
  | "color.brand.active"
  | "color.brand.subtle"
  | "color.brand.onBrand"
  | "color.brand.tint"
  | "color.brand.accent"
  | "color.status.info.default"
  | "color.status.info.subtle"
  | "color.status.info.on"
  | "color.status.success.default"
  | "color.status.success.subtle"
  | "color.status.success.on"
  | "color.status.warning.default"
  | "color.status.warning.subtle"
  | "color.status.warning.on"
  | "color.status.danger.default"
  | "color.status.danger.subtle"
  | "color.status.danger.on"
  | "color.finance.income"
  | "color.finance.expense"
  | "color.finance.neutral"
  | "color.approval.draft.default"
  | "color.approval.draft.subtle"
  | "color.approval.draft.text"
  | "color.approval.pending.default"
  | "color.approval.pending.subtle"
  | "color.approval.pending.text"
  | "color.approval.approved.default"
  | "color.approval.approved.subtle"
  | "color.approval.approved.text"
  | "color.approval.rejected.default"
  | "color.approval.rejected.subtle"
  | "color.approval.rejected.text"
  | "color.approval.withdrawn.default"
  | "color.approval.withdrawn.subtle"
  | "color.approval.withdrawn.text"
  | "color.module.erp.default"
  | "color.module.erp.subtle"
  | "color.module.erp.gradientFrom"
  | "color.module.erp.gradientTo"
  | "color.module.groupware.default"
  | "color.module.groupware.subtle"
  | "color.module.groupware.gradientFrom"
  | "color.module.groupware.gradientTo"
  | "color.module.ecm.default"
  | "color.module.ecm.subtle"
  | "color.module.ecm.gradientFrom"
  | "color.module.ecm.gradientTo"
  | "color.module.crm.default"
  | "color.module.crm.subtle"
  | "color.module.crm.gradientFrom"
  | "color.module.crm.gradientTo"
  | "color.module.scm.default"
  | "color.module.scm.subtle"
  | "color.module.scm.gradientFrom"
  | "color.module.scm.gradientTo"
  | "color.module.commerce.default"
  | "color.module.commerce.subtle"
  | "color.module.commerce.gradientFrom"
  | "color.module.commerce.gradientTo"
  | "color.module.mes.default"
  | "color.module.mes.subtle"
  | "color.module.mes.gradientFrom"
  | "color.module.mes.gradientTo"
  | "color.module.onTile"
  | "color.chart.series.1"
  | "color.chart.series.2"
  | "color.chart.series.3"
  | "color.chart.series.4"
  | "color.chart.series.5"
  | "color.chart.compare"
  | "color.chart.grid"
  | "color.chart.axis"
  | "color.chart.track"
  | "color.chart.heat.1"
  | "color.chart.heat.2"
  | "color.chart.heat.3"
  | "color.chart.heat.4"
  | "color.chart.heat.5"
  | "color.chart.heatInk"
  | "density.row.height"
  | "density.row.heightTall"
  | "density.control.height.xs"
  | "density.control.height.sm"
  | "density.control.height.md"
  | "density.control.height.lg"
  | "density.control.height.xl"
  | "density.card.padding"
  | "density.body.fontSize"
  | "density.body.lineHeight"
  | "density.input.fontSize"
  | "density.gutter"
  | "type.display.fontSize"
  | "type.display.lineHeight"
  | "type.display.fontWeight"
  | "type.display.letterSpacing"
  | "type.h1.fontSize"
  | "type.h1.lineHeight"
  | "type.h1.fontWeight"
  | "type.h1.letterSpacing"
  | "type.h2.fontSize"
  | "type.h2.lineHeight"
  | "type.h2.fontWeight"
  | "type.h2.letterSpacing"
  | "type.h3.fontSize"
  | "type.h3.lineHeight"
  | "type.h3.fontWeight"
  | "type.h3.letterSpacing"
  | "type.h4.fontSize"
  | "type.h4.lineHeight"
  | "type.h4.fontWeight"
  | "type.h4.letterSpacing"
  | "type.body.fontSize"
  | "type.body.lineHeight"
  | "type.body.fontWeight"
  | "type.body.letterSpacing"
  | "type.label.fontSize"
  | "type.label.lineHeight"
  | "type.label.fontWeight"
  | "type.label.letterSpacing"
  | "type.caption.fontSize"
  | "type.caption.lineHeight"
  | "type.caption.fontWeight"
  | "type.caption.letterSpacing"
  | "type.micro.fontSize"
  | "type.micro.lineHeight"
  | "type.micro.fontWeight"
  | "type.micro.letterSpacing"
  | "type.mono.fontSize"
  | "type.mono.lineHeight"
  | "type.mono.fontWeight"
  | "type.mono.letterSpacing"
  | "type.amount.fontSize"
  | "type.amount.lineHeight"
  | "type.amount.fontWeight"
  | "type.amount.letterSpacing"
  | "type.amountLg.fontSize"
  | "type.amountLg.lineHeight"
  | "type.amountLg.fontWeight"
  | "type.amountLg.letterSpacing"
  | "paper.bg"
  | "paper.fg"
  | "paper.muted"
  | "paper.line"
  | "paper.lineStrong"
  | "paper.fill"
  | "paper.shadow"
  | "paper.size.a4.width"
  | "paper.size.a4.height"
  | "paper.size.a5.width"
  | "paper.size.a5.height"
  | "paper.margin.sm"
  | "paper.margin.md"
  | "paper.type.display.fontSize"
  | "paper.type.display.lineHeight"
  | "paper.type.h1.fontSize"
  | "paper.type.h1.lineHeight"
  | "paper.type.h2.fontSize"
  | "paper.type.h2.lineHeight"
  | "paper.type.h3.fontSize"
  | "paper.type.h3.lineHeight"
  | "paper.type.body.fontSize"
  | "paper.type.body.lineHeight"
  | "paper.type.label.fontSize"
  | "paper.type.label.lineHeight"
  | "paper.type.caption.fontSize"
  | "paper.type.caption.lineHeight";

/** 모든 토큰 경로 */
export declare const tokenNames: readonly TokenName[];
