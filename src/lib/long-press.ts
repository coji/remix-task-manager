import { createMixin, on } from "remix/ui";

interface LongPressOptions {
  delay?: number;
  moveThreshold?: number;
}

export const longPress = createMixin<
  HTMLElement,
  [handler: (event: PointerEvent) => void, options?: LongPressOptions]
>((handle) => {
  let timer: number | null = null;
  let startX = 0;
  let startY = 0;
  let triggered = false;

  const cancel = () => {
    if (timer != null) {
      clearTimeout(timer);
      timer = null;
    }
  };

  handle.signal.addEventListener("abort", cancel);

  return (handler, options) => [
    on("pointerdown", (e) => {
      // タッチ/ペンの primary、または mouse 左クリックだけを対象にする。
      // 右クリック・補助ボタン・ペンの消しゴム等は無視する。
      if (!e.isPrimary) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      startX = e.clientX;
      startY = e.clientY;
      triggered = false;
      cancel();
      timer = window.setTimeout(() => {
        timer = null;
        triggered = true;
        handler(e);
      }, options?.delay ?? 500);
    }),
    on("pointermove", (e) => {
      if (timer == null) return;
      const threshold = options?.moveThreshold ?? 10;
      if (Math.abs(e.clientX - startX) > threshold || Math.abs(e.clientY - startY) > threshold) {
        cancel();
      }
    }),
    on("pointerup", cancel),
    on("pointercancel", cancel),
    on("click", (e) => {
      if (triggered) {
        e.preventDefault();
        e.stopPropagation();
        triggered = false;
      }
    }),
  ];
});
