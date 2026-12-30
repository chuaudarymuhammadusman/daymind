import React, {
  useRef,
  useContext,
  useEffect,
  useState,
  useLayoutEffect,
} from "react";
import {
  AccessibilityInfo,
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
  type TextStyle,
} from "react-native";
import {
  GlassView,
  isGlassEffectAPIAvailable,
  isLiquidGlassAvailable,
} from "expo-glass-effect";
import { LinearGradient } from "expo-linear-gradient";
import { MotionEnabled } from "./Motion";
import { colors, lifts, type Studio } from "./palette";
export const row: ViewStyle = { flexDirection: "row", alignItems: "center" };
export const fill = { flex: 1 };
export const skin = React.createContext({
  dark: true,
  p: colors(true),
  zh: false,
  fonts: true,
  studio: {} as Studio,
});
export const useSkin = () => useContext(skin);
const native = Platform.OS !== "web";
export function typography(
  fonts: boolean,
  studio: Studio = {},
  size: number,
  weight: number,
): TextStyle {
  const level = Math.min(2, weight + (studio.bold ? 1 : 0));
  const family =
    studio.font === "Serif"
      ? Platform.OS === "ios"
        ? "Georgia"
        : "serif"
      : undefined;
  const manrope =
    !studio.italic && fonts && (!studio.font || studio.font === "Manrope");
  const fontSize = Math.round(size * (studio.scale ?? 1));
  return {
    fontSize,
    fontStyle: studio.italic ? "italic" : "normal",
    lineHeight: Math.ceil(fontSize * 1.36),
    fontFamily: manrope
      ? ["Manrope_500Medium", "Manrope_700Bold", "Manrope_800ExtraBold"][level]
      : family,
    fontWeight: manrope
      ? undefined
      : level === 2
        ? "800"
        : level === 1
          ? "700"
          : "500",
  };
}
export function Label({
  children,
  size = 14,
  color,
  weight = 1,
  style,
  lines,
}: {
  children: React.ReactNode;
  size?: number;
  color?: string;
  weight?: number;
  style?: TextStyle;
  lines?: number;
}) {
  const { p, fonts, studio } = useSkin();
  return (
    <Text
      numberOfLines={lines}
      style={{
        ...typography(fonts, studio, size, weight),
        letterSpacing: size >= 22 ? -0.7 : -0.12,
        color: color || p.text,
        ...style,
      }}
    >
      {children}
    </Text>
  );
}
export const spring = (
  val: Animated.Value,
  toValue: number,
  trailing = false,
) =>
  Animated.spring(val, {
    toValue,
    stiffness: trailing ? 192 : 415,
    damping: trailing ? 23 : 32,
    mass: 0.82,
    useNativeDriver: native,
    isInteraction: false,
  });
const Button = Animated.createAnimatedComponent(Pressable);
export function Tap({
  label,
  action,
  style,
  children,
  selected,
  testID,
}: {
  label: string;
  action: () => void;
  style?: ViewStyle;
  children: React.ReactNode;
  selected?: boolean;
  testID?: string;
}) {
  const enabled = useContext(MotionEnabled);
  const scale = useRef(new Animated.Value(1)).current;
  const [down, press] = useState(false);
  const [focused, focus] = useState(false);
  const { p } = useSkin();
  function move(on: boolean) {
    press(on);
    if (enabled) spring(scale, on ? 0.967 : 1).start();
  }
  return (
    <Button
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      aria-pressed={Platform.OS === "web" ? selected : undefined}
      onPress={action}
      onPressIn={() => move(true)}
      onPressOut={() => move(false)}
      onFocus={(event) =>
        focus(
          Platform.OS === "web" &&
            (event.currentTarget as unknown as HTMLElement).matches(
              ":focus-visible",
            ),
        )
      }
      onBlur={() => {
        focus(false);
        move(false);
      }}
      style={{
        minWidth: 44,
        minHeight: 44,
        alignItems: "center",
        justifyContent: "center",
        ...style,
        opacity: down ? 0.87 : (style?.opacity ?? 1),
        transform: [{ scale: enabled ? scale : 1 }],
        ...(down && style?.boxShadow ? { boxShadow: lifts(p).tile } : {}),
        ...(focused && Platform.OS === "web"
          ? {
              outlineColor: p.focus,
              outlineStyle: "solid",
              outlineWidth: 2,
              outlineOffset: -2,
            }
          : {}),
      }}
    >
      {children}
    </Button>
  );
}
export function useSlide(to: number, trailing = false) {
  const on = useContext(MotionEnabled);
  const pos = useRef(new Animated.Value(to)).current;
  useLayoutEffect(() => {
    if (!on) {
      pos.setValue(to);
      return;
    }
    const anim = spring(pos, to, trailing);
    anim.start();
    return () => anim.stop();
  }, [pos, to, on, trailing]);
  return pos;
}
// Two spring positions let the trailing edge catch up without moving the label.
export function useLiquidSelection(
  index: number,
  width: number,
  vertical = false,
) {
  const lead = useSlide(index);
  const tail = useSlide(index, true);
  return React.useMemo(() => {
    const difference = Animated.subtract(lead, tail);
    const gap = difference.interpolate({
      inputRange: [-0.27, 0, 0.27],
      outputRange: [1, 0, 1],
      extrapolate: "clamp",
    });
    const center = Animated.multiply(Animated.add(lead, tail), width / 2);
    if (vertical)
      return [
        { translateY: center },
        {
          scaleY: gap.interpolate({
            inputRange: [0, 1],
            outputRange: [1, 1.27],
          }),
        },
        {
          scaleX: gap.interpolate({
            inputRange: [0, 1],
            outputRange: [1, 0.97],
          }),
        },
      ];
    return [
      { translateX: center },
      {
        scaleX: gap.interpolate({ inputRange: [0, 1], outputRange: [1, 1.32] }),
      },
      {
        scaleY: gap.interpolate({ inputRange: [0, 1], outputRange: [1, 0.93] }),
      },
    ];
  }, [lead, tail, width, vertical]);
}
export function Arrival({
  children,
  route,
  vertical = false,
  style,
}: {
  children: React.ReactNode;
  route: number | string;
  vertical?: boolean;
  style?: ViewStyle;
}) {
  const on = useContext(MotionEnabled),
    v = useRef(new Animated.Value(1)).current,
    previous = useRef(route);
  useLayoutEffect(() => {
    const old = previous.current;
    previous.current = route;
    if (!on) {
      v.setValue(1);
      return;
    }
    if (!vertical && old === route) return;
    v.setValue(!vertical && route < old ? 2 : 0);
    const anim = spring(v, 1);
    anim.start();
    return () => {
      anim.stop();
      v.setValue(1);
    };
  }, [route, v, on, vertical]);
  const dist = v.interpolate({
    inputRange: [0, 1, 2],
    outputRange: [vertical ? 36 : 10, 0, -10],
  });
  return (
    <Animated.View
      style={[
        style,
        {
          opacity: vertical
            ? 1
            : v.interpolate({
                inputRange: [0, 1, 2],
                outputRange: [0.69, 1, 0.69],
                extrapolate: "clamp",
              }),
          transform: [vertical ? { translateY: dist } : { translateX: dist }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}
export function Surface({
  style,
  children,
}: {
  style?: ViewStyle;
  children: React.ReactNode;
}) {
  const { p, studio } = useSkin();
  const radius = studio.radius ?? 22;
  return (
    <View
      style={{
        borderRadius: radius,
        borderWidth: 1,
        borderColor: p.line,
        borderTopColor: p.sheen,
        backgroundColor: p.card,
        boxShadow: lifts(p).card,
        ...style,
      }}
    >
      <LinearGradient
        pointerEvents="none"
        colors={[p.card, p.raised]}
        style={[StyleSheet.absoluteFill, { borderRadius: radius - 1 }]}
      />
      {children}
    </View>
  );
}
function useTransparent() {
  const motion = useContext(MotionEnabled);
  const [supported, set] = useState(false);
  useEffect(() => {
    if (Platform.OS === "web") {
      const pref = window.matchMedia("(prefers-reduced-transparency: reduce)");
      const update = () =>
        set(
          !pref.matches &&
            (CSS.supports("backdrop-filter", "blur(12px)") ||
              CSS.supports("-webkit-backdrop-filter", "blur(12px)")),
        );
      update();
      pref.addEventListener("change", update);
      return () => pref.removeEventListener("change", update);
    }
    if (
      Platform.OS === "ios" &&
      isGlassEffectAPIAvailable() &&
      isLiquidGlassAvailable()
    ) {
      const update = (reduce: boolean) => set(!reduce);
      AccessibilityInfo.isReduceTransparencyEnabled()
        .then(update)
        .catch(() => set(false));
      const sub = AccessibilityInfo.addEventListener(
        "reduceTransparencyChanged",
        update,
      );
      return () => sub.remove();
    }
  }, []);
  return supported && motion;
}
export function Glass({
  radius = 34,
  dock = false,
}: {
  radius?: number;
  dock?: boolean;
}) {
  const { dark, p, studio } = useSkin();
  const allow = useTransparent() && !studio.opaque;
  const shape = { ...StyleSheet.absoluteFill, borderRadius: radius };
  const blur =
    allow && Platform.OS === "web"
      ? {
          backdropFilter: "blur(24px) saturate(140%)",
          WebkitBackdropFilter: "blur(24px) saturate(140%)",
        }
      : {};
  return (
    <View
      testID={allow ? "glass" : "solid"}
      pointerEvents="none"
      style={{ ...shape, overflow: "hidden", ...blur }}
    >
      {allow && Platform.OS === "ios" && (
        <GlassView
          glassEffectStyle="regular"
          colorScheme={dark ? "dark" : "light"}
          style={shape}
        />
      )}
      <View
        style={{
          ...shape,
          backgroundColor: !allow
            ? p.card
            : dock && !studio.custom && !studio.preset
              ? dark
                ? "#172135B8"
                : "#FFFFFFAB"
              : p.glass,
          borderColor: p.edge,
          borderWidth: dock ? 0 : 1.2,
        }}
      />
    </View>
  );
}
