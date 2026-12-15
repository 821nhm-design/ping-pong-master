import { BottomTabBar, type BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { useEffect, useState } from "react";
import { StyleSheet, View, type LayoutChangeEvent } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";

const INDICATOR_WIDTH = 28;
const INDICATOR_HEIGHT = 3;

type SlidingTabBarProps = BottomTabBarProps & {
  /** 下線の色 */
  color: string;
  /** タブバー下側の余白。下線をラベルのすぐ下に置くために使う */
  bottomPadding: number;
};

/**
 * 標準のタブバーの上に、選んでいるタブの下でばねのようにすべる下線を重ねる。
 * 端末の「視差効果を減らす」設定がオンのときは、reanimated の既定動作で
 * アニメーションせずに移動する。
 */
export function SlidingTabBar({ color, bottomPadding, ...props }: SlidingTabBarProps) {
  const { state } = props;
  const [barWidth, setBarWidth] = useState(0);
  const slotWidth = state.routes.length > 0 ? barWidth / state.routes.length : 0;
  const offset = (slotWidth - INDICATOR_WIDTH) / 2;
  const translateX = useSharedValue(0);

  useEffect(() => {
    if (slotWidth === 0) return;
    translateX.value = withSpring(state.index * slotWidth + offset, {
      damping: 18,
      stiffness: 220,
      mass: 0.6,
    });
  }, [state.index, slotWidth, offset, translateX]);

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const handleLayout = (e: LayoutChangeEvent) => {
    const width = e.nativeEvent.layout.width;
    if (width !== barWidth) {
      setBarWidth(width);
      // 幅が決まった最初の一回は、アニメーションせずに正しい位置へ置く
      if (barWidth === 0) {
        translateX.value = state.index * (width / state.routes.length) + (width / state.routes.length - INDICATOR_WIDTH) / 2;
      }
    }
  };

  return (
    <View onLayout={handleLayout}>
      <BottomTabBar {...props} />
      {barWidth > 0 && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.indicator,
            { backgroundColor: color, bottom: Math.max(bottomPadding - 6, 2) },
            indicatorStyle,
          ]}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  indicator: {
    position: "absolute",
    left: 0,
    width: INDICATOR_WIDTH,
    height: INDICATOR_HEIGHT,
    borderRadius: INDICATOR_HEIGHT,
  },
});
