import React, { useRef, useCallback, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  NativeSyntheticEvent,
  NativeScrollEvent,
  TouchableOpacity,
  Platform,
} from "react-native";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { useTheme } from "@/context/ThemeContext";
import { useAppContext } from "@/context/AppContext";

const ITEM_HEIGHT = 48;
const VISIBLE_ITEMS = 3;
const PICKER_HEIGHT = ITEM_HEIGHT * VISIBLE_ITEMS;

interface WheelColumnProps {
  items: string[];
  selectedIndex: number;
  onSelect: (index: number) => void;
  width: number;
}

function WheelColumn({ items, selectedIndex, onSelect, width }: WheelColumnProps) {
  const { isDark } = useTheme();
  const colors = Colors[isDark ? "dark" : "light"];
  const { hapticEnabled } = useAppContext();
  const scrollRef = useRef<ScrollView>(null);
  const isUserScroll = useRef(false);
  const lastIndex = useRef(selectedIndex);

  useEffect(() => {
    if (!isUserScroll.current && scrollRef.current) {
      scrollRef.current.scrollTo({ y: selectedIndex * ITEM_HEIGHT, animated: false });
    }
  }, [selectedIndex]);

  const handleScrollEnd = useCallback((e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetY = e.nativeEvent.contentOffset.y;
    const index = Math.round(offsetY / ITEM_HEIGHT);
    const clampedIndex = Math.max(0, Math.min(index, items.length - 1));

    if (clampedIndex !== lastIndex.current) {
      lastIndex.current = clampedIndex;
      if (hapticEnabled) Haptics.selectionAsync();
      onSelect(clampedIndex);
    }
    isUserScroll.current = false;
  }, [items.length, onSelect, hapticEnabled]);

  return (
    <View style={[styles.columnContainer, { height: PICKER_HEIGHT, width }]}>
      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM_HEIGHT}
        decelerationRate="fast"
        contentContainerStyle={{
          paddingTop: ITEM_HEIGHT,
          paddingBottom: ITEM_HEIGHT,
        }}
        onScrollBeginDrag={() => { isUserScroll.current = true; }}
        onMomentumScrollEnd={handleScrollEnd}
        onScrollEndDrag={(e) => {
          if (Platform.OS === "web") {
            handleScrollEnd(e);
          }
        }}
        scrollEventThrottle={16}
      >
        {items.map((item, idx) => {
          const isSelected = idx === selectedIndex;
          return (
            <TouchableOpacity
              key={`${item}-${idx}`}
              style={[styles.wheelItem, { height: ITEM_HEIGHT }]}
              activeOpacity={0.7}
              onPress={() => {
                if (hapticEnabled) Haptics.selectionAsync();
                lastIndex.current = idx;
                onSelect(idx);
                scrollRef.current?.scrollTo({ y: idx * ITEM_HEIGHT, animated: true });
              }}
            >
              <Text
                style={[
                  styles.wheelText,
                  {
                    color: isSelected ? colors.text : colors.textMuted,
                    opacity: isSelected ? 1 : 0.4,
                    fontSize: isSelected ? 22 : 18,
                  },
                ]}
              >
                {item}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

interface ScrollTimePickerProps {
  hour24: number;
  minute: number;
  onChangeHour: (h: number) => void;
  onChangeMinute: (m: number) => void;
  accentColor?: string;
}

const HOURS_12 = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const HOUR_LABELS = HOURS_12.map((h) => String(h).padStart(2, "0"));
const MINUTE_LABELS = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0"));
const AMPM_LABELS = ["AM", "PM"];

export function ScrollTimePicker({
  hour24,
  minute,
  onChangeHour,
  onChangeMinute,
  accentColor = "#6366F1",
}: ScrollTimePickerProps) {
  const { isDark } = useTheme();
  const colors = Colors[isDark ? "dark" : "light"];

  const isPM = hour24 >= 12;
  const hour12 = hour24 === 0 ? 12 : hour24 > 12 ? hour24 - 12 : hour24;
  const hourIndex = HOURS_12.indexOf(hour12);
  const ampmIndex = isPM ? 1 : 0;

  const handleHourSelect = useCallback((index: number) => {
    const newHour12 = HOURS_12[index];
    let newHour24: number;
    if (isPM) {
      newHour24 = newHour12 === 12 ? 12 : newHour12 + 12;
    } else {
      newHour24 = newHour12 === 12 ? 0 : newHour12;
    }
    onChangeHour(newHour24);
  }, [isPM, onChangeHour]);

  const handleMinuteSelect = useCallback((index: number) => {
    onChangeMinute(index);
  }, [onChangeMinute]);

  const handleAmPmSelect = useCallback((index: number) => {
    const newIsPM = index === 1;
    if (newIsPM === isPM) return;
    let newHour24: number;
    if (newIsPM) {
      newHour24 = hour24 < 12 ? hour24 + 12 : hour24;
    } else {
      newHour24 = hour24 >= 12 ? hour24 - 12 : hour24;
    }
    onChangeHour(newHour24);
  }, [isPM, hour24, onChangeHour]);

  return (
    <View style={styles.pickerContainer}>
      <View
        style={[
          styles.selectionHighlight,
          {
            backgroundColor: accentColor + "18",
            borderColor: accentColor + "40",
          },
        ]}
      />
      <View style={styles.wheelsRow}>
        <WheelColumn
          items={HOUR_LABELS}
          selectedIndex={hourIndex}
          onSelect={handleHourSelect}
          width={56}
        />
        <Text style={[styles.colonText, { color: colors.text }]}>:</Text>
        <WheelColumn
          items={MINUTE_LABELS}
          selectedIndex={minute}
          onSelect={handleMinuteSelect}
          width={56}
        />
        <WheelColumn
          items={AMPM_LABELS}
          selectedIndex={ampmIndex}
          onSelect={handleAmPmSelect}
          width={56}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pickerContainer: {
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  selectionHighlight: {
    position: "absolute",
    top: ITEM_HEIGHT,
    left: 8,
    right: 8,
    height: ITEM_HEIGHT,
    borderRadius: 14,
    borderWidth: 1.5,
    zIndex: 0,
  },
  wheelsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    zIndex: 1,
  },
  columnContainer: {
    overflow: "hidden",
  },
  wheelItem: {
    alignItems: "center",
    justifyContent: "center",
  },
  wheelText: {
    fontFamily: "Inter_700Bold",
    textAlign: "center",
  },
  colonText: {
    fontFamily: "Inter_700Bold",
    fontSize: 24,
    marginBottom: 2,
  },
});
