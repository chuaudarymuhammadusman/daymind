import React, { forwardRef, useContext, useLayoutEffect, useRef } from "react";
import {
  Animated,
  Platform,
  ScrollView,
  View,
  type ScrollViewProps,
} from "react-native";
import { MotionEnabled } from "./Motion";

type Props = ScrollViewProps & { route?: string | number };
export const ElasticScroll = forwardRef<
  React.ComponentRef<typeof ScrollView>,
  Props
>(function ElasticScroll({ route, style, children, ...props }, ref) {
  const motion = useContext(MotionEnabled);
  const host = useRef<React.ComponentRef<typeof View>>(null);
  const offset = useRef(new Animated.Value(0)).current;
  // Keep native scroll physics. Web browsers need a separate spring at the ends.
  useLayoutEffect(() => {
    offset.setValue(0);
    if (!motion || Platform.OS !== "web") return;
    const el = (
      host.current as unknown as HTMLElement
    )?.querySelector<HTMLElement>("[data-testid=elastic-body] > *");
    if (!el) return;
    const old = el.style.overscrollBehaviorY;
    el.style.overscrollBehaviorY = "contain";
    let y: number | undefined,
      distance = 0,
      timeout: ReturnType<typeof setTimeout> | undefined;
    const release = () => {
      clearTimeout(timeout);
      y = undefined;
      if (!distance) return;
      distance = 0;
      Animated.spring(offset, {
        toValue: 0,
        stiffness: 218,
        damping: 21,
        mass: 0.86,
        useNativeDriver: false,
        isInteraction: false,
      }).start();
    };
    function pull(delta: number) {
      if (!el || !delta) return;
      const edge =
        delta > 0
          ? el.scrollTop <= 0.5
          : el.scrollTop + el.clientHeight >= el.scrollHeight - 0.5;
      if (!edge) {
        if (distance) {
          distance = 0;
          offset.setValue(0);
        }
        return;
      }
      if (delta * distance < 0) distance = 0;
      distance += delta;
      const cap = Math.min(56, el.clientHeight * 0.115);
      if (cap > 0)
        offset.setValue(
          Math.sign(distance) *
            cap *
            (1 - Math.exp((-Math.abs(distance) * 0.42) / cap)),
        );
    }
    function start(event: TouchEvent) {
      release();
      if (
        event.touches.length === 1 &&
        !(event.target as Element).closest("textarea,input")
      )
        y = event.touches[0].clientY;
    }
    function move(event: TouchEvent) {
      if (event.touches.length !== 1) {
        release();
        return;
      }
      if (y === undefined) return;
      const next = event.touches[0].clientY;
      pull(next - y);
      y = next;
    }
    function wheel(event: WheelEvent) {
      if (
        event.ctrlKey ||
        event.shiftKey ||
        Math.abs(event.deltaX) > Math.abs(event.deltaY) ||
        (event.target as Element).closest("textarea")
      )
        return;
      clearTimeout(timeout);
      pull(
        -Math.sign(event.deltaY) *
          Math.min(
            48,
            Math.abs(event.deltaY) * (event.deltaMode === 1 ? 16 : 1),
          ),
      );
      timeout = setTimeout(release, 82);
    }
    const options = { passive: true };
    el.addEventListener("touchstart", start, options);
    el.addEventListener("touchmove", move, options);
    el.addEventListener("touchend", release, options);
    el.addEventListener("touchcancel", release, options);
    el.addEventListener("wheel", wheel, options);
    return () => {
      clearTimeout(timeout);
      offset.stopAnimation();
      el.style.overscrollBehaviorY = old;
      el.removeEventListener("touchstart", start);
      el.removeEventListener("touchmove", move);
      el.removeEventListener("touchend", release);
      el.removeEventListener("touchcancel", release);
      el.removeEventListener("wheel", wheel);
    };
  }, [route, motion, offset]);
  const native = (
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
  if (Platform.OS !== "web") return native;
  return (
    <View ref={host} style={[{ flexShrink: 1, overflow: "hidden" }, style]}>
      <Animated.View
        testID="elastic-body"
        style={{
          flexShrink: 1,
          flexGrow: 1,
          transform: [
            { translateY: offset },
            {
              scaleY: offset.interpolate({
                inputRange: [-56, 0, 56],
                outputRange: [1.02, 1, 1.02],
                extrapolate: "clamp",
              }),
            },
          ],
        }}
      >
        <ScrollView {...props} ref={ref}>
          {children}
        </ScrollView>
      </Animated.View>
    </View>
  );
});
