import React, { useContext, useEffect, useRef, useState } from "react";
import {
  Animated,
  Image,
  AppState,
  Easing,
  Platform,
  View,
} from "react-native";
import { MotionEnabled } from "./Motion";
import { useSkin } from "./Aurora";

const source = require("../assets/glass-star.png");
export const Logo = React.memo(function Logo({ size }: { size: number }) {
  return (
    <Image
      accessible={false}
      testID="starfish"
      source={source}
      fadeDuration={0}
      resizeMode="contain"
      style={{ width: size, height: size }}
    />
  );
});
const driver = Platform.OS !== "web";
const ease = Easing.inOut(Easing.sin);
function animate(v: Animated.Value, toValue: number, duration: number) {
  return Animated.timing(v, {
    toValue,
    duration,
    easing: ease,
    isInteraction: false,
    useNativeDriver: driver,
  });
}
export const Star = React.memo(function Star({
  size = 39,
  turn = 0,
  still = false,
}: {
  size?: number;
  turn?: number;
  still?: boolean;
}) {
  const unit = size / 39;
  const { p } = useSkin();
  const [awake, setAwake] = useState(true);
  const motion = useContext(MotionEnabled) && !still && awake;
  const pulse = useRef(new Animated.Value(0)).current;
  const spin = useRef(new Animated.Value(0)).current;
  const blink = useRef(new Animated.Value(0)).current;
  const last = useRef(turn);
  useEffect(() => {
    const visible = () =>
      setAwake(
        Platform.OS === "web"
          ? !document.hidden
          : AppState.currentState === "active",
      );
    visible();
    const sub = AppState.addEventListener("change", visible);
    if (!driver) document.addEventListener("visibilitychange", visible);
    return () => {
      sub.remove();
      if (!driver) document.removeEventListener("visibilitychange", visible);
    };
  }, []);
  useEffect(() => {
    if (!motion) {
      pulse.setValue(0);
      blink.setValue(0);
      return;
    }
    const breath = Animated.loop(
      Animated.sequence([animate(pulse, 1, 1900), animate(pulse, 0, 2100)]),
    );
    const eyes = Animated.loop(
      Animated.sequence([
        Animated.delay(3300),
        animate(blink, 1, 58),
        Animated.delay(78),
        animate(blink, 0, 76),
        Animated.delay(2000),
      ]),
    );
    breath.start();
    eyes.start();
    return () => {
      breath.stop();
      eyes.stop();
    };
  }, [motion, pulse, blink]);
  useEffect(() => {
    spin.setValue(0);
    if (!motion || last.current === turn) {
      last.current = turn;
      return;
    }
    last.current = turn;
    const action = animate(spin, 1, 680);
    action.start();
    return () => action.stop();
  }, [turn, motion, spin]);
  return (
    <Animated.View
      testID={size === 39 ? "companion" : "starfish-hero"}
      pointerEvents="none"
      style={{
        width: size,
        height: size,
        transform: [
          {
            translateY: pulse.interpolate({
              inputRange: [0, 1],
              outputRange: [0, -1.7 * unit],
            }),
          },
          {
            scale: pulse.interpolate({
              inputRange: [0, 1],
              outputRange: [1, 1.052],
            }),
          },
          {
            rotate: spin.interpolate({
              inputRange: [0, 1],
              outputRange: ["0deg", "360deg"],
            }),
          },
          {
            rotateZ: pulse.interpolate({
              inputRange: [0, 1],
              outputRange: ["-3deg", "4deg"],
            }),
          },
        ],
      }}
    >
      <View
        style={{
          position: "absolute",
          top: 10 * unit,
          left: 7 * unit,
          width: 25 * unit,
          height: 24 * unit,
          borderRadius: 15 * unit,
          boxShadow: "0 2px 6px " + p.accent + "75",
        }}
      />
      <Logo size={size} />
      {[13.95, 21.85].map((x) => (
        <Animated.View
          key={x}
          style={{
            position: "absolute",
            top: 17.65 * unit,
            left: x * unit,
            height: 4.6 * unit,
            width: 3.3 * unit,
            borderRadius: 2 * unit,
            backgroundColor: "#E1E6F8",
            opacity: blink,
            justifyContent: "center",
          }}
        >
          <View
            style={{
              backgroundColor: "#283863",
              height: unit,
              borderRadius: unit,
            }}
          />
        </Animated.View>
      ))}
    </Animated.View>
  );
});
