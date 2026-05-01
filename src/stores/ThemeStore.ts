export type ThemeValue = "light" | "dark";

function readSavedTheme(): ThemeValue | null {
  try {
    const saved = localStorage.getItem("theme");
    return saved === "light" || saved === "dark" ? saved : null;
  } catch {
    // private window や localStorage 無効環境では落ちるので無視
    return null;
  }
}

function writeSavedTheme(value: ThemeValue): void {
  try {
    localStorage.setItem("theme", value);
  } catch {
    // 書き込めなくてもセッション内の切替は機能させる
  }
}

export class ThemeStore extends EventTarget {
  value: ThemeValue = "light";

  constructor() {
    super();
    const saved = readSavedTheme();
    if (saved) this.value = saved;
    this.applyToDocument();
  }

  toggle() {
    this.value = this.value === "light" ? "dark" : "light";
    writeSavedTheme(this.value);
    this.applyToDocument();
    this.dispatchEvent(new Event("change"));
  }

  applyToDocument() {
    if (this.value === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }
}
