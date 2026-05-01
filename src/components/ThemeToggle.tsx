import { addEventListeners, css, type Handle, on } from "remix/ui";
import { theme } from "remix/ui/theme";
import { animations } from "../lib/animations";
import type { ThemeStore } from "../stores/ThemeStore";
import ThemeProvider from "./ThemeProvider";

const buttonCss = css({
  all: "unset",
  boxSizing: "border-box",
  position: "relative",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  width: "36px",
  height: "32px",
  overflow: "hidden",
  border: `1px solid ${theme.colors.border.default}`,
  borderRadius: theme.radius.lg,
  backgroundColor: theme.surface.lvl2,
  color: theme.colors.text.muted,
  fontSize: theme.fontSize.md,
  cursor: "pointer",
  transition: "all 150ms ease",
  "&:hover": {
    borderColor: theme.colors.action.primary.border,
    backgroundColor: theme.surface.lvl1,
    color: theme.colors.text.primary,
  },
});

const iconCss = css({
  position: "absolute",
});

export default function ThemeToggle(handle: Handle) {
  const themeStore = handle.context.get(ThemeProvider) as ThemeStore;

  addEventListeners(themeStore, handle.signal, {
    change: () => handle.update(),
  });

  return () => (
    <button
      type="button"
      aria-label={
        themeStore.value === "light" ? "ダークモードに切り替え" : "ライトモードに切り替え"
      }
      mix={[buttonCss, on("click", () => themeStore.toggle())]}
    >
      {themeStore.value === "light" ? (
        <span key="moon" aria-hidden="true" mix={[iconCss, animations.iconSwap()]}>
          🌙
        </span>
      ) : (
        <span key="sun" aria-hidden="true" mix={[iconCss, animations.iconSwap()]}>
          ☀️
        </span>
      )}
    </button>
  );
}
