import React, { useState, useEffect, createContext } from "react";
import { View, AccessibilityInfo, Platform } from "react-native";
import Svg, { Circle } from "react-native-svg";

export const MotionEnabled = createContext(false);
export function useReducedMotion() {
  const [reduced, set] = useState(true);
  useEffect(() => {
    if (Platform.OS === "web") {
      const q = window.matchMedia("(prefers-reduced-motion: reduce)");
      const sync = () => set(q.matches);
      sync();
      q.addEventListener("change", sync);
      return () => q.removeEventListener("change", sync);
    }
    AccessibilityInfo.isReduceMotionEnabled()
      .then(set)
      .catch(() => set(true));
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", set);
    return () => sub.remove();
  }, []);
  return reduced;
}
export function FocusDial({
  children,
  value,
  color,
  base,
}: {
  value: number;
  color: string;
  children: React.ReactNode;
  base: string;
}) {
  const size = 184,
    r = 83,
    circumference = 2 * Math.PI * r;
  return (
    <View
      style={{
        width: size,
        height: size,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Svg width={size} height={size} style={{ position: "absolute" }}>
        <Circle
          cx={92}
          cy={92}
          r={r}
          stroke={base}
          fill="none"
          strokeWidth={6}
        />
        <Circle
          cx={92}
          cy={92}
          r={r}
          stroke={color}
          fill="none"
          strokeWidth={6}
          strokeLinecap="round"
          rotation={-90}
          origin="92,92"
          strokeDasharray={[circumference, circumference]}
          strokeDashoffset={circumference * (1 - value)}
        />
      </Svg>
      {children}
    </View>
  );
}
