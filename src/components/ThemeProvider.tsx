import { addEventListeners, css, type Handle, type RemixNode } from "remix/ui";
import { theme } from "remix/ui/theme";
import { ThemeStore } from "../stores/ThemeStore";

interface Props {
  children: RemixNode;
}

const shellCss = css({
  minHeight: "100vh",
  color: theme.colors.text.primary,
  background: "var(--app-bg)",
  transition: "color 300ms ease, background-color 300ms ease",
});

export default function ThemeProvider(handle: Handle<Props, ThemeStore>) {
  const themeStore = new ThemeStore();
  handle.context.set(themeStore);

  // テーマ変更時に再レンダリング
  addEventListeners(themeStore, handle.signal, {
    change: () => handle.update(),
  });

  return ({ children }: Props) => <div mix={shellCss}>{children}</div>;
}
