import React, { useMemo, useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Svg, { Rect, Text as SvgText } from "react-native-svg";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useAppContext } from "@/context/AppContext";
import { GlassCard } from "@/components/GlassCard";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function getDateKey(offsetDays: number) {
  const d = new Date();
  d.setDate(d.getDate() - offsetDays);
  return d.toDateString();
}

function formatTime(ms: number) {
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

function formatDate(ts: number) {
  return new Date(ts).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export default function InsightsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { profile, sessions } = useAppContext();
  const [range, setRange] = useState<"week" | "month">("week");

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const completed = useMemo(
    () => sessions.filter((s) => s.completedFully),
    [sessions]
  );

  const todayKey = new Date().toDateString();

  const todaySessions = useMemo(
    () => completed.filter((s) => new Date(s.startTime).toDateString() === todayKey),
    [completed, todayKey]
  );

  const todayMinutes = useMemo(
    () => Math.round(todaySessions.reduce((acc, s) => acc + s.durationMs, 0) / 60000),
    [todaySessions]
  );

  const todayTokens = useMemo(
    () => todaySessions.reduce((acc, s) => acc + s.tokensEarned, 0),
    [todaySessions]
  );

  const days = range === "week" ? 7 : 28;

  const chartData = useMemo(() => {
    return Array.from({ length: days }).map((_, i) => {
      const key = getDateKey(days - 1 - i);
      const dayMs = completed
        .filter((s) => new Date(s.startTime).toDateString() === key)
        .reduce((acc, s) => acc + s.durationMs, 0);
      const d = new Date();
      d.setDate(d.getDate() - (days - 1 - i));
      return {
        label: range === "week" ? DAYS[d.getDay()] : String(d.getDate()),
        minutes: Math.round(dayMs / 60000),
      };
    });
  }, [completed, days, range]);

  const maxMinutes = Math.max(...chartData.map((d) => d.minutes), 1);

  const BAR_W = range === "week" ? 28 : 8;
  const GAP = range === "week" ? 8 : 4;
  const CHART_H = 80;
  const CHART_W = days * (BAR_W + GAP) - GAP;

  const recentSessions = useMemo(
    () => [...sessions].filter((s) => s.endTime).slice(0, 10),
    [sessions]
  );

  const modeColor = (mode: string) => {
    if (mode === "soft") return colors.softMode;
    if (mode === "vault") return colors.vaultMode;
    return colors.primary;
  };

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: topPad + 16, paddingBottom: 120 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.headerRow}>
        <Text style={[styles.title, { color: colors.foreground }]}>insights</Text>
        <View style={styles.rangeRow}>
          {(["week", "month"] as const).map((r) => (
            <TouchableOpacity
              key={r}
              style={[
                styles.rangeBtn,
                {
                  backgroundColor: range === r ? colors.primaryDim : "transparent",
                  borderColor: range === r ? colors.primary : colors.border,
                },
              ]}
              onPress={() => setRange(r)}
            >
              <Text
                style={[
                  styles.rangeBtnText,
                  { color: range === r ? colors.primary : colors.textSecondary },
                ]}
              >
                {r}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Today stats */}
      <View style={styles.statsRow}>
        <GlassCard style={styles.statCard} padding={14}>
          <Ionicons name="timer-outline" size={20} color={colors.primary} />
          <Text style={[styles.statValue, { color: colors.foreground }]}>
            {todayMinutes}m
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            today
          </Text>
        </GlassCard>
        <GlassCard style={styles.statCard} padding={14}>
          <Ionicons name="flame-outline" size={20} color={colors.accent} />
          <Text style={[styles.statValue, { color: colors.foreground }]}>
            {profile.streak}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            streak
          </Text>
        </GlassCard>
        <GlassCard style={styles.statCard} padding={14}>
          <Ionicons name="star-outline" size={20} color={colors.tokenGold} />
          <Text style={[styles.statValue, { color: colors.foreground }]}>
            {profile.tokens}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            tokens
          </Text>
        </GlassCard>
      </View>

      {/* Bar chart */}
      <GlassCard>
        <Text style={[styles.chartTitle, { color: colors.foreground }]}>
          focus minutes — {range}
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <Svg width={CHART_W} height={CHART_H + 20}>
            {chartData.map((item, i) => {
              const barH = Math.max(
                item.minutes > 0 ? 4 : 0,
                (item.minutes / maxMinutes) * CHART_H
              );
              const x = i * (BAR_W + GAP);
              const y = CHART_H - barH;
              return (
                <React.Fragment key={i}>
                  <Rect
                    x={x}
                    y={0}
                    width={BAR_W}
                    height={CHART_H}
                    rx={BAR_W / 2}
                    fill={colors.surface2}
                  />
                  {barH > 0 && (
                    <Rect
                      x={x}
                      y={y}
                      width={BAR_W}
                      height={barH}
                      rx={BAR_W / 2}
                      fill={colors.primary}
                    />
                  )}
                  {range === "week" && (
                    <SvgText
                      x={x + BAR_W / 2}
                      y={CHART_H + 14}
                      textAnchor="middle"
                      fontSize={9}
                      fill={colors.textTertiary}
                    >
                      {item.label}
                    </SvgText>
                  )}
                </React.Fragment>
              );
            })}
          </Svg>
        </ScrollView>
      </GlassCard>

      {/* Recent sessions */}
      <View>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
          recent sessions
        </Text>
        {recentSessions.length === 0 ? (
          <GlassCard>
            <View style={styles.emptyState}>
              <Ionicons
                name="timer-outline"
                size={32}
                color={colors.textTertiary}
              />
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                No sessions yet. Start your first focus session.
              </Text>
            </View>
          </GlassCard>
        ) : (
          <GlassCard padding={0} style={styles.sessionList}>
            {recentSessions.map((s, i) => (
              <View key={s.id}>
                <View style={styles.sessionRow}>
                  <View
                    style={[
                      styles.modeDot,
                      { backgroundColor: modeColor(s.mode) },
                    ]}
                  />
                  <View style={styles.sessionInfo}>
                    <Text style={[styles.sessionDuration, { color: colors.foreground }]}>
                      {formatTime(s.durationMs)}
                    </Text>
                    {s.intention && (
                      <Text
                        style={[styles.sessionIntention, { color: colors.textSecondary }]}
                        numberOfLines={1}
                      >
                        {s.intention}
                      </Text>
                    )}
                  </View>
                  <View style={styles.sessionRight}>
                    {s.completedFully && s.tokensEarned > 0 && (
                      <View style={[styles.tokenEarned, { backgroundColor: colors.tokenGoldDim }]}>
                        <Ionicons name="star" size={10} color={colors.tokenGold} />
                        <Text style={[styles.tokenEarnedText, { color: colors.tokenGold }]}>
                          +{s.tokensEarned}
                        </Text>
                      </View>
                    )}
                    <Text style={[styles.sessionDate, { color: colors.textTertiary }]}>
                      {s.startTime ? formatDate(s.startTime) : ""}
                    </Text>
                  </View>
                </View>
                {i < recentSessions.length - 1 && (
                  <View style={[styles.divider, { backgroundColor: colors.border }]} />
                )}
              </View>
            ))}
          </GlassCard>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 20, gap: 16 },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: { fontSize: 26, fontFamily: "Inter_600SemiBold", letterSpacing: -0.5 },
  rangeRow: { flexDirection: "row", gap: 6 },
  rangeBtn: {
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  rangeBtnText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  statsRow: { flexDirection: "row", gap: 10 },
  statCard: { flex: 1, alignItems: "center", gap: 4 },
  statValue: { fontSize: 20, fontFamily: "Inter_700Bold" },
  statLabel: { fontSize: 11, fontFamily: "Inter_400Regular" },
  chartTitle: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    marginBottom: 12,
    textTransform: "lowercase",
  },
  sectionTitle: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 8,
  },
  emptyState: { alignItems: "center", gap: 10, paddingVertical: 20 },
  emptyText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  sessionList: { overflow: "hidden" },
  sessionRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 12,
  },
  modeDot: { width: 8, height: 8, borderRadius: 4 },
  sessionInfo: { flex: 1 },
  sessionDuration: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  sessionIntention: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  sessionRight: { alignItems: "flex-end", gap: 4 },
  tokenEarned: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  tokenEarnedText: { fontSize: 10, fontFamily: "Inter_600SemiBold" },
  sessionDate: { fontSize: 11, fontFamily: "Inter_400Regular" },
  divider: { height: 1, marginLeft: 34 },
});
