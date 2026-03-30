import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Platform,
  Switch,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { useTheme } from "@/context/ThemeContext";
import { useAppContext, AppEntry, shouldLockByDefault } from "@/context/AppContext";
import { APP_CATALOG, CatalogApp } from "@/constants/appCatalog";

interface AppLibraryModalProps {
  visible: boolean;
  onClose: () => void;
}

const CATEGORIES = ["all", "social", "entertainment", "games", "productivity", "other"] as const;

export function AppLibraryModal({ visible, onClose }: AppLibraryModalProps) {
  const { isDark } = useTheme();
  const colors = Colors[isDark ? "dark" : "light"];
  const insets = useSafeAreaInsets();
  const { apps, addApp, removeApp, updateApp, hapticEnabled } = useAppContext();

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const monitoredIds = useMemo(() => new Set(apps.map((a) => a.id)), [apps]);

  const filteredCatalog = useMemo(() => {
    return APP_CATALOG.filter((app) => {
      const matchCat = selectedCategory === "all" || app.category === selectedCategory;
      const matchSearch = app.name.toLowerCase().includes(search.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [search, selectedCategory]);

  const monitoredCount = apps.length;

  const doHaptic = () => {
    if (hapticEnabled) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleToggle = (catalogApp: CatalogApp, isCurrentlyMonitored: boolean) => {
    doHaptic();
    if (isCurrentlyMonitored) {
      removeApp(catalogApp.id);
    } else {
      const newApp: AppEntry = {
        id: catalogApp.id,
        name: catalogApp.name,
        category: catalogApp.category,
        icon: catalogApp.icon,
        color: catalogApp.color,
        dailyLimitMinutes: catalogApp.defaultLimit,
        isTracking: true,
        isLockedAtBedtime: shouldLockByDefault(catalogApp.category),
      };
      addApp(newApp);
    }
  };

  const handleClose = () => {
    setSearch("");
    setSelectedCategory("all");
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
          <View>
            <Text style={[styles.title, { color: colors.text }]}>App Library</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {monitoredCount} app{monitoredCount !== 1 ? "s" : ""} monitored
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.closeBtn, { backgroundColor: isDark ? "#1A2236" : "#F1F5F9" }]}
            onPress={handleClose}
          >
            <Feather name="x" size={20} color={colors.text} />
          </TouchableOpacity>
        </View>

        <View style={[styles.searchBar, { backgroundColor: isDark ? "#1A2236" : "#F1F5F9" }]}>
          <Feather name="search" size={16} color={colors.textMuted} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Search apps..."
            placeholderTextColor={colors.textMuted}
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch("")}>
              <Feather name="x" size={16} color={colors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categories}
          contentContainerStyle={styles.categoriesContent}
        >
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[
                styles.catChip,
                {
                  backgroundColor:
                    selectedCategory === cat ? colors.tint : (isDark ? "#1A2236" : "#F1F5F9"),
                },
              ]}
              onPress={() => setSelectedCategory(cat)}
            >
              <Text
                style={[
                  styles.catChipText,
                  {
                    color: selectedCategory === cat ? "white" : colors.textSecondary,
                  },
                ]}
              >
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <ScrollView
          style={styles.list}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 30) },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {filteredCatalog.length === 0 ? (
            <View style={styles.emptyState}>
              <Feather name="search" size={32} color={colors.textMuted} />
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                No apps found matching "{search}"
              </Text>
            </View>
          ) : (
            filteredCatalog.map((catalogApp) => {
              const isMonitored = monitoredIds.has(catalogApp.id);
              return (
                <TouchableOpacity
                  key={catalogApp.id}
                  style={[
                    styles.appRow,
                    {
                      backgroundColor: isMonitored
                        ? (isDark ? "#151B2B" : "#FFFFFF")
                        : (isDark ? "#0F1520" : "#F8FAFC"),
                      borderColor: isMonitored ? catalogApp.color + "30" : "transparent",
                    },
                  ]}
                  onPress={() => handleToggle(catalogApp, isMonitored)}
                  activeOpacity={0.7}
                >
                  <View style={[styles.appIcon, { backgroundColor: catalogApp.color + "14" }]}>
                    <Feather name={catalogApp.icon as any} size={20} color={catalogApp.color} />
                  </View>
                  <View style={styles.appInfo}>
                    <Text style={[styles.appName, { color: colors.text }]}>
                      {catalogApp.name}
                    </Text>
                    <Text style={[styles.appCategory, { color: colors.textMuted }]}>
                      {catalogApp.category.charAt(0).toUpperCase() + catalogApp.category.slice(1)}
                      {isMonitored ? ` · ${catalogApp.defaultLimit}m limit` : ""}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.toggleBadge,
                      {
                        backgroundColor: isMonitored ? catalogApp.color : (isDark ? "#1E293B" : "#E2E8F0"),
                      },
                    ]}
                  >
                    <Feather
                      name={isMonitored ? "check" : "plus"}
                      size={14}
                      color={isMonitored ? "white" : colors.textMuted}
                    />
                  </View>
                </TouchableOpacity>
              );
            })
          )}
        </ScrollView>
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
    paddingBottom: 12,
  },
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 26,
  },
  subtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    marginTop: 2,
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 16,
    marginHorizontal: 20,
    marginBottom: 4,
  },
  searchInput: {
    flex: 1,
    fontFamily: "Inter_400Regular",
    fontSize: 15,
  },
  categories: {
    marginTop: 8,
    marginBottom: 6,
    maxHeight: 44,
  },
  categoriesContent: {
    paddingHorizontal: 20,
    gap: 8,
  },
  catChip: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 24,
  },
  catChipText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
  },
  list: {
    flex: 1,
    marginTop: 8,
  },
  listContent: {
    paddingHorizontal: 20,
    gap: 6,
  },
  appRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 16,
    gap: 14,
    borderWidth: 1,
  },
  appIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  appInfo: {
    flex: 1,
    gap: 2,
  },
  appName: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
  },
  appCategory: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
  },
  toggleBadge: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    gap: 12,
  },
  emptyText: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    textAlign: "center",
  },
});
