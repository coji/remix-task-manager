import type { Handle } from "remix/ui";
import {
  animateEntrance,
  animateExit,
  animateLayout,
  easings,
  spring,
  tween,
} from "remix/ui/animation";

// よく使うアニメーションを mixin として提供
export const animations = {
  fadeIn: () => [animateEntrance({ opacity: 0, duration: 150, easing: "ease-out" })],
  fadeInOut: () => [
    animateEntrance({ opacity: 0, duration: 150, easing: "ease-out" }),
    animateExit({ opacity: 0, duration: 100, easing: "ease-in" }),
  ],
  slideIn: () => [
    animateEntrance({
      opacity: 0,
      transform: "translateX(-20px)",
      duration: 150,
      easing: "ease-out",
    }),
  ],
  iconSwap: () => [
    animateEntrance({
      transform: "translateY(-12px) scale(0.7)",
      filter: "blur(3px)",
      opacity: 0,
      duration: 250,
      easing: "ease-out",
    }),
    animateExit({
      transform: "translateY(12px) scale(0.7)",
      filter: "blur(3px)",
      opacity: 0,
      duration: 200,
      easing: "ease-in",
    }),
  ],
} as const;

// layout animation 用の mixin
export const layoutSpring = () => animateLayout({ ...spring("snappy") });

// runTween/runDeleteAnimation は handle.signal だけ参照するので props 型は不問
type AnyHandle = Pick<Handle<Record<string, never>>, "signal">;

// tween を簡単に実行するヘルパー
export function runTween(
  handle: AnyHandle,
  options: { from: number; to: number; duration: number },
  onProgress: (value: number) => void,
  onComplete?: () => void,
) {
  if (handle.signal.aborted) return;

  const animation = tween({
    ...options,
    curve: easings.easeOut,
  });

  animation.next(); // Initialize

  const tick = (timestamp: number) => {
    if (handle.signal.aborted) return;

    const result = animation.next(timestamp);
    onProgress(result.value);

    if (!result.done) {
      requestAnimationFrame(tick);
    } else {
      onComplete?.();
    }
  };

  requestAnimationFrame(tick);
}

// 削除アニメーション用（easeIn）
export function runDeleteAnimation(
  handle: AnyHandle,
  element: HTMLElement,
  onComplete: () => void,
) {
  if (handle.signal.aborted) {
    onComplete();
    return;
  }

  const animation = tween({
    from: 0,
    to: 1,
    duration: 150,
    curve: easings.easeIn,
  });

  animation.next();

  const tick = (timestamp: number) => {
    if (handle.signal.aborted) return;

    const result = animation.next(timestamp);
    const progress = result.value;

    element.style.opacity = String(1 - progress);
    element.style.transform = `translateX(${progress * 30}px)`;

    if (!result.done) {
      requestAnimationFrame(tick);
    } else {
      onComplete();
    }
  };

  requestAnimationFrame(tick);
}
