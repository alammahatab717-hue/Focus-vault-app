import React, { useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useAppContext, type SessionMode } from "@/context/AppContext";
import { RadialDial } from "@/components/RadialDial";
import { SessionModeSelector } from "@/components/SessionModeSelector";

export default function TimerScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { profile } = useAppContext();
  const [minutes, setMinutes] = useState(25);
  const [mode, setMode] = useState<SessionMode>("standard");

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const handleStart = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push({
      pathname: "/session",
      params: {
        durationMs: String(minutes * 60 * 1000),
        mode,
      },
    });
  };

  const handleVaultLocked = () => {
    router.push("/paywall");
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
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.foreground }]}>
          focusvault
        </Text>
        <TouchableOpacity
          style={[styles.tokenChip, { backgroundColor: colors.tokenGoldDim, borderColor: colors.tokenGold }]}
          onPress={() => router.push("/paywall")}
          activeOpacity={0.8}
        >
          <Ionicons name="star" size={13} color={colors.tokenGold} />
          <Text style={[styles.tokenText, { color: colors.tokenGold }]}>
            {profile.tokens}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Streak indicator */}
      {profile.streak > 0 && (
        <View style={[styles.streakBadge, { backgroundColor: colors.accentDim, borderColor: colors.accent }]}>
          <Ionicons name="flame" size={13} color={colors.accent} />
          <Text style={[styles.streakText, { color: colors.accent }]}>
            {profile.streak} day streak
          </Text>
        </View>
      )}

      {/* Dial */}
      <View style={styles.dialContainer}>
        <RadialDial minutes={minutes} onChange={setMinutes} />
      </View>

      {/* Quick time buttons */}
      <View style={styles.quickRow}>
        {[15, 25, 45, 60].map((m) => (
          <TouchableOpacity
            key={m}
            style={[
              styles.quickBtn,
              {
                backgroundColor: minutes === m ? colors.primaryDim : colors.surface,
                borderColor: minutes === m ? colors.primary : colors.border,
              },
            ]}
            onPress={() => {
              setMinutes(m);
              Haptics.selectionAsync();
            }}
            activeOpacity={0.75}
          >
            <Text
              style={[
                styles.quickText,
                { color: minutes === m ? colors.primary : colors.textSecondary },
              ]}
            >
              {m}m
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Mode selector */}
      <View style={styles.section}>
        <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>
          session mode
        </Text>
        <SessionModeSelector
          selected={mode}
          onSelect={setMode}
          onVaultLocked={handleVaultLocked}
          isPro={profile.tier === "pro"}
        />
      </View>

      {/* Start button */}
      <TouchableOpacity
        style={[styles.startBtn, { backgroundColor: colors.primary }]}
        onPress={handleStart}
        activeOpacity={0.85}
      >
        <Ionicons name="play" size={20} color="#FFFFFF" />
        <Text style={styles.startText}>Begin Session</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 20 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  title: {
    fontSize: 24,
    fontFamily: "Inter_400Regular",
    letterSpacing: -0.5,
  },
  tokenChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  tokenText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  streakBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    alignSelf: "flex-start",
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginBottom: 8,
  },
  streakText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  dialContainer: {
    alignItems: "center",
    marginVertical: 8,
  },
  quickRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 24,
  },
  quickBtn: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 10,
    alignItems: "center",
  },
  quickText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  section: { marginBottom: 24, gap: 10 },
  sectionLabel: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  startBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
    paddingVertical: 18,
    gap: 10,
  },
  startText: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: "#FFFFFF",
  },
});
