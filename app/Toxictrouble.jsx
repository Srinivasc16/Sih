import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Dimensions,
  Animated,
  StatusBar,
} from "react-native";

const { width, height } = Dimensions.get("window");

// Game levels (square 1024x1024 images)
const LEVELS = [
  {
    id: 1,
    theme: "Ocean",
    image: require("../assets/ocean.png"),
    aspectRatio: 1.0,
    hotspots: [
      {
        x: 0.190,
        y: 0.685,
        radius: 0.1,
        type: "Oil Spill",
        description: "Oil leak from ships polluting the ocean",
      },
      {
        x: 0.705,
        y: 0.692,
        radius: 0.1,
        type: "Plastic Waste",
        description: "Plastic bottles harming marine life",
      },
    ],
    completionImage: require("../assets/oceansaved.png"),
    savedText: "🌊 You saved the Ocean!",
    description: "Find the pollution sources destroying marine life",
  },
  {
    id: 2,
    theme: "City",
    image: require("../assets/city.png"),
    aspectRatio: 1.0,
    hotspots: [
      {
        x: 0.231,
        y: 0.238,
        radius: 0.1,
        type: "Factory Smoke",
        description: "Industrial pollution in the air",
      },
      {
        x: 0.629,
        y: 0.791,
        radius: 0.08,
        type: "Vehicle Emissions",
        description: "Toxic gases from vehicles polluting the air",
      },
      {
        x: 0.165,
        y: 0.892,
        radius: 0.1,
        type: "Litter",
        description: "Garbage polluting the streets",
      },
      {
        x: 0.681,
        y: 0.640,
        radius: 0.05,
        type: "Chemical Waste",
        description: "Waste product from industrial activity containing chemicals",
      },
      {
        x: 0.847,
        y: 0.270,
        radius: 0.08,
        type: "Factory Smoke",
        description: "Industrial pollution in the air",
      },
    ],
    completionImage: require("../assets/citysaved.png"),
    savedText: "🏙️ You saved the City!",
    description: "Locate urban pollution sources affecting city life",
  },
];

export default function ToxicTrouble() {
  const [currentLevel, setCurrentLevel] = useState(0);
  const [foundHotspots, setFoundHotspots] = useState([]);
  const [showCompletion, setShowCompletion] = useState(false);
  const [scrollX, setScrollX] = useState(0);
  const [selectedHotspot, setSelectedHotspot] = useState(null);
  const [hintIndex, setHintIndex] = useState(null);

  // Animations
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const hintOpacity = useRef(new Animated.Value(0)).current;

  const scrollViewRef = useRef(null);
  const imageRef = useRef(null);

  const level = LEVELS[currentLevel];
  const availableHeight = height * 0.65;
  const imageSize = Math.min(width - 20, availableHeight);
  const imageWidth = imageSize;
  const imageHeight = imageSize;

  // Pulse animation for found hotspots
  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.3,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, []);

  // Handle taps
  const handlePress = (e) => {
    const { locationX, locationY } = e.nativeEvent;
    const xPercent = (locationX + scrollX) / imageWidth;
    const yPercent = locationY / imageHeight;

    level.hotspots.forEach((spot, index) => {
      if (foundHotspots.includes(index)) return;
      const dx = Math.abs(spot.x - xPercent);
      const dy = Math.abs(spot.y - yPercent);
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance <= spot.radius) {
        setFoundHotspots((prev) => [...prev, index]);
        setSelectedHotspot({ ...spot, index });
        setTimeout(() => setSelectedHotspot(null), 2000);
      }
    });
  };

  // Completion check
  useEffect(() => {
    if (foundHotspots.length === level.hotspots.length && foundHotspots.length > 0) {
      setTimeout(() => setShowCompletion(true), 1000);
    }
  }, [foundHotspots]);

  // Next level
  const handleNextLevel = () => {
    setShowCompletion(false);
    setFoundHotspots([]);
    setSelectedHotspot(null);
    setHintIndex(null);
    if (currentLevel < LEVELS.length - 1) {
      setCurrentLevel(currentLevel + 1);
    } else {
      alert("🎉 Congratulations! You've cleaned up all environments!");
      setCurrentLevel(0);
    }
  };

  // Show single random hint
  const showHintOnce = () => {
    const unfound = level.hotspots
      .map((spot, index) => ({ spot, index }))
      .filter(({ index }) => !foundHotspots.includes(index));

    if (unfound.length === 0) return;

    const { index } = unfound[Math.floor(Math.random() * unfound.length)];
    setHintIndex(index);

    Animated.timing(hintOpacity, {
      toValue: 0.5,
      duration: 300,
      useNativeDriver: true,
    }).start();

    setTimeout(() => {
      Animated.timing(hintOpacity, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start(() => setHintIndex(null));
    }, 1500);
  };

  const resetLevel = () => {
    setFoundHotspots([]);
    setSelectedHotspot(null);
    setHintIndex(null);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1a472a" />

      {/* Header */}
      <View style={styles.headerContainer}>
        <Text style={styles.gameTitle}>🌍 Toxic Trouble</Text>
        <Text style={styles.levelTitle}>{level.theme} Level</Text>
        <Text style={styles.levelDescription}>{level.description}</Text>
      </View>

      {/* Game Area */}
      <View style={styles.gameContainer}>
        <ScrollView
          ref={scrollViewRef}
          horizontal={imageWidth > width - 20}
          style={styles.scroll}
          contentContainerStyle={{
            width: Math.max(imageWidth, width - 20),
            justifyContent: "center",
            alignItems: "center",
          }}
          onScroll={(e) => setScrollX(e.nativeEvent.contentOffset.x)}
          scrollEventThrottle={16}
          showsHorizontalScrollIndicator={false}
          bounces={false}
        >
          <TouchableOpacity
            activeOpacity={1}
            style={[styles.imageContainer, { width: imageWidth, height: imageHeight }]}
            onPress={handlePress}
          >
            <Image
              ref={imageRef}
              source={level.image}
              style={[styles.gameImage, { width: imageWidth, height: imageHeight }]}
            />

            {/* Found Hotspots */}
            {foundHotspots.map((hotspotIndex) => {
              const hotspot = level.hotspots[hotspotIndex];
              const radiusPx = hotspot.radius * imageWidth;

              return (
                <Animated.View
                  key={`found-${hotspotIndex}`}
                  style={[
                    styles.foundHotspot,
                    {
                      left: hotspot.x * imageWidth - radiusPx,
                      top: hotspot.y * imageHeight - radiusPx,
                      width: radiusPx * 2,
                      height: radiusPx * 2,
                      borderRadius: radiusPx,
                      transform: [{ scale: pulseAnim }],
                    },
                  ]}
                >
                  <Text style={styles.checkmark}>✓</Text>
                </Animated.View>
              );
            })}

            {/* One Hint Hotspot */}
            {hintIndex !== null && !foundHotspots.includes(hintIndex) && (
              <Animated.View
                key={`hint-${hintIndex}`}
                style={[
                  styles.hintHotspot,
                  {
                    left: level.hotspots[hintIndex].x * imageWidth -
                      level.hotspots[hintIndex].radius * imageWidth,
                    top: level.hotspots[hintIndex].y * imageHeight -
                      level.hotspots[hintIndex].radius * imageWidth,
                    width: level.hotspots[hintIndex].radius * imageWidth * 2,
                    height: level.hotspots[hintIndex].radius * imageWidth * 2,
                    borderRadius: level.hotspots[hintIndex].radius * imageWidth,
                    opacity: hintOpacity,
                  },
                ]}
              />
            )}
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* Controls */}
      <View style={styles.controlsContainer}>
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                { width: `${(foundHotspots.length / level.hotspots.length) * 100}%` },
              ]}
            />
          </View>
          <Text style={styles.progressText}>
            {foundHotspots.length} / {level.hotspots.length} toxic sources found
          </Text>
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity style={styles.hintButton} onPress={showHintOnce}>
            <Text style={styles.buttonText}>💡 Hint</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.resetButton} onPress={resetLevel}>
            <Text style={styles.buttonText}>🔄 Reset</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Hotspot Info */}
      {selectedHotspot && (
        <View style={styles.hotspotInfo}>
          <Text style={styles.hotspotType}>Found: {selectedHotspot.type}</Text>
          <Text style={styles.hotspotDescription}>{selectedHotspot.description}</Text>
        </View>
      )}

      {/* Completion Modal */}
      <Modal visible={showCompletion} transparent={false} animationType="slide">
        <View style={styles.modalContainer}>
          <Image source={level.completionImage} style={styles.completionImage} />
          <View style={styles.modalOverlay}>
            <Text style={styles.congratsText}>{level.savedText}</Text>
            <Text style={styles.modalSubtext}>
              Great job! You found all {level.hotspots.length} pollution sources.
            </Text>
            <TouchableOpacity style={styles.continueButton} onPress={handleNextLevel}>
              <Text style={styles.continueButtonText}>
                {currentLevel < LEVELS.length - 1 ? "Next Level" : "Play Again"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1,
    backgroundColor: "#FDF6E3", },
  headerContainer: {
    backgroundColor: "#FDF6E3",
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    alignItems: "center",
  },
  gameTitle: {
     fontSize: 28,
     fontWeight: "bold",
     color: "#000",
     marginBottom: 5
  },
  levelTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#000",
    marginBottom: 5
  },
  levelDescription: {
    fontSize: 14,
    color: "#000",
    textAlign: "center"
  },
  gameContainer: {
    flex: 1,
    backgroundColor: "#FDF6E3",
    marginHorizontal: 10,
    marginTop: 10,
    borderRadius: 15,
    overflow: "hidden",
  },
  scroll: { flex: 1 },
  imageContainer: { justifyContent: "center", alignItems: "center", position: "relative" },
  gameImage: { resizeMode: "contain", borderRadius: 10 },
  foundHotspot: {
    position: "absolute",
    backgroundColor: "rgba(76, 175, 80, 0.8)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#4caf50",
  },
  hintHotspot: {
    position: "absolute",
    backgroundColor: "rgba(255, 193, 7, 0.6)",
    borderWidth: 2,
    borderColor: "#ffc107",
    borderStyle: "dashed",
  },
  checkmark: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  controlsContainer: {
    backgroundColor: "#FDF6E3",
    margin: 10,
    borderRadius: 15,
    padding: 15,
  },
  progressContainer: { marginBottom: 15 },
  progressBar: { height: 8, backgroundColor: "#e0e0e0", borderRadius: 4, marginBottom: 8 },
  progressFill: { height: "100%", backgroundColor: "#4caf50", borderRadius: 4 },
  progressText: { fontSize: 14, fontWeight: "600", color: "#2d5a3d", textAlign: "center" },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    backgroundColor: "#FDF6E3",
  },
  hintButton: {
    backgroundColor: "#ff9800",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 25,
    minWidth: 100,
    alignItems: "center",
  },
  resetButton: {
    backgroundColor: "#9e9e9e",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 25,
    minWidth: 100,
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontWeight: "bold", fontSize: 14 },
  hotspotInfo: {
    position: "absolute",
    bottom: 120,
    left: 20,
    right: 20,
    backgroundColor: "rgba(0,0,0,0.8)",
    padding: 15,
    borderRadius: 10,
  },
  hotspotType: { color: "#fff", fontSize: 16, fontWeight: "bold", marginBottom: 5 },
  hotspotDescription: { color: "#e0e0e0", fontSize: 14 },
  modalContainer: { flex: 1 },
  completionImage: { width: "100%", height: "100%", resizeMode: "cover" },
  modalOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  congratsText: { color: "#fff", fontSize: 32, fontWeight: "bold", textAlign: "center" },
  modalSubtext: { color: "#e0e0e0", fontSize: 16, textAlign: "center", marginBottom: 30 },
  continueButton: {
    backgroundColor: "#4caf50",
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 30,
    elevation: 5,
  },
  continueButtonText: { color: "#fff", fontSize: 18, fontWeight: "bold" },
});
