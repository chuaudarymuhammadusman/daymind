import { StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

import { Glass, useSkin } from "./Aurora";
import { materials } from "./palette";

// A single translucent edge keeps the dock separate from scrolling content.
export function Shell() {
  const { dark } = useSkin();
  const m = materials(dark);
  return (
    <View
      pointerEvents="none"
      style={{
        ...StyleSheet.absoluteFill,
        borderRadius: 38,
        boxShadow: m.shadow,
      }}
    >
      <Glass radius={38} dock />
      <LinearGradient
        colors={m.surface}
        locations={[0, 0.18, 0.74, 1]}
        style={{
          ...StyleSheet.absoluteFill,
          borderRadius: 38,
          borderColor: m.outline,
          borderWidth: 1,
        }}
      />
    </View>
  );
}

export function Bubble({ radius = 32 }: { radius?: number } = {}) {
  const { dark } = useSkin();
  const m = materials(dark);
  return (
    <LinearGradient
      colors={m.water}
      start={{ x: 0.25, y: 0 }}
      end={{ x: 0.7, y: 1 }}
      locations={[0, 0.32, 0.8, 1]}
      style={{
        ...StyleSheet.absoluteFill,
        borderRadius: radius,
        borderWidth: 1,
        borderTopColor: m.bright,
        borderBottomColor: m.reflection,
        borderLeftColor: m.reflection,
        borderRightColor: m.reflection,
        boxShadow: dark ? "0 2px 8px #0C0E2838" : "0 2px 7px #5C68B925",
      }}
    />
  );
}

export function Lens() {
  const { dark, studio } = useSkin();
  if (studio.custom || studio.preset) return null;
  return (
    <View
      pointerEvents="none"
      style={{
        ...StyleSheet.absoluteFill,
        borderRadius: 28,
        overflow: "hidden",
        boxShadow: materials(dark).depth,
      }}
    >
      <LinearGradient
        style={{
          ...StyleSheet.absoluteFill,
          borderRadius: 28,
          borderWidth: 1,
          borderColor: materials(dark).bright,
        }}
        colors={materials(dark).action}
        locations={[0, 0.1, 0.89, 1]}
      />
    </View>
  );
}
