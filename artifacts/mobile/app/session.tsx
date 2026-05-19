import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Svg, { Circle } from "react-native-svg";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useColors } from "@/hooks/useColors";
import { useAppContext, type SessionMode } from "@/context/AppContext";

type Phase = "pre" | "active" | "post" | "done";

const RADIUS = 120;
const STROKE = 10;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const MOOD_LABELS = ["", "Rough", "Meh", "Okay", "Good", "Great"];
const MOOD_ICONS: Array<keyof typeof Ionicons.glyphMap> = [
  "remove-outline",
  "sad-outline",
  "remove-circle-outline",
  "ellipse-outline",
  "happy-outline",
  "star-outline",
];

function formatMs(ms: number) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function SessionScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { createSession, endSession, profile } = useAppContext();
  const params = useLocalSearchParams<{ durationMs: string; mode: string }>();

  const durationMs = Number(params.durationMs ?? "1500000");
  const mode = (params.mode ?? "standard") as SessionMode;

  const [phase, setPhase] = useState<Phase>("pre");
  const [intention, setIntention] = useState("");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [remaining, setRemaining] = useState(durationMs);
  const [startTime, setStartTime] = useState(0);
  const [mood, setMood] = useState(0);
  const [reflection, setReflection] = useState("");
  const [tokensEarned, setTokensEarned] = useState(0);
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const modeColor =
    mode === "soft" ? colors.softMode : mode === "vault" ? colors.vaultMode : colors.primary;
  const modeName = mode === "soft" ? "Soft" : mode === "vault" ? "Vault" : "Standard";

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const startCountdown = (id: string) => {
    const t0 = Date.now();
    setStartTime(t0);
    intervalRef.current = setInterval(() => {
      const elapsed = Date.now() - t0;
      const rem = Math.max(0, durationMs - elapsed);
      setRemaining(rem);
      if (rem === 0) {
        if (intervalRef.current) clearInterval(intervalRef.current);
        finishSession(id, true);
      }
    }, 500);
  };

  const handleBegin = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const id = await createSession({
      durationMs,
      mode,
      intention: intention.trim() || null,
    });
    setSessionId(id);
    setPhase("active");
    startCountdown(id);
  };

  const finishSession = async (id: string, completedFully: boolean) => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    let tokens = 0;
    if (completedFully) {
      tokens = mode === "soft" ? 1 : mode === "standard" ? 2 : 3;
    } else if (mode === "standard") {
      tokens = -1;
    }
    setTokensEarned(tokens);
    await Haptics.notificationAsync(
      completedFully
        ? Haptics.NotificationFeedbackType.Success
        : Haptics.NotificationFeedbackType.Warning
    );
    setPhase("post");
  };

  const handleEarlyExit = () => {
    if (mode === "vault") return;
    if (mode === "soft") {
      finishSession(sessionId!, false);
      return;
    }
    setShowExitConfirm(true);
  };

  const confirmExit = () => {
    setShowExitConfirm(false);
    finishSession(sessionId!, false);
  };

  const handleDone = async () => {
    if (!sessionId) { router.back(); return; }
    const completedFully = remaining === 0 || phase === "post";
    await endSession({
      sessionId,
      completedFully: remaining === 0,
      mood: mood > 0 ? mood : undefined,
      reflection: reflection.trim() || undefined,
    });
    router.back();
  };

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;

  const fraction = durationMs > 0 ? remaining / durationMs : 0;
  const dashOffset = CIRCUMFERENCE * (1 - fraction);

  // PRE-RITUAL
  if (phase === "pre") {
    return (
      <KeyboardAvoidingView
        style={[styles.root, { backgroundColor: colors.background }]}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={[styles.preContainer, { paddingTop: topPad + 24, paddingBottom: botPad + 24 }]}>
          <TouchableOpacity
            style={styles.closeBtn}
            onPress={() => router.back()}
          >
            <Ionicons name="close" size={22} color={colors.textSecondary} />
          </TouchableOpacity>

          <View style={styles.preBadge}>
            <View style={[styles.modeChip, { backgroundColor: modeColor + "22", borderColor: modeColor }]}>
              <Text style={[styles.modeChipText, { color: modeColor }]}>{modeName} mode</Text>
            </View>
            <Text style={[styles.preDuration, { color: colors.textSecondary }]}>
              {Math.round(durationMs / 60000)} min
            </Text>
          </View>

          <Text style={[styles.preTitle, { color: colors.foreground }]}>
            set your intention
          </Text>
          <Text style={[styles.preSub, { color: colors.textSecondary }]}>
            What will you focus on during this session?
          </Text>

          <TextInput
            style={[
              styles.preInput,
              {
                backgroundColor: colors.surface,
                borderColor: intention.length > 0 ? colors.primary : colors.border,
                color: colors.foreground,
              },
            ]}
            placeholder="e.g. Write the first draft, finish the report..."
            placeholderTextColor={colors.textTertiary}
            value={intention}
            onChangeText={setIntention}
            multiline
            maxLength={120}
            autoFocus
          />

          <View style={styles.spacer} />

          <TouchableOpacity
            style={[styles.bigBtn, { backgroundColor: modeColor }]}
            onPress={handleBegin}
            activeOpacity={0.85}
          >
            <Ionicons name="play" size={20} color="#FFFFFF" />
            <Text style={styles.bigBtnText}>Start Session</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.skipBtn}
            onPress={() => { setIntention(""); handleBegin(); }}
          >
            <Text style={[styles.skipText, { color: colors.textSecondary }]}>
              Skip intention
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    );
  }

  // ACTIVE SESSION
  if (phase === "active") {
    return (
      <View style={[styles.root, { backgroundColor: colors.background }]}>
        <LinearGradient
          colors={[colors.background, modeColor + "11", colors.background]}
          style={StyleSheet.absoluteFill}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
        />
        <View style={[styles.activeContainer, { paddingTop: topPad + 16, paddingBottom: botPad + 24 }]}>
          {/* Mode badge */}
          <View style={[styles.modeChip, { backgroundColor: modeColor + "22", borderColor: modeColor, alignSelf: "center" }]}>
            <Text style={[styles.modeChipText, { color: modeColor }]}>{modeName} mode</Text>
          </View>

          {intention.trim().length > 0 && (
            <Text style={[styles.activeIntention, { color: colors.textSecondary }]} numberOfLines={1}>
              {intention}
            </Text>
          )}

          {/* Countdown ring */}
          <View style={styles.ringContainer}>
            <Svg width={280} height={280}>
              <Circle
                cx={140}
                cy={140}
                r={RADIUS}
                stroke={colors.surface2}
                strokeWidth={STROKE}
                fill="none"
              />
              <Circle
                cx={140}
                cy={140}
                r={RADIUS}
                stroke={modeColor}
                strokeWidth={STROKE}
                fill="none"
                strokeDasharray={CIRCUMFERENCE}
                strokeDashoffset={dashOffset}
                strokeLinecap="round"
                rotation={-90}
                origin={`140, 140`}
              />
            </Svg>
            <View style={styles.ringCenter}>
              <Text style={[styles.countdown, { color: colors.foreground }]}>
                {formatMs(remaining)}
              </Text>
              <Text style={[styles.countdownSub, { color: colors.textSecondary }]}>
                remaining
              </Text>
            </View>
          </View>

          <View style={styles.spacer} />

          {/* Exit button */}
          {mode !== "vault" ? (
            <TouchableOpacity
              style={[styles.exitBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
              onPress={handleEarlyExit}
              activeOpacity={0.75}
            >
              <Ionicons name="stop" size={16} color={colors.textSecondary} />
              <Text style={[styles.exitText, { color: colors.textSecondary }]}>
                {mode === "standard" ? "Exit (costs 1 token)" : "End Session"}
              </Text>
            </TouchableOpacity>
          ) : (
            <View style={[styles.vaultLock, { backgroundColor: colors.vaultModeDim, borderColor: colors.vaultMode }]}>
              <Ionicons name="lock-closed" size={16} color={colors.vaultMode} />
              <Text style={[styles.vaultLockText, { color: colors.vaultMode }]}>
                Vault locked — no exit
              </Text>
            </View>
          )}
        </View>

        {/* Exit confirm overlay */}
        {showExitConfirm && (
          <View style={[styles.overlay, { backgroundColor: colors.overlay }]}>
            <View style={[styles.confirmCard, { backgroundColor: colors.surface }]}>
              <Ionicons name="warning-outline" size={32} color={colors.accent} />
              <Text style={[styles.confirmTitle, { color: colors.foreground }]}>
                End session early?
              </Text>
              <Text style={[styles.confirmBody, { color: colors.textSecondary }]}>
                Standard mode costs 1 Anchor Token to exit early.
              </Text>
              <View style={styles.confirmBtns}>
                <TouchableOpacity
                  style={[styles.confirmBtn, { backgroundColor: colors.surface2 }]}
                  onPress={() => setShowExitConfirm(false)}
                >
                  <Text style={[styles.confirmBtnText, { color: colors.foreground }]}>Stay</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.confirmBtn, { backgroundColor: colors.destructive }]}
                  onPress={confirmExit}
                >
                  <Text style={[styles.confirmBtnText, { color: "#FFFFFF" }]}>Exit</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
      </View>
    );
  }

  // POST-RITUAL
  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={[styles.postContainer, { paddingTop: topPad + 24, paddingBottom: botPad + 24 }]}>
        {/* Result header */}
        {remaining === 0 ? (
          <View style={styles.completionBadge}>
            <Ionicons name="checkmark-circle" size={52} color={colors.success} />
            <Text style={[styles.completionTitle, { color: colors.foreground }]}>
              session complete
            </Text>
            {tokensEarned > 0 && (
              <View style={[styles.tokenEarned, { backgroundColor: colors.tokenGoldDim, borderColor: colors.tokenGold }]}>
                <Ionicons name="star" size={14} color={colors.tokenGold} />
                <Text style={[styles.tokenEarnedText, { color: colors.tokenGold }]}>
                  +{tokensEarned} anchor token{tokensEarned !== 1 ? "s" : ""}
                </Text>
              </View>
            )}
          </View>
        ) : (
          <View style={styles.completionBadge}>
            <Ionicons name="remove-circle" size={52} color={colors.textSecondary} />
            <Text style={[styles.completionTitle, { color: colors.foreground }]}>
              session ended early
            </Text>
            {tokensEarned < 0 && (
              <View style={[styles.tokenEarned, { backgroundColor: colors.destructive + "22", borderColor: colors.destructive }]}>
                <Ionicons name="star-outline" size={14} color={colors.destructive} />
                <Text style={[styles.tokenEarnedText, { color: colors.destructive }]}>
                  {tokensEarned} anchor token
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Mood */}
        <View style={styles.postSection}>
          <Text style={[styles.postLabel, { color: colors.textSecondary }]}>how do you feel?</Text>
          <View style={styles.moodRow}>
            {[1, 2, 3, 4, 5].map((m) => (
              <TouchableOpacity
                key={m}
                style={[
                  styles.moodBtn,
                  {
                    backgroundColor: mood === m ? colors.primaryDim : colors.surface,
                    borderColor: mood === m ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => { setMood(m); Haptics.selectionAsync(); }}
              >
                <Ionicons
                  name={MOOD_ICONS[m]}
                  size={20}
                  color={mood === m ? colors.primary : colors.textSecondary}
                />
                <Text style={[styles.moodLabel, { color: mood === m ? colors.primary : colors.textSecondary }]}>
                  {MOOD_LABELS[m]}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Reflection */}
        <View style={styles.postSection}>
          <Text style={[styles.postLabel, { color: colors.textSecondary }]}>brief reflection</Text>
          <TextInput
            style={[
              styles.reflectionInput,
              {
                backgroundColor: colors.surface,
                borderColor: reflection.length > 0 ? colors.primary : colors.border,
                color: colors.foreground,
              },
            ]}
            placeholder="What went well? What will you do differently?"
            placeholderTextColor={colors.textTertiary}
            value={reflection}
            onChangeText={setReflection}
            multiline
            maxLength={200}
          />
        </View>

        <View style={styles.spacer} />

        <TouchableOpacity
          style={[styles.bigBtn, { backgroundColor: colors.primary }]}
          onPress={handleDone}
          activeOpacity={0.85}
        >
          <Text style={styles.bigBtnText}>Done</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },

  // Pre-ritual
  preContainer: { flex: 1, paddingHorizontal: 24 },
  closeBtn: {
    alignSelf: "flex-end",
    padding: 4,
    marginBottom: 24,
  },
  preBadge: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 24 },
  modeChip: {
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  modeChipText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  preDuration: { fontSize: 13, fontFamily: "Inter_400Regular" },
  preTitle: { fontSize: 26, fontFamily: "Inter_600SemiBold", letterSpacing: -0.5, marginBottom: 8 },
  preSub: { fontSize: 15, fontFamily: "Inter_400Regular", lineHeight: 22, marginBottom: 20 },
  preInput: {
    borderRadius: 14,
    borderWidth: 1.5,
    padding: 14,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    minHeight: 90,
    textAlignVertical: "top",
  },
  spacer: { flex: 1 },
  bigBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
    paddingVertical: 18,
    gap: 10,
  },
  bigBtnText: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: "#FFFFFF" },
  skipBtn: { alignItems: "center", marginTop: 14 },
  skipText: { fontSize: 14, fontFamily: "Inter_400Regular" },

  // Active session
  activeContainer: { flex: 1, paddingHorizontal: 24, alignItems: "center" },
  activeIntention: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    marginTop: 8,
    marginBottom: 4,
    paddingHorizontal: 20,
  },
  ringContainer: {
    marginTop: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  ringCenter: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
  },
  countdown: {
    fontSize: 56,
    fontFamily: "Inter_400Regular",
    letterSpacing: -2,
  },
  countdownSub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 4 },
  exitBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 20,
    paddingVertical: 14,
    alignSelf: "stretch",
    justifyContent: "center",
  },
  exitText: { fontSize: 14, fontFamily: "Inter_500Medium" },
  vaultLock: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 20,
    paddingVertical: 14,
    alignSelf: "stretch",
    justifyContent: "center",
  },
  vaultLockText: { fontSize: 14, fontFamily: "Inter_500Medium" },

  // Overlay
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  confirmCard: {
    borderRadius: 24,
    padding: 24,
    alignItems: "center",
    gap: 12,
    width: "100%",
  },
  confirmTitle: { fontSize: 18, fontFamily: "Inter_600SemiBold", textAlign: "center" },
  confirmBody: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 20 },
  confirmBtns: { flexDirection: "row", gap: 12, width: "100%", marginTop: 4 },
  confirmBtn: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
  },
  confirmBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },

  // Post-ritual
  postContainer: { flex: 1, paddingHorizontal: 24 },
  completionBadge: { alignItems: "center", gap: 10, marginBottom: 28 },
  completionTitle: { fontSize: 22, fontFamily: "Inter_600SemiBold", letterSpacing: -0.5 },
  tokenEarned: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  tokenEarnedText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  postSection: { marginBottom: 20, gap: 10 },
  postLabel: { fontSize: 12, fontFamily: "Inter_500Medium", textTransform: "uppercase", letterSpacing: 1 },
  moodRow: { flexDirection: "row", gap: 8 },
  moodBtn: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 10,
    alignItems: "center",
    gap: 4,
  },
  moodLabel: { fontSize: 9, fontFamily: "Inter_500Medium" },
  reflectionInput: {
    borderRadius: 14,
    borderWidth: 1.5,
    padding: 14,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    minHeight: 80,
    textAlignVertical: "top",
  },
});
