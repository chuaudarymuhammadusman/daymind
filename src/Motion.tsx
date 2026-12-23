import React, {
  useState,
  useRef,
  useEffect,
  useContext,
  createContext,
} from "react";
import {
  View,
  AccessibilityInfo,
  Animated,
  Platform,
  Easing,
} from "react-native";
import Svg, { Circle, SvgXml } from "react-native-svg";
import { buddy } from "./art";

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
const native = Platform.OS !== "web";
export const Face = React.memo(function Face({ size }: { size: number }) {
  const animate = useContext(MotionEnabled);
  const lift = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!animate) {
      lift.setValue(0);
      return;
    }
    const beat = (toValue: number) =>
      Animated.timing(lift, {
        toValue,
        duration: 2250,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: native,
        isInteraction: false,
      });
    const float = Animated.loop(Animated.sequence([beat(1), beat(0)]));
    float.start();
    return () => float.stop();
  }, [animate, lift]);
  return (
    <Animated.View
      testID="companion"
      style={{
        transform: [
          {
            translateY: lift.interpolate({
              inputRange: [0, 1],
              outputRange: [2, -size * 0.045],
            }),
          },
          {
            rotate: lift.interpolate({
              inputRange: [0, 1],
              outputRange: ["1deg", "-3deg"],
            }),
          },
        ],
      }}
    >
      <SvgXml xml={buddy} height={size * 0.875} width={size} />
    </Animated.View>
  );
});
export function Progress({ value }: { value: number }) {
  const animate = useContext(MotionEnabled);
  const level = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!animate) {
      level.setValue(value);
      return;
    }
    const anim = Animated.timing(level, {
      toValue: value,
      duration: 430,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });
    anim.start();
    return () => anim.stop();
  }, [value, animate, level]);
  return (
    <Animated.View
      style={{
        borderRadius: 4,
        height: 5,
        width: level.interpolate({
          inputRange: [0, 1],
          outputRange: ["0%", "100%"],
        }),
        backgroundColor: "#92F5D7",
      }}
    />
  );
}
export function FocusDial({
  value,
  color,
  base,
}: {
  value: number;
  color: string;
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
      <Face size={126} />
    </View>
  );
}
