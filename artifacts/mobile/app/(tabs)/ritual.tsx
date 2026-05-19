import React, { useMemo } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useAppContext } from "@/context/AppContext";
import { GlassCard } from "@/components/GlassCard";

const MOODS = ["", "Rough", "Meh", "Okay", "Good", "Great"];
const MOOD_ICONS: Array<keyof typeof Ionicons.glyphMap> = [
  "ellipse-outline",
  "sad-outline",
  "remove-circle-outline",
  "ellipse-outline",
  "happy-outline",
  "star-outline",
];

function formatDate(ts: number) {
  return new Date(ts).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function getCalendarDays() {
  return Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - 6 + i);
    return { key: d.toDateString(), label: ["S", "M", "T", "W", "T", "F", "S"][d.getDay()] };
  });
}

export default function RitualScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { sessions, profile } = useAppContext();

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const completedWithIntention = useMemo(
    () => sessions.filter((s) => s.completedFully && s.intention),
    [sessions]
  );

  const calendarDays = useMemo(() => getCalendarDays(), []);
  const sessionDates = useMemo(
    () => new Set(sessions.filter((s) => s.completedFully).map((s) => new Date(s.startTime).toDateString())),
    [sessions]
  );

  const avgMood = useMemo(() => {
    const withMood = sessions.filter((s) => s.mood != null);
    if (withMood.length === 0) return null;
    return (withMood.reduce((acc, s) => acc + (s.mood ?? 0), 0) / withMood.length).toFixed(1);
  }, [sessions]);

  const totalIntentions = completedWithIntention.length;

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
      <Text style={[styles.title, { color: colors.foreground }]}>ritual</Text>
      <Text style={[styles.sub, { color: colors.textSecondary }]}>
        intentions you have set for your sessions
      </Text>

      {/* Stats row */}
      <View style={styles.statsRow}>
        <GlassCard style={styles.statCard} padding={14}>
          <Ionicons name="flame" size={22} color={colors.accent} />
          <Text style={[styles.statValue, { color: colors.foreground }]}>
            {profile.streak}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            day streak
          </Text>
        </GlassCard>
        <GlassCard style={styles.statCard} padding={14}>
          <Ionicons name="sparkles" size={22} color={colors.primary} />
          <Text style={[styles.statValue, { color: colors.foreground }]}>
            {totalIntentions}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            intentions
          </Text>
        </GlassCard>
        <GlassCard style={styles.statCard} padding={14}>
          <Ionicons name="happy-outline" size={22} color={colors.success} />
          <Text style={[styles.statValue, { color: colors.foreground }]}>
            {avgMood ?? "—"}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            avg mood
          </Text>
        </GlassCard>
      </View>

      {/* 7-day calendar */}
      <GlassCard>
        <Text style={[styles.cardTitle, { color: colors.foreground }]}>
          this week
        </Text>
        <View style={styles.calendarRow}>
          {calendarDays.map((d) => {
            const active = sessionDates.has(d.key);
            const isToday = d.key === new Date().toDateString();
            return (
              <View key={d.key} style={styles.calDay}>
                <Text style={[styles.calLabel, { color: colors.textTertiary }]}>
                  {d.label}
                </Text>
                <View
                  style={[
                    styles.calDot,
                    {
                      backgroundColor: active
                        ? colors.primary
                        : colors.surface2,
                      borderWidth: isToday ? 2 : 0,
                      borderColor: colors.primary,
                    },
                  ]}
                >
                  {active && (
                    <Ionicons name="checkmark" size={12} color="#FFFFFF" />
                  )}
                </View>
              </View>
            );
          })}
        </View>
      </GlassCard>

      {/* Intentions list */}
      <View>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
          past intentions
        </Text>
        {completedWithIntention.length === 0 ? (
          <GlassCard>
            <View style={styles.empty}>
              <Ionicons
                name="sparkles-outline"
                size={32}
                color={colors.textTertiary}
              />
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                Set an intention when you start your next session.
              </Text>
            </View>
          </GlassCard>
        ) : (
          <View style={styles.intentionList}>
            {completedWithIntention.slice(0, 15).map((s) => (
              <GlassCard key={s.id} padding={14}>
                <View style={styles.intentionRow}>
                  <View style={styles.intentionMain}>
                    <Text
                      style={[styles.intentionText, { color: colors.foreground }]}
                    >
                      {s.intention}
                    </Text>
                    <Text
                      style={[styles.intentionDate, { color: colors.textTertiary }]}
                    >
                      {formatDate(s.startTime)}
                    </Text>
                  </View>
                  {s.mood != null && (
                    <View
                      style={[
                        styles.moodBadge,
                        { backgroundColor: colors.successDim },
                      ]}
                    >
                      <Text style={[styles.moodText, { color: colors.success }]}>
                        {MOODS[s.mood]}
                      </Text>
                    </View>
                  )}
                </View>
                {s.reflection ? (
                  <Text
                    style={[styles.reflection, { color: colors.textSecondary }]}
                    numberOfLines={2}
                  >
                    {s.reflection}
                  </Text>
                ) : null}
              </GlassCard>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 20, gap: 16 },
  title: { fontSize: 26, fontFamily: "Inter_600SemiBold", letterSpacing: -0.5 },
  sub: { fontSize: 14, fontFamily: "Inter_400Regular", marginTop: -8 },
  statsRow: { flexDirection: "row", gap: 10 },
  statCard: { flex: 1, alignItems: "center", gap: 4 },
  statValue: { fontSize: 20, fontFamily: "Inter_700Bold" },
  statLabel: { fontSize: 11, fontFamily: "Inter_400Regular" },
  cardTitle: { fontSize: 13, fontFamily: "Inter_500Medium", marginBottom: 12 },
  calendarRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  calDay: { alignItems: "center", gap: 6 },
  calLabel: { fontSize: 11, fontFamily: "Inter_500Medium" },
  calDot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionTitle: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  intentionList: { gap: 10 },
  intentionRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 10,
  },
  intentionMain: { flex: 1 },
  intentionText: { fontSize: 14, fontFamily: "Inter_500Medium", lineHeight: 20 },
  intentionDate: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 3 },
  moodBadge: {
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  moodText: { fontSize: 11, fontFamily: "Inter_500Medium" },
  reflection: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
    marginTop: 6,
  },
  empty: { alignItems: "center", gap: 10, paddingVertical: 20 },
  emptyText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 20,
  },
});
