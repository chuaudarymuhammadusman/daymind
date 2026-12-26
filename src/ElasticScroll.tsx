import React, { forwardRef, useContext, useLayoutEffect, useRef } from "react";
import { Platform, ScrollView, View, type ScrollViewProps } from "react-native";
import { MotionEnabled } from "./Motion";

type Props = ScrollViewProps & { route?: string | number };

function supportsTouchFeedback() {
  // iOS browsers already have a native rubber-band. Never stack a second
  // effect over it (or over native React Native ScrollView bouncing).
  return (
    Platform.OS === "web" &&
    typeof window !== "undefined" &&
    (navigator.maxTouchPoints > 0 || "ontouchstart" in window) &&
    CSS.supports("overflow", "clip") &&
    !CSS.supports("-webkit-touch-callout", "none")
  );
}

// A small, visual-only pull beyond either edge on touch web browsers that
// lack native rubber-band feedback. The real ScrollView never moves and
// retains sole ownership of touch, wheel, momentum and scrolling.
function edgeFeedback(
  viewport: HTMLElement,
  clip: HTMLElement,
  artwork: HTMLElement,
) {
  const duration = 145;
  const originalClip = clip.style.overflowY;
  const originalOverscroll = viewport.style.overscrollBehaviorY;
  // Don't layer a browser's navigation/pull-to-refresh or glow over the
  // custom feedback. This CSS only affects the boundary, not normal scroll.
  viewport.style.overscrollBehaviorY = "none";

  let pull = 0;
  let timer: number | undefined;
  let gesture:
    | {
        id: number;
        startX: number;
        startY: number;
        x: number;
        y: number;
        vertical?: boolean;
      }
    | undefined;

  function reset() {
    window.clearTimeout(timer);
    timer = undefined;
    pull = 0;
    artwork.style.transition = "";
    artwork.style.transform = "";
    clip.style.overflowY = originalClip;
  }
  function release() {
    if (!pull) return;
    pull = 0;
    artwork.style.transition =
      "transform " + duration + "ms cubic-bezier(.18,.72,.3,1)";
    artwork.style.transform = "translate3d(0,0,0)";
    // Return the wrapper to its unclipped resting layout (including shadows).
    timer = window.setTimeout(reset, duration + 25);
  }
  function cancel() {
    gesture = undefined;
    reset();
  }
  function startsInOtherScroller(target: EventTarget | null) {
    if (!(target instanceof Element)) return false;
    if (target.closest("input,textarea,select,[contenteditable=true]"))
      return true;
    for (
      let el: Element | null = target;
      el && el !== viewport;
      el = el.parentElement
    )
      if (
        el instanceof HTMLElement &&
        el !== artwork &&
        el !== clip &&
        /auto|scroll/.test(getComputedStyle(el).overflowY) &&
        el.scrollHeight > el.clientHeight + 1
      )
        return true;
    return false;
  }
  function start(event: TouchEvent) {
    reset();
    gesture = undefined;
    if (event.touches.length !== 1 || startsInOtherScroller(event.target))
      return;
    const touch = event.touches[0];
    gesture = {
      id: touch.identifier,
      startX: touch.clientX,
      startY: touch.clientY,
      x: touch.clientX,
      y: touch.clientY,
    };
  }
  function move(event: TouchEvent) {
    if (!gesture) return;
    const touch = event.touches[0];
    if (event.touches.length !== 1 || touch.identifier !== gesture.id) {
      cancel();
      return;
    }
    const dx = touch.clientX - gesture.x;
    const dy = touch.clientY - gesture.y;
    gesture.x = touch.clientX;
    gesture.y = touch.clientY;
    if (gesture.vertical === undefined) {
      const x = Math.abs(touch.clientX - gesture.startX);
      const y = Math.abs(touch.clientY - gesture.startY);
      if (Math.max(x, y) < 7) return;
      gesture.vertical = y > x;
    }
    if (
      !gesture.vertical ||
      (Math.abs(dx) > 7 && Math.abs(dx) > Math.abs(dy))
    ) {
      gesture.vertical = false;
      reset();
      return;
    }
    if (!dy) return;
    if (pull * dy < 0) {
      // The thumb is moving back toward content; stop the visual effect
      // immediately and let native scrolling carry on without resistance.
      reset();
      return;
    }
    const atEdge =
      dy > 0
        ? viewport.scrollTop <= 1
        : viewport.scrollTop + viewport.clientHeight >=
          viewport.scrollHeight - 1;
    if (!atEdge) {
      reset();
      return;
    }
    // Clip the moving inner artwork inside a stationary, in-flow wrapper.
    // This avoids changing scrollHeight, viewport position or dock geometry.
    window.clearTimeout(timer);
    timer = undefined;
    clip.style.overflowY = "clip";
    pull += dy;
    const limit = Math.min(42, viewport.clientHeight * 0.085);
    if (limit <= 0) return reset();
    const offset =
      Math.sign(pull) * limit * (1 - Math.exp(-Math.abs(pull) / (2 * limit)));
    artwork.style.transition = "none";
    artwork.style.transform = "translate3d(0," + offset + "px,0)";
  }
  function end(event: TouchEvent) {
    if (event.touches.length) return cancel();
    gesture = undefined;
    release();
  }

  const passive = { passive: true };
  viewport.addEventListener("touchstart", start, passive);
  viewport.addEventListener("touchmove", move, passive);
  viewport.addEventListener("touchend", end, passive);
  viewport.addEventListener("touchcancel", cancel, passive);
  viewport.addEventListener("scroll", reset, passive);
  return () => {
    cancel();
    viewport.style.overscrollBehaviorY = originalOverscroll;
    viewport.removeEventListener("touchstart", start);
    viewport.removeEventListener("touchmove", move);
    viewport.removeEventListener("touchend", end);
    viewport.removeEventListener("touchcancel", cancel);
    viewport.removeEventListener("scroll", reset);
  };
}

export const ElasticScroll = forwardRef<
  React.ComponentRef<typeof ScrollView>,
  Props
>(function ElasticScroll(
  { route, style, contentContainerStyle, children, ...props },
  ref,
) {
  const motion = useContext(MotionEnabled);
  const artwork = useRef<React.ComponentRef<typeof View>>(null);
  const fallback =
    supportsTouchFeedback() &&
    !props.horizontal &&
    !props.pagingEnabled &&
    !props.stickyHeaderIndices?.length;
  useLayoutEffect(() => {
    if (!fallback || !motion) return;
    // React Native Web renders the inner View inside its own content
    // container, then its actual overflow:auto ScrollView node.
    const body = artwork.current as unknown as HTMLElement;
    const clip = body?.parentElement;
    const viewport = clip?.parentElement;
    if (body && clip && viewport) return edgeFeedback(viewport, clip, body);
  }, [fallback, motion, route]);
  return (
    <ScrollView
      {...props}
      ref={ref}
      style={[{ minHeight: 0 }, style]}
      contentContainerStyle={fallback ? undefined : contentContainerStyle}
      {...(Platform.OS !== "web" && {
        bounces: motion,
        alwaysBounceVertical: motion,
        overScrollMode: motion ? ("auto" as const) : ("never" as const),
      })}
    >
      {fallback ? (
        <View ref={artwork} testID="edge-content" style={contentContainerStyle}>
          {children}
        </View>
      ) : (
        children
      )}
    </ScrollView>
  );
});
