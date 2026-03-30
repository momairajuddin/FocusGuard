import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  TextInput,
  Alert,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { useTheme } from "@/context/ThemeContext";
import { useAppContext } from "@/context/AppContext";
import { AppCard } from "@/components/AppCard";
import { ManageLimitsModal } from "@/components/ManageLimitsModal";
import { AppLibraryModal } from "@/components/AppLibraryModal";
import { router } from "expo-router";

const CATEGORIES = ["all", "social", "entertainment", "games", "productivity", "other"] as const;

export default function AppsScreen() {
  const { isDark } = useTheme();
  const colors = Colors[isDark ? "dark" : "light"];
  const insets = useSafeAreaInsets();
  const { apps, updateApp, removeApp, hapticEnabled } = useAppContext();

  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [showTrackedOnly, setShowTrackedOnly] = useState(false);
  const [showLimitsModal, setShowLimitsModal] = useState(false);
  const [showLibraryModal, setShowLibraryModal] = useState(false);

  const handleRemoveApp = (appId: string, appName: string) => {
    if (hapticEnabled) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert(
      "Remove App",
      `Stop monitoring "${appName}"? You can add it back from the App Library anytime.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: () => removeApp(appId),
        },
      ],
    );
  };

  const filtered = apps.filter((app) => {
    const matchCat = selectedCategory === "all" || app.category === selectedCategory;
    const matchSearch = app.name.toLowerCase().includes(search.toLowerCase());
    const matchTracked = !showTrackedOnly || app.isTracking;
    return matchCat && matchSearch && matchTracked;
  });

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + (Platform.OS === "web" ? 67 : 16),
            backgroundColor: colors.background,
          },
        ]}
      >
        <Text style={[styles.title, { color: colors.text }]}>My Apps</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={[
              styles.actionBtn,
              { backgroundColor: colors.success + "12" },
            ]}
            onPress={() => setShowLibraryModal(true)}
          >
            <Feather name="grid" size={15} color={colors.success} />
            <Text style={[styles.actionBtnText, { color: colors.success }]}>
              Browse
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.actionBtn,
              { backgroundColor: colors.tint + "12" },
            ]}
            onPress={() => setShowLimitsModal(true)}
          >
            <Feather name="clock" size={15} color={colors.tint} />
            <Text style={[styles.actionBtnText, { color: colors.tint }]}>
              Limits
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.actionBtn,
              {
                backgroundColor: showTrackedOnly ? colors.tint + "12" : colors.inputBackground,
              },
            ]}
            onPress={() => setShowTrackedOnly(!showTrackedOnly)}
          >
            <Feather
              name="activity"
              size={15}
              color={showTrackedOnly ? colors.tint : colors.textSecondary}
            />
            <Text
              style={[
                styles.actionBtnText,
                { color: showTrackedOnly ? colors.tint : colors.textSecondary },
              ]}
            >
              Tracked
            </Text>
          </TouchableOpacity>
        </View>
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
          { paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 90) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {filtered.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={[styles.emptyIcon, { backgroundColor: colors.inputBackground }]}>
              <Feather name="smartphone" size={32} color={colors.textMuted} />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              {apps.length === 0 ? "No apps monitored" : "No apps found"}
            </Text>
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              {apps.length === 0
                ? "Browse the app library to select which apps to monitor"
                : "Try adjusting your search or filters"}
            </Text>
            {apps.length === 0 && (
              <TouchableOpacity
                style={[styles.browseBtn, { backgroundColor: colors.tint }]}
                onPress={() => setShowLibraryModal(true)}
              >
                <Feather name="grid" size={16} color="white" />
                <Text style={styles.browseBtnText}>Browse Apps</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          filtered.map((app) => (
            <AppCard
              key={app.id}
              app={app}
              onPress={() => router.push(`/app/${app.id}`)}
              onRemove={() => handleRemoveApp(app.id, app.name)}
            />
          ))
        )}
      </ScrollView>

      <ManageLimitsModal
        visible={showLimitsModal}
        onClose={() => setShowLimitsModal(false)}
        apps={apps}
        onUpdateApp={updateApp}
      />
      <AppLibraryModal
        visible={showLibraryModal}
        onClose={() => setShowLibraryModal(false)}
      />
    </View>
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
    paddingBottom: 14,
  },
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 28,
  },
  headerActions: {
    flexDirection: "row",
    gap: 8,
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 24,
  },
  actionBtnText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 16,
    marginHorizontal: 20,
    marginTop: 4,
    marginBottom: 4,
  },
  searchInput: {
    flex: 1,
    fontFamily: "Inter_400Regular",
    fontSize: 15,
  },
  categories: {
    marginTop: 8,
    marginBottom: 4,
    maxHeight: 36,
  },
  categoriesContent: {
    paddingHorizontal: 20,
    gap: 6,
  },
  catChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
  },
  catChipText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
  },
  list: {
    flex: 1,
    marginTop: 12,
  },
  listContent: {
    paddingHorizontal: 20,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    gap: 12,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  emptyTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 17,
  },
  emptyText: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    textAlign: "center",
  },
  browseBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 16,
    marginTop: 8,
  },
  browseBtnText: {
    fontFamily: "Inter_700Bold",
    fontSize: 15,
    color: "white",
  },
});
