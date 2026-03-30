import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  Platform,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import { useTheme } from "@/context/ThemeContext";
import { AppEntry } from "@/context/AppContext";

const LIMIT_PRESETS = [0, 15, 30, 45, 60, 90, 120];

interface ManageLimitsModalProps {
  visible: boolean;
  onClose: () => void;
  apps: AppEntry[];
  onUpdateApp: (id: string, updates: Partial<AppEntry>) => void;
}

export function ManageLimitsModal({
  visible,
  onClose,
  apps,
  onUpdateApp,
}: ManageLimitsModalProps) {
  const { isDark } = useTheme();
  const colors = Colors[isDark ? "dark" : "light"];
  const insets = useSafeAreaInsets();
  const [expandedApp, setExpandedApp] = useState<string | null>(null);

  const limitableApps = apps.filter(
    (a) => a.category !== "productivity" && a.category !== "other"
  );

  const toggleLimit = (app: AppEntry) => {
    if (app.dailyLimitMinutes > 0) {
      onUpdateApp(app.id, { dailyLimitMinutes: 0 });
    } else {
      onUpdateApp(app.id, { dailyLimitMinutes: 60 });
      setExpandedApp(app.id);
    }
  };

  const setLimit = (appId: string, minutes: number) => {
    onUpdateApp(appId, { dailyLimitMinutes: minutes });
    if (minutes === 0) setExpandedApp(null);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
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
          <Text style={[styles.title, { color: colors.text }]}>
            Manage Limits
          </Text>
          <TouchableOpacity
            style={[styles.closeBtn, { backgroundColor: isDark ? "#1A2236" : "#F1F5F9" }]}
            onPress={onClose}
          >
            <Feather name="x" size={20} color={colors.text} />
          </TouchableOpacity>
        </View>

        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Select which apps you want to set daily time limits on.
        </Text>

        <ScrollView
          style={styles.list}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: insets.bottom + 30 },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {limitableApps.map((app) => {
            const hasLimit = app.dailyLimitMinutes > 0;
            const isExpanded = expandedApp === app.id;

            return (
              <View key={app.id}>
                <TouchableOpacity
                  style={[
                    styles.appRow,
                    {
                      backgroundColor: isDark ? "#151B2B" : "#FFFFFF",
                    },
                  ]}
                  onPress={() => toggleLimit(app)}
                  activeOpacity={0.7}
                >
                  <View style={[styles.appIcon, { backgroundColor: app.color + "14" }]}>
                    <Feather name={app.icon as any} size={18} color={app.color} />
                  </View>
                  <View style={styles.appInfo}>
                    <Text style={[styles.appName, { color: colors.text }]}>
                      {app.name}
                    </Text>
                    <Text style={[styles.appCategory, { color: colors.textMuted }]}>
                      {app.category.charAt(0).toUpperCase() + app.category.slice(1)}
                    </Text>
                  </View>
                  {hasLimit ? (
                    <TouchableOpacity
                      style={styles.limitBadgeWrap}
                      onPress={() =>
                        setExpandedApp(isExpanded ? null : app.id)
                      }
                    >
                      <View style={[styles.limitBadge, { backgroundColor: app.color + "14" }]}>
                        <Text style={[styles.limitBadgeText, { color: app.color }]}>
                          {app.dailyLimitMinutes}m
                        </Text>
                        <Feather
                          name={isExpanded ? "chevron-up" : "chevron-down"}
                          size={14}
                          color={app.color}
                        />
                      </View>
                    </TouchableOpacity>
                  ) : (
                    <View style={[styles.toggleOff, { backgroundColor: isDark ? "#1E293B" : "#F1F5F9" }]}>
                      <Text style={[styles.toggleOffText, { color: colors.textMuted }]}>
                        No limit
                      </Text>
                    </View>
                  )}
                  <View
                    style={[
                      styles.checkCircle,
                      {
                        backgroundColor: hasLimit ? app.color : "transparent",
                        borderColor: hasLimit ? app.color : colors.cardBorder,
                      },
                    ]}
                  >
                    {hasLimit && <Feather name="check" size={14} color="white" />}
                  </View>
                </TouchableOpacity>

                {hasLimit && isExpanded && (
                  <View
                    style={[
                      styles.presetsRow,
                      { backgroundColor: isDark ? "#1A2236" : "#F8FAFC" },
                    ]}
                  >
                    <Text style={[styles.presetsLabel, { color: colors.textSecondary }]}>
                      Daily limit:
                    </Text>
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={styles.presetsScroll}
                    >
                      {LIMIT_PRESETS.filter((m) => m > 0).map((mins) => (
                        <TouchableOpacity
                          key={mins}
                          style={[
                            styles.presetChip,
                            {
                              backgroundColor:
                                app.dailyLimitMinutes === mins
                                  ? app.color
                                  : (isDark ? "#151B2B" : "#FFFFFF"),
                            },
                          ]}
                          onPress={() => setLimit(app.id, mins)}
                        >
                          <Text
                            style={[
                              styles.presetChipText,
                              {
                                color:
                                  app.dailyLimitMinutes === mins
                                    ? "white"
                                    : colors.text,
                              },
                            ]}
                          >
                            {mins >= 60
                              ? `${mins / 60}h`
                              : `${mins}m`}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </View>
                )}
              </View>
            );
          })}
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
            style={[styles.doneBtn, { backgroundColor: colors.tint }]}
            onPress={onClose}
          >
            <Text style={styles.doneBtnText}>Done</Text>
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
  subtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    paddingHorizontal: 20,
    marginBottom: 18,
    marginTop: 6,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 20,
    gap: 10,
  },
  appRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 18,
    gap: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 1,
  },
  appIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  appInfo: {
    flex: 1,
    gap: 3,
  },
  appName: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
  },
  appCategory: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
  },
  limitBadgeWrap: {
    marginRight: 4,
  },
  limitBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
  },
  limitBadgeText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
  },
  toggleOff: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    marginRight: 4,
  },
  toggleOffText: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
  },
  checkCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  presetsRow: {
    marginTop: -6,
    marginBottom: 4,
    marginHorizontal: 4,
    padding: 14,
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
  },
  presetsLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    marginBottom: 10,
  },
  presetsScroll: {
    gap: 8,
  },
  presetChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  presetChipText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 14,
    borderTopWidth: 1,
  },
  doneBtn: {
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
  },
  doneBtnText: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
    color: "white",
  },
});
