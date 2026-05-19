import React, { useRef } from "react";
import { PanResponder, Platform, StyleSheet, Text, View } from "react-native";
import Svg, { Circle, G, Path, Text as SvgText } from "react-native-svg";
import { useColors } from "@/hooks/useColors";

const SIZE = 260;
const CX = SIZE / 2;
const CY = SIZE / 2;
const RADIUS = 108;
const STROKE = 14;
const START_DEG = 135;
const SWEEP_DEG = 270;
const MIN_MIN = 5;
const MAX_MIN = 120;

function polarToCart(angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: CX + RADIUS * Math.cos(rad),
    y: CY + RADIUS * Math.sin(rad),
  };
}

function arcPath(startAngle: number, endAngle: number) {
  if (Math.abs(endAngle - startAngle) < 0.5) return "";
  const s = polarToCart(startAngle);
  const e = polarToCart(endAngle);
  const sweep = endAngle - startAngle;
  const largeArc = sweep > 180 ? 1 : 0;
  return `M ${s.x.toFixed(2)} ${s.y.toFixed(2)} A ${RADIUS} ${RADIUS} 0 ${largeArc} 1 ${e.x.toFixed(2)} ${e.y.toFixed(2)}`;
}

function minutesToAngle(minutes: number) {
  const fraction = (minutes - MIN_MIN) / (MAX_MIN - MIN_MIN);
  return START_DEG + fraction * SWEEP_DEG;
}

function formatDuration(minutes: number) {
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

interface RadialDialProps {
  minutes: number;
  onChange: (minutes: number) => void;
}

export function RadialDial({ minutes, onChange }: RadialDialProps) {
  const colors = useColors();
  const viewRef = useRef<View>(null);
  const centerRef = useRef({ x: 0, y: 0 });

  const measureCenter = () => {
    if (!viewRef.current) return;
    if (Platform.OS === "web") {
      viewRef.current.measure((_fx, _fy, w, h, px, py) => {
        centerRef.current = { x: px + w / 2, y: py + h / 2 };
      });
    } else {
      viewRef.current.measureInWindow((x, y, w, h) => {
        centerRef.current = { x: x + w / 2, y: y + h / 2 };
      });
    }
  };

  const updateFromTouch = (pageX: number, pageY: number) => {
    const dx = pageX - centerRef.current.x;
    const dy = pageY - centerRef.current.y;
    let deg = ((Math.atan2(dy, dx) * 180) / Math.PI + 90 + 360) % 360;

    let fromStart = (deg - START_DEG + 360) % 360;
    if (fromStart > SWEEP_DEG + 40) {
      fromStart = fromStart < 180 + SWEEP_DEG / 2 ? SWEEP_DEG : 0;
    }
    fromStart = Math.min(fromStart, SWEEP_DEG);

    const fraction = fromStart / SWEEP_DEG;
    const newMinutes = Math.round(MIN_MIN + fraction * (MAX_MIN - MIN_MIN));
    const snapped = Math.round(newMinutes / 5) * 5;
    onChange(Math.max(MIN_MIN, Math.min(MAX_MIN, snapped)));
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (e) => {
        measureCenter();
        updateFromTouch(e.nativeEvent.pageX, e.nativeEvent.pageY);
      },
      onPanResponderMove: (e) => {
        updateFromTouch(e.nativeEvent.pageX, e.nativeEvent.pageY);
      },
    })
  ).current;

  const currentAngle = minutesToAngle(minutes);
  const trackPath = arcPath(START_DEG, START_DEG + SWEEP_DEG);
  const progressPath = arcPath(START_DEG, currentAngle);
  const handlePos = polarToCart(currentAngle);
  const startDot = polarToCart(START_DEG);

  return (
    <View
      ref={viewRef}
      onLayout={measureCenter}
      style={styles.container}
      {...panResponder.panHandlers}
    >
      <Svg width={SIZE} height={SIZE}>
        {/* Track */}
        <Path
          d={trackPath}
          stroke={colors.border}
          strokeWidth={STROKE}
          fill="none"
          strokeLinecap="round"
        />
        {/* Progress arc */}
        {progressPath ? (
          <Path
            d={progressPath}
            stroke={colors.primary}
            strokeWidth={STROKE}
            fill="none"
            strokeLinecap="round"
          />
        ) : null}
        {/* Start dot */}
        <Circle
          cx={startDot.x}
          cy={startDot.y}
          r={6}
          fill={colors.border}
        />
        {/* Handle */}
        <Circle
          cx={handlePos.x}
          cy={handlePos.y}
          r={12}
          fill={colors.primary}
        />
        <Circle
          cx={handlePos.x}
          cy={handlePos.y}
          r={6}
          fill={colors.primaryForeground ?? "#FFFFFF"}
        />
        {/* Center labels */}
        <SvgText
          x={CX}
          y={CY - 10}
          textAnchor="middle"
          fontSize={46}
          fontWeight="300"
          fill={colors.foreground}
          fontFamily="Inter_400Regular"
        >
          {formatDuration(minutes)}
        </SvgText>
        <SvgText
          x={CX}
          y={CY + 20}
          textAnchor="middle"
          fontSize={12}
          fill={colors.mutedForeground}
          fontFamily="Inter_400Regular"
        >
          focus duration
        </SvgText>
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: SIZE,
    height: SIZE,
    alignSelf: "center",
  },
});
