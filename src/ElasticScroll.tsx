import React, { forwardRef, useContext, useLayoutEffect, useRef } from "react";
import { Platform, ScrollView, View, type ScrollViewProps } from "react-native";
import { MotionEnabled } from "./Motion";

// The browser owns scrolling and momentum. Only translate the viewport
// while pulling beyond its bounds, without resizing the content or text.
function elasticEdges(body: HTMLElement, el: HTMLElement, motion: boolean) {
  const old = el.style.overscrollBehaviorY;
  // WebKit on iPhone and iPad already follows the finger at both edges.
  const systemBounce = motion && CSS.supports("-webkit-touch-callout", "none");
  el.style.overscrollBehaviorY = systemBounce ? "contain" : "none";
  const restore = () => {
    el.style.overscrollBehaviorY = old;
  };
  if (!motion || systemBounce) return restore;

  let offset = 0;
  let frame: number | undefined;
  let touch: { x: number; y: number; vertical: boolean } | undefined;
  const edge = (dy: number) =>
    dy > 0
      ? el.scrollTop <= 0.5
      : el.scrollTop + el.clientHeight >= el.scrollHeight - 0.5;
  function paint(y: number) {
    offset = y;
    body.style.transform = y ? "translate3d(0," + y + "px,0)" : "";
  }
  function stop() {
    if (frame !== undefined) cancelAnimationFrame(frame);
    frame = undefined;
  }

  // Exact critically damped spring. Time-based so a missed frame or a
  // 120 Hz display doesn't change how long the return takes.
  function spring(kick = 0) {
    if (!kick && (!offset || frame !== undefined)) return;
    stop();
    const from = offset;
    const start = performance.now();
    const rate = 25;
    function tick() {
      const t = (performance.now() - start) / 1000;
      const y = (from + (rate * from + kick) * t) * Math.exp(-rate * t);
      if (t > 0.04 && Math.abs(y) < 0.1) {
        frame = undefined;
        paint(0);
      } else {
        paint(y);
        frame = requestAnimationFrame(tick);
      }
    }
    frame = requestAnimationFrame(tick);
  }
  function end() {
    touch = undefined;
    spring();
  }
  function start(event: TouchEvent) {
    if (
      event.touches.length !== 1 ||
      (event.target as Element).closest("textarea,input")
    ) {
      end();
      return;
    }
    const point = event.touches[0];
    touch = { x: point.clientX, y: point.clientY, vertical: false };
  }
  function move(event: TouchEvent) {
    if (!touch) return;
    if (event.touches.length !== 1) return end();
    const point = event.touches[0];
    const delta = point.clientY - touch.y;
    if (!touch.vertical) {
      const dx = point.clientX - touch.x;
      if (Math.max(Math.abs(delta), Math.abs(dx)) < 3) return;
      if (Math.abs(dx) > Math.abs(delta)) return end();
      touch.vertical = true;
    }
    touch.y = point.clientY;
    if (!delta) return;
    const reversing = offset * delta < 0;
    if (!reversing && !edge(delta)) return;
    stop();
    if (reversing) {
      // Chrome may already be scrolling back into the page. Unwind the
      // remaining pull with the finger instead of starting a second motion.
      const gain = edge(offset) ? 0.55 : 0.32;
      paint(
        Math.sign(offset) *
          Math.max(0, Math.abs(offset) - gain * Math.abs(delta)),
      );
      return;
    }
    // Exponential resistance gives the same stretch for one large touch
    // event as for many small ones covering the same distance.
    const limit = Math.min(92, el.clientHeight * 0.19);
    if (!limit) return paint(0);
    const remaining =
      (limit - Math.abs(offset)) * Math.exp((-0.44 * Math.abs(delta)) / limit);
    paint(Math.sign(delta) * (limit - remaining));
  }
  function wheel(event: WheelEvent) {
    if (
      touch ||
      event.ctrlKey ||
      event.shiftKey ||
      !event.deltaY ||
      Math.abs(event.deltaX) > Math.abs(event.deltaY) ||
      (event.target as Element).closest("textarea")
    )
      return;
    const dy = -event.deltaY * (event.deltaMode === 1 ? 16 : 1);
    if (!edge(dy) || offset * dy < 0) return;
    // A short impulse returns immediately without a wheel-idle timer.
    const kick = Math.sign(dy) * Math.min(690, Math.abs(dy) * 10);
    spring(kick * Math.max(0, 1 - Math.abs(offset) / 26));
  }
  const options = { passive: true };
  el.addEventListener("touchstart", start, options);
  el.addEventListener("touchmove", move, options);
  el.addEventListener("touchend", end, options);
  el.addEventListener("touchcancel", end, options);
  el.addEventListener("wheel", wheel, options);
  return () => {
    stop();
    paint(0);
    restore();
    el.removeEventListener("touchstart", start);
    el.removeEventListener("touchmove", move);
    el.removeEventListener("touchend", end);
    el.removeEventListener("touchcancel", end);
    el.removeEventListener("wheel", wheel);
  };
}

type Props = ScrollViewProps & { route?: string | number };
export const ElasticScroll = forwardRef<
  React.ComponentRef<typeof ScrollView>,
  Props
>(function ElasticScroll({ route, style, children, ...props }, ref) {
  const motion = useContext(MotionEnabled);
  const viewport = useRef<React.ComponentRef<typeof View>>(null);
  useLayoutEffect(() => {
    if (Platform.OS !== "web") return;
    const body = viewport.current as unknown as HTMLElement;
    const el = body?.firstElementChild;
    if (el instanceof HTMLElement) return elasticEdges(body, el, motion);
  }, [route, motion]);
  if (Platform.OS !== "web")
    return (
      <ScrollView
        {...props}
        ref={ref}
        style={style}
        bounces={motion}
        alwaysBounceVertical={motion}
        overScrollMode={motion ? "always" : "never"}
      >
        {children}
      </ScrollView>
    );
  return (
    <View style={[{ flexShrink: 1, overflow: "hidden" }, style]}>
      <View
        ref={viewport}
        testID="elastic-body"
        style={{ flexShrink: 1, flexGrow: 1 }}
      >
        <ScrollView {...props} ref={ref}>
          {children}
        </ScrollView>
      </View>
    </View>
  );
});
