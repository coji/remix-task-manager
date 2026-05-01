import { createTheme, RMX_01 } from "remix/ui/theme";

// ThemeStore が html.dark を切り替えるので、`.dark` セレクタでスコープした
// RMX_01 のダーク variant を用意する（Button / Menu / Glyph で参照される
// theme.* トークンを暗色に上書きするため）
export const RMX_01_DARK = createTheme(
  {
    ...RMX_01.values,
    surface: {
      lvl0: "#0d0d10",
      lvl1: "#15151a",
      lvl2: "#1c1c22",
      lvl3: "#23232a",
      lvl4: "#2a2a32",
    },
    shadow: {
      xs: "0 1px 1px rgb(0 0 0 / 0.45)",
      sm: "0 1px 2px rgb(0 0 0 / 0.50)",
      md: "0 6px 18px rgb(0 0 0 / 0.55)",
      lg: "0 16px 34px rgb(0 0 0 / 0.60)",
      xl: "0 24px 52px rgb(0 0 0 / 0.65)",
    },
    colors: {
      ...RMX_01.values.colors,
      text: {
        primary: "#f4f4f6",
        secondary: "#cdcdd2",
        muted: "#8b8b94",
        link: "#5a9bff",
      },
      border: {
        subtle: "#26262d",
        default: "#33333c",
        strong: "#52525c",
      },
      focus: {
        ring: "#5a9bff",
      },
      overlay: {
        scrim: "rgb(0 0 0 / 0.55)",
      },
      action: {
        primary: {
          background: "#5a9bff",
          backgroundHover: "#4d8aee",
          backgroundActive: "#4078d8",
          foreground: "rgb(255 255 255 / 0.96)",
          border: "#5a9bff",
        },
        secondary: {
          background: "#1c1c22",
          backgroundHover: "#23232a",
          backgroundActive: "#2a2a32",
          foreground: "#f4f4f6",
          border: "#33333c",
        },
        danger: {
          background: "#FF3000",
          backgroundHover: "#ff4a1f",
          backgroundActive: "#ff6240",
          foreground: "rgb(255 255 255 / 0.96)",
          border: "#FF3000",
        },
      },
    },
  },
  { selector: ".dark", reset: false },
);
