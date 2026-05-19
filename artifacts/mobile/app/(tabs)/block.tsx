import React from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useAppContext } from "@/context/AppContext";
import { GlassCard } from "@/components/GlassCard";

interface BlockRow {
  key: keyof import("@/context/AppContext").BlockConfig;
  label: string;
  desc: string;
  icon: keyof typeof Ionicons.glyphMap;
}

const ROWS: BlockRow[] = [
  {
    key: "blockReels",
    label: "Instagram Reels",
    desc: "Blocks the Reels feed",
    icon: "logo-instagram",
  },
  {
    key: "blockShorts",
    label: "YouTube Shorts",
    desc: "Blocks the Shorts section",
    icon: "logo-youtube",
  },
  {
    key: "blockTikTok",
    label: "TikTok",
    desc: "Blocks the entire app",
    icon: "musical-notes-outline",
  },
];

export default function BlockScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { blockConfig, updateBlockConfig } = useAppContext();

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const activeCount = Object.values(blockConfig).filter(Boolean).length;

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
      <Text style={[styles.title, { color: colors.foreground }]}>
        block engine
      </Text>
      <Text style={[styles.sub, { color: colors.textSecondary }]}>
        what locks during your sessions
      </Text>

      {/* Active count badge */}
      <View
        style={[
          styles.badge,
          { backgroundColor: activeCount > 0 ? colors.primaryDim : colors.surface, borderColor: activeCount > 0 ? colors.primary : colors.border },
        ]}
      >
        <Ionicons
          name="shield-checkmark"
          size={14}
          color={activeCount > 0 ? colors.primary : colors.textSecondary}
        />
        <Text
          style={[
            styles.badgeText,
            { color: activeCount > 0 ? colors.primary : colors.textSecondary },
          ]}
        >
          {activeCount} blocker{activeCount !== 1 ? "s" : ""} active
        </Text>
      </View>

      {/* Toggle rows */}
      <GlassCard style={styles.card} padding={0}>
        {ROWS.map((row, i) => (
          <View key={row.key}>
            <View style={styles.row}>
              <View
                style={[
                  styles.iconBox,
                  {
                    backgroundColor: blockConfig[row.key]
                      ? colors.primaryDim
                      : colors.surface2,
                  },
                ]}
              >
                <Ionicons
                  name={row.icon}
                  size={18}
                  color={blockConfig[row.key] ? colors.primary : colors.textSecondary}
                />
              </View>
              <View style={styles.rowText}>
                <Text style={[styles.rowLabel, { color: colors.foreground }]}>
                  {row.label}
                </Text>
                <Text style={[styles.rowDesc, { color: colors.textSecondary }]}>
                  {row.desc}
                </Text>
              </View>
              <Switch
                value={blockConfig[row.key]}
                onValueChange={(v) => updateBlockConfig({ [row.key]: v })}
                trackColor={{ false: colors.border, true: colors.primaryDim }}
                thumbColor={blockConfig[row.key] ? colors.primary : colors.textTertiary}
                ios_backgroundColor={colors.border}
              />
            </View>
            {i < ROWS.length - 1 && (
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
            )}
          </View>
        ))}
      </GlassCard>

      {/* Info note */}
      <GlassCard style={styles.noteCard} padding={14}>
        <View style={styles.noteRow}>
          <Ionicons
            name="information-circle-outline"
            size={18}
            color={colors.textSecondary}
          />
          <Text style={[styles.noteText, { color: colors.textSecondary }]}>
            Blocking is a commitment signal. The app reminds you of your
            blockers when a session starts — reinforcing intentional focus.
          </Text>
        </View>
      </GlassCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 20, gap: 16 },
  title: {
    fontSize: 26,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: -0.5,
  },
  sub: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    marginTop: -8,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  badgeText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  card: { overflow: "hidden" },
  row: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    gap: 14,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  rowText: { flex: 1 },
  rowLabel: {
    fontSize: 15,
    fontFamily: "Inter_500Medium",
  },
  rowDesc: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  divider: { height: 1, marginLeft: 68 },
  noteCard: {},
  noteRow: {
    flexDirection: "row",
    gap: 10,
    alignItems: "flex-start",
  },
  noteText: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 19,
  },
});
