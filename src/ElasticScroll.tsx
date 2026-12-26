import React, { forwardRef, useContext } from "react";
import { Platform, ScrollView, type ScrollViewProps } from "react-native";
import { MotionEnabled } from "./Motion";

type Props = ScrollViewProps & { route?: string | number };

// Keep the browser/OS in charge of input, momentum and edge gestures. Moving
// the scroll viewport with a separate JavaScript spring competes with native
// scrolling, changes the touch target and can trap a reversing gesture.
export const ElasticScroll = forwardRef<
  React.ComponentRef<typeof ScrollView>,
  Props
>(function ElasticScroll({ route: _route, style, ...props }, ref) {
  const motion = useContext(MotionEnabled);
  return (
    <ScrollView
      {...props}
      ref={ref}
      style={[{ minHeight: 0 }, style]}
      {...(Platform.OS !== "web" && {
        bounces: motion,
        alwaysBounceVertical: motion,
        overScrollMode: motion ? ("auto" as const) : ("never" as const),
      })}
    />
  );
});
