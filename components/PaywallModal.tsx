import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Platform,
  ActivityIndicator,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import Colors from "@/constants/colors";
import { useTheme } from "@/context/ThemeContext";
import { useSubscription } from "@/lib/revenuecat";

interface PaywallModalProps {
  visible: boolean;
  onClose: () => void;
}

export function PaywallModal({ visible, onClose }: PaywallModalProps) {
  const { isDark } = useTheme();
  const colors = Colors[isDark ? "dark" : "light"];
  const { offerings, purchase, restore, isPurchasing, isRestoring } = useSubscription();
  const [error, setError] = useState<string | null>(null);

  const currentOffering = offerings?.current;
  const packageToPurchase = currentOffering?.availablePackages[0];
  const price = packageToPurchase?.product.priceString || "$4.99/mo";

  const canPurchase = !!packageToPurchase;

  const handlePurchase = async () => {
    if (!packageToPurchase) {
      setError("Subscription not available yet. Please try again later.");
      return;
    }
    setError(null);
    try {
      await purchase(packageToPurchase);
      onClose();
    } catch (e: any) {
      if (e?.userCancelled) return;
      setError("Purchase failed. Please try again.");
    }
  };

  const handleRestore = async () => {
    setError(null);
    try {
      await restore();
      onClose();
    } catch {
      setError("Could not restore purchases.");
    }
  };

  const features = [
    { icon: "bar-chart-2" as const, title: "Detailed Reports", desc: "Weekly & daily usage breakdowns" },
    { icon: "award" as const, title: "Focus Achievements", desc: "Unlock badges & gamify your journey" },
    { icon: "droplet" as const, title: "Custom Accent Colors", desc: "Personalize your app's look" },
    { icon: "zap" as const, title: "Daily Challenges", desc: "Fun daily goals to stay focused" },
    { icon: "download" as const, title: "Data Export", desc: "Share & save your usage reports" },
  ];

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={[styles.overlay, { backgroundColor: isDark ? "rgba(0,0,0,0.85)" : "rgba(15,23,42,0.6)" }]}>
        <View style={[styles.sheet, { backgroundColor: isDark ? "#151B2B" : "#FFFFFF" }]}>
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Feather name="x" size={22} color={colors.textSecondary} />
          </TouchableOpacity>

          <View style={[styles.badge, { backgroundColor: colors.tint + "14" }]}>
            <Feather name="star" size={18} color={colors.tint} />
          </View>

          <Text style={[styles.title, { color: colors.text }]}>Unlock Premium</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Get detailed reports and insights to take control of your screen time.
          </Text>

          <View style={styles.features}>
            {features.map((f) => (
              <View key={f.title} style={styles.featureRow}>
                <View style={[styles.featureIcon, { backgroundColor: colors.tint + "14" }]}>
                  <Feather name={f.icon} size={16} color={colors.tint} />
                </View>
                <View style={styles.featureText}>
                  <Text style={[styles.featureName, { color: colors.text }]}>{f.title}</Text>
                  <Text style={[styles.featureDesc, { color: colors.textMuted }]}>{f.desc}</Text>
                </View>
              </View>
            ))}
          </View>

          {error && (
            <Text style={[styles.errorText, { color: colors.danger }]}>{error}</Text>
          )}

          <TouchableOpacity
            style={[styles.purchaseBtn, { backgroundColor: colors.tint }]}
            onPress={handlePurchase}
            disabled={isPurchasing}
          >
            {isPurchasing ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.purchaseBtnText}>
                Subscribe for {price}
              </Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.restoreBtn}
            onPress={handleRestore}
            disabled={isRestoring}
          >
            <Text style={[styles.restoreBtnText, { color: colors.textSecondary }]}>
              {isRestoring ? "Restoring..." : "Restore Purchases"}
            </Text>
          </TouchableOpacity>

          <Text style={[styles.legal, { color: colors.textMuted }]}>
            Cancel anytime. Subscription renews monthly.
          </Text>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: Platform.OS === "web" ? 34 : 40,
    alignItems: "center",
  },
  closeBtn: {
    position: "absolute",
    top: 16,
    right: 16,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
    marginTop: 8,
  },
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 24,
    marginBottom: 8,
  },
  subtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 24,
    paddingHorizontal: 12,
  },
  features: {
    width: "100%",
    gap: 16,
    marginBottom: 24,
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  featureIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  featureText: {
    flex: 1,
    gap: 2,
  },
  featureName: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
  },
  featureDesc: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
  },
  errorText: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    marginBottom: 12,
  },
  purchaseBtn: {
    width: "100%",
    height: 54,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  purchaseBtnText: {
    fontFamily: "Inter_700Bold",
    fontSize: 17,
    color: "white",
  },
  restoreBtn: {
    marginTop: 14,
    paddingVertical: 8,
  },
  restoreBtnText: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
  },
  legal: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    textAlign: "center",
    marginTop: 8,
  },
});
