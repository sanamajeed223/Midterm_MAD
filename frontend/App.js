import React, { useState, useEffect, useRef } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Animated,
  Image,
  ImageBackground,
  RefreshControl,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";

const BASE_URL = "http://localhost:3000";
const PLACEHOLDER_IMG = "https://placehold.co/320x220/4B371C/white?text=Caf%C3%A9";
const BACKGROUND_IMG = "https://i.ytimg.com/vi/DyJTVkRP1vY/maxresdefault.jpg";

const StockBadge = ({ inStock }) => (
  <View
    style={[
      styles.stockBadge,
      { backgroundColor: inStock ? styles.stockInStockBg.backgroundColor : styles.stockOutOfStockBg.backgroundColor },
    ]}
  >
    <Text
      style={[
        styles.stockText,
        { color: inStock ? styles.stockInStockText.color : styles.stockOutOfStockText.color },
      ]}
    >
      {inStock ? "In Stock" : "Out of Stock"}
    </Text>
  </View>
);

export default function App() {
  const [tab, setTab] = useState("menu");
  const [menu, setMenu] = useState([]);
  const [randomItem, setRandomItem] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const listFadeAnim = useRef(new Animated.Value(0)).current;
  const randomFadeAnim = useRef(new Animated.Value(0)).current;
  const randomScaleAnim = useRef(new Animated.Value(0.95)).current;

  async function fetchMenu() {
    setLoading(true);
    setError("");
    setMenu([]);
    try {
      const res = await fetch(`${BASE_URL}/menu`);
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        throw new Error(json.error || `Failed to load menu (Status: ${res.status})`);
      }
      const json = await res.json();
      setMenu(json.items || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function fetchRandom() {
    setLoading(true);
    setError("");
    setRandomItem(null);
    try {
      const res = await fetch(`${BASE_URL}/menu/random`);
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        throw new Error(json.error || `Failed to load random item (Status: ${res.status})`);
      }
      const json = await res.json();
      setRandomItem(json);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (tab === "menu") {
      fetchMenu();
    } else {
      fetchRandom();
    }
  }, [tab]);

  useEffect(() => {
    if (menu.length > 0) {
      listFadeAnim.setValue(0);
      Animated.timing(listFadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }).start();
    }
  }, [menu]);

  useEffect(() => {
    if (randomItem) {
      randomFadeAnim.setValue(0);
      randomScaleAnim.setValue(0.95);
      Animated.parallel([
        Animated.timing(randomFadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.spring(randomScaleAnim, {
          toValue: 1,
          friction: 4,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [randomItem]);

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <Image
        source={{ uri: item.image || PLACEHOLDER_IMG }}
        style={styles.image}
      />
      <View style={styles.cardBody}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.category}>{item.category}</Text>
        <View style={styles.cardFooter}>
          <Text style={styles.price}>Rs. {item.price.toFixed(2)}</Text>
          <StockBadge inStock={item.inStock} />
        </View>
      </View>
    </View>
  );

  const renderContent = () => {
    if (loading) {
      return (
        <View style={styles.centeredContainer}>
          <ActivityIndicator size="large" color={styles.primaryColor.color} />
        </View>
      );
    }

    if (error) {
      return (
        <View style={styles.centeredContainer}>
          <Text style={styles.error}>{error}</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={tab === "menu" ? fetchMenu : fetchRandom}
          >
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      );
    }

    if (tab === "menu") {
      return (
        <Animated.View style={{ opacity: listFadeAnim, flex: 1 }}>
          <FlatList
            data={menu}
            keyExtractor={(item) => item._id}
            renderItem={renderItem}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl refreshing={loading} onRefresh={fetchMenu} />
            }
            ListEmptyComponent={() => (
              !loading && <Text style={styles.emptyText}>No menu items found.</Text>
            )}
          />
        </Animated.View>
      );
    }

    if (tab === "random" && randomItem) {
      return (
        <View style={styles.centeredContainer}>
          <Animated.View
            style={[
              styles.randomCard,
              {
                opacity: randomFadeAnim,
                transform: [{ scale: randomScaleAnim }],
              },
            ]}
          >
            <Image
              source={{
                uri: randomItem.image || PLACEHOLDER_IMG,
              }}
              style={styles.randomImage}
            />
            <Text style={styles.randomName}>{randomItem.name}</Text>
            <Text style={styles.randomCategory}>{randomItem.category}</Text>
            <Text style={styles.randomPrice}>
              Rs. {Number(randomItem.price).toFixed(2)}
            </Text>
            <StockBadge inStock={randomItem.inStock} />
          </Animated.View>
          <TouchableOpacity
            style={styles.anotherButton}
            onPress={fetchRandom}
          >
            <Text style={styles.anotherText}>Pick Another</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return null;
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <StatusBar style="dark" />
      <ImageBackground
        source={{ uri: BACKGROUND_IMG }}
        style={styles.container}
        imageStyle={{ opacity: 0.15 }}
      >
        <View style={styles.headerContainer}>
          <Text style={styles.title}>Café Delight</Text>
          <Text style={styles.subtitle}>Your daily dose of happiness ☕</Text>
        </View>

        <View style={styles.tabsContainer}>
          <TouchableOpacity
            style={[styles.tabButton, tab === "menu" && styles.activeTab]}
            onPress={() => setTab("menu")}
          >
            <View style={styles.tabContent}>
              <Ionicons
                name="menu-outline"
                size={20}
                color={tab === "menu" ? "#FFFFFF" : COLORS.TEXT_SECONDARY}
              />
              <Text
                style={[
                  styles.tabLabel,
                  tab === "menu" && styles.activeLabel,
                ]}
              >
                Menu
              </Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabButton, tab === "random" && styles.activeTab]}
            onPress={() => setTab("random")}
          >
            <View style={styles.tabContent}>
              <Ionicons
                name="dice-outline"
                size={20}
                color={tab === "random" ? "#FFFFFF" : COLORS.TEXT_SECONDARY}
              />
              <Text
                style={[
                  styles.tabLabel,
                  tab === "random" && styles.activeLabel,
                ]}
              >
                Random Pick
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {renderContent()}
      </ImageBackground>
    </SafeAreaView>
  );
}

// --- Styles ---
const COLORS = {
  PRIMARY: "#4B371C",
  SECONDARY: "#8B5A2B",
  BACKGROUND: "#F4EDE4",
  CARD: "#FFFFFF",
  TEXT_PRIMARY: "#3A2E2E",
  TEXT_SECONDARY: "#7A6A6A",
  BORDER: "#DCD0C0",
  STOCK_GREEN_BG: "#D4E7D4",
  STOCK_GREEN_TEXT: "#2A6A2A",
  STOCK_RED_BG: "#FAD4D4",
  STOCK_RED_TEXT: "#A82828",
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND,
  },
  headerContainer: {
    paddingHorizontal: 24,
    paddingVertical: 24,
  },
  centeredContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  list: {
    paddingHorizontal: 24,
    paddingBottom: 100,
  },
  title: {
    fontSize: 32,
    fontWeight: "800",
    color: COLORS.TEXT_PRIMARY,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.TEXT_SECONDARY,
    marginTop: 4,
  },
  primaryColor: {
    color: COLORS.PRIMARY,
  },

  // Tabs
  tabsContainer: {
    flexDirection: "row",
    backgroundColor: COLORS.BORDER,
    borderRadius: 100,
    marginHorizontal: 24,
    marginBottom: 16,
    padding: 4,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 100,
    alignItems: "center",
    justifyContent: "center",
  },
  activeTab: {
    backgroundColor: COLORS.PRIMARY,
    shadowColor: COLORS.PRIMARY,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  tabContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  tabLabel: {
    textAlign: "center",
    fontWeight: "600",
    color: COLORS.TEXT_SECONDARY,
    fontSize: 15,
  },
  activeLabel: {
    color: "#FFFFFF",
  },

  // Cards
  card: {
    backgroundColor: COLORS.CARD,
    marginVertical: 12,
    borderRadius: 28,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 5,
    overflow: "hidden",
  },
  image: {
    width: "100%",
    height: 200,
  },
  cardBody: {
    padding: 20,
  },
  name: {
    fontSize: 24,
    fontWeight: "700",
    color: COLORS.TEXT_PRIMARY,
  },
  category: {
    fontSize: 15,
    color: COLORS.TEXT_SECONDARY,
    marginVertical: 6,
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
  },
  price: {
    fontSize: 20,
    fontWeight: "800",
    color: COLORS.PRIMARY,
  },

  // Stock Badge
  stockBadge: {
    borderRadius: 100,
    paddingVertical: 6,
    paddingHorizontal: 14,
  },
  stockText: {
    fontWeight: "600",
    fontSize: 13,
  },
  stockInStockBg: {
    backgroundColor: COLORS.STOCK_GREEN_BG,
  },
  stockInStockText: {
    color: COLORS.STOCK_GREEN_TEXT,
  },
  stockOutOfStockBg: {
    backgroundColor: COLORS.STOCK_RED_BG,
  },
  stockOutOfStockText: {
    color: COLORS.STOCK_RED_TEXT,
  },

  // Random Card
  randomCard: {
    alignItems: "center",
    backgroundColor: COLORS.CARD,
    padding: 28,
    borderRadius: 28,
    width: "90%",
    alignSelf: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 14,
    elevation: 7,
    overflow: "hidden",
  },
  randomImage: {
    width: "100%",
    height: 300,
    borderRadius: 20,
    marginBottom: 20,
  },
  randomName: {
    fontSize: 28,
    fontWeight: "800",
    color: COLORS.TEXT_PRIMARY,
  },
  randomCategory: {
    fontSize: 17,
    color: COLORS.TEXT_SECONDARY,
    marginVertical: 8,
  },
  randomPrice: {
    fontSize: 24,
    color: COLORS.PRIMARY,
    fontWeight: "900",
    marginVertical: 14,
  },

  // Buttons
  retryButton: {
    backgroundColor: COLORS.PRIMARY,
    paddingVertical: 12,
    paddingHorizontal: 28,
    borderRadius: 100,
    marginTop: 20,
  },
  retryText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 16,
  },
  anotherButton: {
    backgroundColor: COLORS.PRIMARY,
    paddingVertical: 12,
    paddingHorizontal: 28,
    borderRadius: 100,
    marginTop: 28,
  },
  anotherText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 16,
  },

  error: {
    color: COLORS.STOCK_RED_TEXT,
    textAlign: "center",
    fontSize: 16,
    fontWeight: "500",
  },
  emptyText: {
    textAlign: "center",
    marginTop: 40,
    fontSize: 16,
    color: COLORS.TEXT_SECONDARY,
  },
});