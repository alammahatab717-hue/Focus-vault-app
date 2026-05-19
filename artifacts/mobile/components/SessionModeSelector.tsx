import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import type { SessionMode } from "@/context/AppContext";

const MODES: {
  key: SessionMode;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  desc: string;
  tokenInfo: string;
  proOnly?: boolean;
}[] = [
  {
    key: "soft",
    label: "Soft",
    icon: "leaf-outline",
    desc: "Exit anytime",
    tokenInfo: "+1 token",
  },
  {
    key: "standard",
    label: "Standard",
    icon: "shield-outline",
    desc: "Exit costs a token",
    tokenInfo: "+2 tokens",
  },
  {
    key: "vault",
    label: "Vault",
    icon: "lock-closed-outline",
    desc: "No early exit",
    tokenInfo: "+3 tokens",
    proOnly: true,
  },
];

interface SessionModeSelectorProps {
  selected: SessionMode;
  onSelect: (mode: SessionMode) => void;
  onVaultLocked?: () => void;
  isPro?: boolean;
}

export function SessionModeSelector({
  selected,
  onSelect,
  onVaultLocked,
  isPro = false,
}: SessionModeSelectorProps) {
  const colors = useColors();

  const modeColor = (mode: SessionMode) => {
    if (mode === "soft") return colors.softMode;
    if (mode === "standard") return colors.standardMode;
    return colors.vaultMode;
  };

  const modeDim = (mode: SessionMode) => {
    if (mode === "soft") return colors.softModeDim;
    if (mode === "standard") return colors.standardModeDim;
    return colors.vaultModeDim;
  };

  return (
    <View style={styles.row}>
      {MODES.map((m) => {
        const isSelected = selected === m.key;
        const locked = m.proOnly && !isPro;
        const color = modeColor(m.key);
        const dim = modeDim(m.key);

        return (
          <TouchableOpacity
            key={m.key}
            style={[
              styles.card,
              {
                backgroundColor: isSelected ? dim : colors.surface,
                borderColor: isSelected ? color : colors.border,
              },
            ]}
            onPress={() => {
              if (locked) {
                onVaultLocked?.();
              } else {
                onSelect(m.key);
              }
            }}
            activeOpacity={0.75}
          >
            <View style={styles.iconRow}>
              <Ionicons
                name={m.icon}
                size={18}
                color={isSelected ? color : colors.textSecondary}
              />
              {locked && (
                <Ionicons
                  name="star"
                  size={10}
                  color={colors.tokenGold}
                  style={styles.lockStar}
                />
              )}
            </View>
            <Text
              style={[
                styles.label,
                { color: isSelected ? color : colors.foreground },
              ]}
            >
              {m.label}
            </Text>
            <Text style={[styles.tokenInfo, { color: isSelected ? color : colors.textTertiary }]}>
              {m.tokenInfo}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: 10,
  },
  card: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
    alignItems: "center",
    gap: 4,
  },
  iconRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  lockStar: {
    marginLeft: 2,
    marginTop: -4,
  },
  label: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  tokenInfo: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
  },
});
