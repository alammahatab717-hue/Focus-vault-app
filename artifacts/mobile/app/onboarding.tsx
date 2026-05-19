import React, { useState } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useAppContext } from "@/context/AppContext";
import * as Haptics from "expo-haptics";

const STEPS = [
  {
    icon: "lock-closed" as const,
    title: "your focus vault",
    body: "Lock in. Break free from infinite scroll. When you start a session, distractions stay out.",
    cta: "Sounds good",
    showInput: false,
  },
  {
    icon: "shield-checkmark" as const,
    title: "anchor tokens",
    body: "Earn tokens by completing sessions. Spend them on early exits. The vault rewards commitment.",
    cta: "Makes sense",
    showInput: false,
  },
  {
    icon: "layers" as const,
    title: "three modes",
    body: "Soft lets you exit freely. Standard costs a token to exit early. Vault mode? No escape — full commitment.",
    cta: "Got it",
    showInput: false,
  },
  {
    icon: "person-circle" as const,
    title: "what's your name?",
    body: "We'll use it to make the experience feel personal.",
    cta: "Start focusing",
    showInput: true,
  },
];

export default function OnboardingScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { completeOnboarding } = useAppContext();
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");

  const current = STEPS[step];
  const isLast = step === STEPS.length - 1;

  const handleNext = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (isLast) {
      await completeOnboarding(name.trim() || "Vaulter");
      router.replace("/(tabs)");
    } else {
      setStep((s) => s + 1);
    }
  };

  const canContinue = !isLast || name.trim().length > 0 || true;

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <KeyboardAvoidingView
        style={[styles.root, { backgroundColor: colors.background }]}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View
          style={[
            styles.container,
            { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 24 },
          ]}
        >
          {/* Progress dots */}
          <View style={styles.dots}>
            {STEPS.map((_, i) => (
              <View
                key={i}
                style={[
                  styles.dot,
                  {
                    backgroundColor: i <= step ? colors.primary : colors.border,
                    width: i === step ? 20 : 6,
                  },
                ]}
              />
            ))}
          </View>

          {/* Icon */}
          <View
            style={[
              styles.iconWrapper,
              { backgroundColor: colors.primaryDim },
            ]}
          >
            <Ionicons name={current.icon} size={40} color={colors.primary} />
          </View>

          {/* Text */}
          <View style={styles.textBlock}>
            <Text style={[styles.title, { color: colors.foreground }]}>
              {current.title}
            </Text>
            <Text style={[styles.body, { color: colors.textSecondary }]}>
              {current.body}
            </Text>
          </View>

          {/* Name input */}
          {current.showInput && (
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.surface,
                  borderColor: name.length > 0 ? colors.primary : colors.border,
                  color: colors.foreground,
                },
              ]}
              placeholder="Your name"
              placeholderTextColor={colors.textTertiary}
              value={name}
              onChangeText={setName}
              autoFocus
              returnKeyType="done"
              onSubmitEditing={handleNext}
              maxLength={32}
            />
          )}

          <View style={styles.spacer} />

          {/* CTA */}
          <TouchableOpacity
            style={[
              styles.btn,
              {
                backgroundColor: canContinue ? colors.primary : colors.surface,
              },
            ]}
            onPress={handleNext}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.btnText,
                { color: canContinue ? "#FFFFFF" : colors.textSecondary },
              ]}
            >
              {current.cta}
            </Text>
            <Ionicons
              name="arrow-forward"
              size={18}
              color={canContinue ? "#FFFFFF" : colors.textSecondary}
            />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  container: {
    flex: 1,
    paddingHorizontal: 28,
    alignItems: "center",
  },
  dots: {
    flexDirection: "row",
    gap: 6,
    marginBottom: 48,
    alignSelf: "flex-start",
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
  iconWrapper: {
    width: 88,
    height: 88,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 32,
  },
  textBlock: {
    alignSelf: "stretch",
    gap: 12,
  },
  title: {
    fontSize: 28,
    fontFamily: "Inter_600SemiBold",
    lineHeight: 34,
  },
  body: {
    fontSize: 16,
    fontFamily: "Inter_400Regular",
    lineHeight: 24,
  },
  input: {
    alignSelf: "stretch",
    marginTop: 24,
    borderRadius: 14,
    borderWidth: 1.5,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    fontFamily: "Inter_400Regular",
  },
  spacer: { flex: 1 },
  btn: {
    alignSelf: "stretch",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    paddingVertical: 16,
    gap: 8,
  },
  btnText: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
});
