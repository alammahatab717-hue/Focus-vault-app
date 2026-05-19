import React from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useAppContext } from "@/context/AppContext";
import { GlassCard } from "@/components/GlassCard";

const TIER_LABELS = { free: "Free", plus: "Vault Plus", pro: "Vault Pro" };
const TIER_COLORS = { free: "#8688A8", plus: "#6E5EFF", pro: "#FF7038" };

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { profile, sessions, updateProfile } = useAppContext();

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const completedCount = sessions.filter((s) => s.completedFully).length;
  const totalFocusMs = sessions
    .filter((s) => s.completedFully)
    .reduce((acc, s) => acc + s.durationMs, 0);
  const totalFocusH = Math.floor(totalFocusMs / 3600000);

  const tierColor = TIER_COLORS[profile.tier];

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
      <Text style={[styles.pageTitle, { color: colors.foreground }]}>profile</Text>

      {/* Identity card */}
      <GlassCard>
        <View style={styles.identityRow}>
          <LinearGradient
            colors={[colors.primary, colors.accent]}
            style={styles.avatar}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Text style={styles.avatarLetter}>
              {(profile.name?.[0] ?? "V").toUpperCase()}
            </Text>
          </LinearGradient>
          <View style={styles.identityText}>
            <Text style={[styles.name, { color: colors.foreground }]}>
              {profile.name || "Vaulter"}
            </Text>
            <View style={[styles.tierBadge, { backgroundColor: tierColor + "22", borderColor: tierColor }]}>
              <Text style={[styles.tierText, { color: tierColor }]}>
                {TIER_LABELS[profile.tier]}
              </Text>
            </View>
          </View>
          <View style={[styles.tokenDisplay, { backgroundColor: colors.tokenGoldDim }]}>
            <Ionicons name="star" size={14} color={colors.tokenGold} />
            <Text style={[styles.tokenCount, { color: colors.tokenGold }]}>
              {profile.tokens}
            </Text>
          </View>
        </View>

        {/* Stats */}
        <View style={[styles.statsRow, { borderTopColor: colors.border }]}>
          <View style={styles.stat}>
            <Text style={[styles.statVal, { color: colors.foreground }]}>
              {completedCount}
            </Text>
            <Text style={[styles.statLbl, { color: colors.textSecondary }]}>sessions</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
          <View style={styles.stat}>
            <Text style={[styles.statVal, { color: colors.foreground }]}>
              {totalFocusH}h
            </Text>
            <Text style={[styles.statLbl, { color: colors.textSecondary }]}>focused</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
          <View style={styles.stat}>
            <Text style={[styles.statVal, { color: colors.foreground }]}>
              {profile.lifetimeTokens}
            </Text>
            <Text style={[styles.statLbl, { color: colors.textSecondary }]}>earned</Text>
          </View>
        </View>
      </GlassCard>

      {/* Upgrade card (if free) */}
      {profile.tier === "free" && (
        <TouchableOpacity
          onPress={() => router.push("/paywall")}
          activeOpacity={0.85}
        >
          <LinearGradient
            colors={[colors.primary + "33", colors.accent + "22"]}
            style={[styles.upgradeCard, { borderColor: colors.primary }]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View>
              <Text style={[styles.upgradeTitle, { color: colors.foreground }]}>
                Unlock Vault Mode
              </Text>
              <Text style={[styles.upgradeSub, { color: colors.textSecondary }]}>
                Full commitment sessions + advanced insights
              </Text>
            </View>
            <Ionicons name="arrow-forward" size={20} color={colors.primary} />
          </LinearGradient>
        </TouchableOpacity>
      )}

      {/* Settings */}
      <GlassCard padding={0} style={styles.settingsList}>
        <View style={styles.settingRow}>
          <View style={[styles.settingIcon, { backgroundColor: colors.primaryDim }]}>
            <Ionicons name="phone-portrait-outline" size={16} color={colors.primary} />
          </View>
          <Text style={[styles.settingLabel, { color: colors.foreground }]}>
            Haptic Feedback
          </Text>
          <Switch
            value={profile.hapticsEnabled}
            onValueChange={(v) => updateProfile({ hapticsEnabled: v })}
            trackColor={{ false: colors.border, true: colors.primaryDim }}
            thumbColor={profile.hapticsEnabled ? colors.primary : colors.textTertiary}
            ios_backgroundColor={colors.border}
          />
        </View>
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <TouchableOpacity
          style={styles.settingRow}
          onPress={() => router.push("/paywall")}
          activeOpacity={0.7}
        >
          <View style={[styles.settingIcon, { backgroundColor: colors.vaultModeDim }]}>
            <Ionicons name="lock-closed-outline" size={16} color={colors.vaultMode} />
          </View>
          <Text style={[styles.settingLabel, { color: colors.foreground }]}>
            Subscription
          </Text>
          <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />
        </TouchableOpacity>
      </GlassCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 20, gap: 16 },
  pageTitle: { fontSize: 26, fontFamily: "Inter_600SemiBold", letterSpacing: -0.5 },
  identityRow: { flexDirection: "row", alignItems: "center", gap: 14, marginBottom: 16 },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarLetter: { fontSize: 22, color: "#FFFFFF", fontFamily: "Inter_700Bold" },
  identityText: { flex: 1, gap: 6 },
  name: { fontSize: 18, fontFamily: "Inter_600SemiBold" },
  tierBadge: {
    alignSelf: "flex-start",
    borderRadius: 6,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  tierText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  tokenDisplay: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  tokenCount: { fontSize: 14, fontFamily: "Inter_700Bold" },
  statsRow: {
    flexDirection: "row",
    borderTopWidth: 1,
    paddingTop: 14,
    marginTop: 2,
  },
  stat: { flex: 1, alignItems: "center" },
  statVal: { fontSize: 18, fontFamily: "Inter_700Bold" },
  statLbl: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  statDivider: { width: 1, height: "100%" },
  upgradeCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
  },
  upgradeTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  upgradeSub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 3 },
  settingsList: { overflow: "hidden" },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
  },
  settingIcon: {
    width: 32,
    height: 32,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  settingLabel: { flex: 1, fontSize: 15, fontFamily: "Inter_500Medium" },
  divider: { height: 1, marginLeft: 58 },
});
