import React from "react";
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
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useAppContext } from "@/context/AppContext";

const PLANS = [
  {
    tier: "plus" as const,
    name: "Vault Plus",
    price: "$4.99/mo",
    color: "#6E5EFF",
    features: [
      "All 3 session modes",
      "Unlimited sessions",
      "Advanced insights",
      "Weekly stats & trends",
    ],
  },
  {
    tier: "pro" as const,
    name: "Vault Pro",
    price: "$9.99/mo",
    color: "#FF7038",
    badge: "Most Popular",
    features: [
      "Everything in Plus",
      "Vault Mode (no-escape sessions)",
      "Priority support",
      "Early access to new features",
    ],
  },
];

export default function PaywallScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { profile, updateProfile } = useAppContext();

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;

  const handleUpgrade = async (tier: "plus" | "pro") => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    updateProfile({ tier });
    router.back();
  };

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: topPad + 16, paddingBottom: botPad + 24 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Close */}
      <TouchableOpacity
        style={styles.closeBtn}
        onPress={() => router.back()}
      >
        <Ionicons name="close" size={22} color={colors.textSecondary} />
      </TouchableOpacity>

      {/* Header */}
      <View style={styles.header}>
        <View style={[styles.iconWrap, { backgroundColor: colors.primaryDim }]}>
          <Ionicons name="lock-open" size={36} color={colors.primary} />
        </View>
        <Text style={[styles.title, { color: colors.foreground }]}>
          focus deeper
        </Text>
        <Text style={[styles.sub, { color: colors.textSecondary }]}>
          Unlock every mode, deeper insights, and the full commitment experience.
        </Text>
      </View>

      {/* Plans */}
      {PLANS.map((plan) => {
        const isOwned = profile.tier === plan.tier;
        const isHigher = plan.tier === "pro" && profile.tier === "plus";

        return (
          <View key={plan.tier}>
            {plan.badge && (
              <View style={[styles.popularBadge, { backgroundColor: plan.color }]}>
                <Text style={styles.popularText}>{plan.badge}</Text>
              </View>
            )}
            <LinearGradient
              colors={[plan.color + "18", plan.color + "08"]}
              style={[styles.planCard, { borderColor: plan.color }]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <View style={styles.planHeader}>
                <View>
                  <Text style={[styles.planName, { color: colors.foreground }]}>
                    {plan.name}
                  </Text>
                  <Text style={[styles.planPrice, { color: plan.color }]}>
                    {plan.price}
                  </Text>
                </View>
                {isOwned && (
                  <View style={[styles.ownedBadge, { backgroundColor: plan.color + "22", borderColor: plan.color }]}>
                    <Ionicons name="checkmark" size={12} color={plan.color} />
                    <Text style={[styles.ownedText, { color: plan.color }]}>Active</Text>
                  </View>
                )}
              </View>

              <View style={styles.featureList}>
                {plan.features.map((f) => (
                  <View key={f} style={styles.featureRow}>
                    <Ionicons name="checkmark-circle" size={16} color={plan.color} />
                    <Text style={[styles.featureText, { color: colors.foreground }]}>
                      {f}
                    </Text>
                  </View>
                ))}
              </View>

              {!isOwned && (
                <TouchableOpacity
                  style={[styles.planBtn, { backgroundColor: plan.color }]}
                  onPress={() => handleUpgrade(plan.tier)}
                  activeOpacity={0.85}
                >
                  <Text style={styles.planBtnText}>
                    {isHigher ? "Upgrade to Pro" : `Get ${plan.name}`}
                  </Text>
                </TouchableOpacity>
              )}
            </LinearGradient>
          </View>
        );
      })}

      {/* Note */}
      <Text style={[styles.note, { color: colors.textTertiary }]}>
        Payments are processed securely. Cancel anytime.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 20, gap: 16 },
  closeBtn: { alignSelf: "flex-end", padding: 4 },
  header: { alignItems: "center", gap: 12, marginBottom: 8 },
  iconWrap: {
    width: 72,
    height: 72,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontSize: 26, fontFamily: "Inter_700Bold", letterSpacing: -0.5 },
  sub: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 20,
  },
  popularBadge: {
    alignSelf: "flex-start",
    marginLeft: 16,
    marginBottom: -12,
    zIndex: 1,
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  popularText: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
  },
  planCard: {
    borderRadius: 20,
    borderWidth: 1.5,
    padding: 18,
    gap: 14,
  },
  planHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  planName: { fontSize: 18, fontFamily: "Inter_700Bold" },
  planPrice: { fontSize: 14, fontFamily: "Inter_500Medium", marginTop: 3 },
  ownedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  ownedText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  featureList: { gap: 8 },
  featureRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  featureText: { fontSize: 14, fontFamily: "Inter_400Regular" },
  planBtn: {
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 2,
  },
  planBtnText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    color: "#FFFFFF",
  },
  note: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
});
