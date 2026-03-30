import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Platform,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { useTheme } from "@/context/ThemeContext";
import { AppEntry, shouldLockByDefault } from "@/context/AppContext";

const CATEGORIES = ["social", "entertainment", "games", "productivity", "other"] as const;

const ICON_OPTIONS = [
  "instagram", "twitter", "youtube", "video", "tv", "camera",
  "message-circle", "cpu", "globe", "music", "book", "mail",
  "phone", "shopping-bag", "map-pin", "image", "headphones",
  "film", "radio", "cast", "rss", "send", "bookmark", "heart",
] as const;

const COLOR_OPTIONS = [
  "#E1306C", "#1DA1F2", "#FF0000", "#7C3AED", "#E50914",
  "#FF4500", "#10B981", "#F59E0B", "#3B82F6", "#EC4899",
  "#8B5CF6", "#06B6D4", "#84CC16", "#F97316",
] as const;

interface AddAppModalProps {
  visible: boolean;
  onClose: () => void;
  onAdd: (app: AppEntry) => void;
  existingIds: string[];
}

export function AddAppModal({ visible, onClose, onAdd, existingIds }: AddAppModalProps) {
  const { isDark } = useTheme();
  const colors = Colors[isDark ? "dark" : "light"];
  const insets = useSafeAreaInsets();

  const [name, setName] = useState("");
  const [category, setCategory] = useState<typeof CATEGORIES[number]>("social");
  const [icon, setIcon] = useState<string>("globe");
  const [color, setColor] = useState<string>("#3B82F6");
  const [limit, setLimit] = useState("60");

  const resetForm = () => {
    setName("");
    setCategory("social");
    setIcon("globe");
    setColor("#3B82F6");
    setLimit("60");
  };

  const handleAdd = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const id = trimmed.toLowerCase().replace(/[^a-z0-9]/g, "-") + "-" + Date.now();
    if (existingIds.includes(id)) return;

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onAdd({
      id,
      name: trimmed,
      category,
      icon,
      color,
      dailyLimitMinutes: parseInt(limit) || 60,
      isTracking: true,
      isLockedAtBedtime: shouldLockByDefault(category),
    });
    resetForm();
    onClose();
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <View
        style={[
          styles.container,
          {
            backgroundColor: colors.background,
            paddingTop: insets.top + (Platform.OS === "web" ? 20 : 8),
          },
        ]}
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>Add App</Text>
          <TouchableOpacity
            style={[styles.closeBtn, { backgroundColor: isDark ? "#1A2236" : "#F1F5F9" }]}
            onPress={handleClose}
          >
            <Feather name="x" size={20} color={colors.text} />
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.body}
          contentContainerStyle={[styles.bodyContent, { paddingBottom: insets.bottom + 100 }]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={[styles.label, { color: colors.textSecondary }]}>APP NAME</Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: isDark ? "#1A2236" : "#F1F5F9",
                color: colors.text,
              },
            ]}
            placeholder="e.g. WhatsApp, Spotify, Discord..."
            placeholderTextColor={colors.textMuted}
            value={name}
            onChangeText={setName}
            autoFocus
          />

          <Text style={[styles.label, { color: colors.textSecondary }]}>CATEGORY</Text>
          <View style={styles.chipRow}>
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.chip,
                    { backgroundColor: active ? colors.tint : (isDark ? "#1E293B" : "#F1F5F9") },
                  ]}
                  onPress={() => setCategory(cat)}
                >
                  <Text style={[styles.chipText, { color: active ? "white" : colors.textSecondary }]}>
                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={[styles.label, { color: colors.textSecondary }]}>ICON</Text>
          <View style={styles.iconGrid}>
            {ICON_OPTIONS.map((ic) => {
              const active = icon === ic;
              return (
                <TouchableOpacity
                  key={ic}
                  style={[
                    styles.iconCell,
                    {
                      backgroundColor: active ? color + "20" : (isDark ? "#1E293B" : "#F1F5F9"),
                      borderWidth: active ? 2 : 0,
                      borderColor: active ? color : "transparent",
                    },
                  ]}
                  onPress={() => setIcon(ic)}
                >
                  <Feather name={ic as any} size={20} color={active ? color : colors.textSecondary} />
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={[styles.label, { color: colors.textSecondary }]}>COLOR</Text>
          <View style={styles.colorRow}>
            {COLOR_OPTIONS.map((c) => {
              const active = color === c;
              return (
                <TouchableOpacity
                  key={c}
                  style={[
                    styles.colorCell,
                    {
                      backgroundColor: c,
                      borderWidth: active ? 3 : 0,
                      borderColor: active ? (isDark ? "white" : "#0F172A") : "transparent",
                    },
                  ]}
                  onPress={() => setColor(c)}
                >
                  {active && <Feather name="check" size={14} color="white" />}
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={[styles.label, { color: colors.textSecondary }]}>DAILY LIMIT (MINUTES)</Text>
          <View style={styles.chipRow}>
            {[15, 30, 45, 60, 90, 120].map((m) => {
              const active = limit === String(m);
              return (
                <TouchableOpacity
                  key={m}
                  style={[
                    styles.chip,
                    { backgroundColor: active ? colors.tint : (isDark ? "#1E293B" : "#F1F5F9") },
                  ]}
                  onPress={() => setLimit(String(m))}
                >
                  <Text style={[styles.chipText, { color: active ? "white" : colors.textSecondary }]}>
                    {m >= 60 ? `${m / 60}h` : `${m}m`}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.previewCard}>
            <View style={[styles.previewIcon, { backgroundColor: color + "14" }]}>
              <Feather name={icon as any} size={22} color={color} />
            </View>
            <View style={styles.previewInfo}>
              <Text style={[styles.previewName, { color: colors.text }]}>
                {name.trim() || "App Name"}
              </Text>
              <Text style={[styles.previewCategory, { color: colors.textMuted }]}>
                {category.charAt(0).toUpperCase() + category.slice(1)} · {parseInt(limit) || 60}m limit
              </Text>
            </View>
          </View>
        </ScrollView>

        <View
          style={[
            styles.footer,
            {
              backgroundColor: colors.background,
              paddingBottom: insets.bottom + (Platform.OS === "web" ? 16 : 8),
              borderTopColor: colors.separator,
            },
          ]}
        >
          <TouchableOpacity
            style={[
              styles.addBtn,
              {
                backgroundColor: name.trim() ? colors.tint : colors.textMuted,
              },
            ]}
            onPress={handleAdd}
            disabled={!name.trim()}
          >
            <Feather name="plus" size={18} color="white" />
            <Text style={styles.addBtnText}>Add App</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 4,
  },
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 26,
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  body: {
    flex: 1,
  },
  bodyContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    gap: 6,
  },
  label: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
    letterSpacing: 0.5,
    marginTop: 14,
    marginBottom: 8,
  },
  input: {
    fontFamily: "Inter_500Medium",
    fontSize: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 14,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 20,
  },
  chipText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
  },
  iconGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  iconCell: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  colorRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  colorCell: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  previewCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginTop: 20,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(99,102,241,0.2)",
    borderStyle: "dashed",
  },
  previewIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  previewInfo: {
    flex: 1,
    gap: 4,
  },
  previewName: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
  },
  previewCategory: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 14,
    borderTopWidth: 1,
  },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
    borderRadius: 16,
  },
  addBtnText: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
    color: "white",
  },
});
