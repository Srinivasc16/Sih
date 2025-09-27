import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image, Alert, ScrollView } from "react-native";
import { Audio } from "expo-av"; // for sound

// 10 levels with animal names and image paths
const levels = [
  { level: 1, animals: [
      { name: "Grass", img: require("../assets/grass.png") },
      { name: "Rabbit", img: require("../assets/rabbit.png") },
      { name: "Fox", img: require("../assets/fox.png") },
      { name: "Eagle", img: require("../assets/eagle.png") }
    ], time: 50 },
  { level: 2, animals: [
      { name: "Grass", img: require("../assets/grass.png") },
      { name: "Insect", img: require("../assets/insect.png") },
      { name: "Frog", img: require("../assets/frog.png") },
      { name: "Snake", img: require("../assets/snake.png") },
      { name: "Hawk", img: require("../assets/hawk.png") }
    ], time: 60 },
  { level: 3, animals: [
      { name: "Phytoplankton", img: require("../assets/phyto.png") },
      { name: "Small Fish", img: require("../assets/smallfish.png") },
      { name: "Big Fish", img: require("../assets/shark.png") },
      { name: "Seal", img: require("../assets/seal.png") },
      { name: "Polar Bear", img: require("../assets/polar.png") }
    ], time: 60 },
  { level: 4, animals: [
      { name: "Grass", img: require("../assets/grass.png") },
      { name: "Grasshopper", img: require("../assets/grasshop.png") },
      { name: "Frog", img: require("../assets/frog.png") },
      { name: "Snake", img: require("../assets/snake.png") },
      { name: "Eagle", img: require("../assets/eagle.png") }
    ], time: 60 },
  { level: 5, animals: [
      { name: "Algae", img: require("../assets/algae.png") },
      { name: "Zooplankton", img: require("../assets/phyto.png") },
      { name: "Small Fish", img: require("../assets/smallfish.png") },
      { name: "Squid", img: require("../assets/squid.png") },
      { name: "Shark", img: require("../assets/shark.png") }
    ], time: 65 },
  { level: 6, animals: [
      { name: "grass", img: require("../assets/grass.png") },
      { name: "Caterpillar", img: require("../assets/caterpiller.png") },
      { name: "Bird", img: require("../assets/bird.png") },
      { name: "Snake", img: require("../assets/snake.png") },
      { name: "Hawk", img: require("../assets/hawk.png") },
      { name: "Lion", img: require("../assets/lion.png") }
    ], time: 65 }
];

// Function to shuffle array
const shuffleArray = (array) => {
  let newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

export default function FoodChainGame() {
  const [currentLevel, setCurrentLevel] = useState(0);
  const [timer, setTimer] = useState(levels[0].time);
  const [score, setScore] = useState(0);
  const [selectedAnimals, setSelectedAnimals] = useState([]);
  const [shuffledAnimals, setShuffledAnimals] = useState(shuffleArray(levels[0].animals));
  const [startTime, setStartTime] = useState(Date.now());

  // Play sound helper
  const playSound = async (type) => {
    let soundFile;
    switch (type) {
      case "tap":
        soundFile = require("../assets/tap.mp3");
        break;
      case "success":
        soundFile = require("../assets/success.mp3");
        break;
      case "error":
        soundFile = require("../assets/error.mp3");
        break;
      case "timeout":
        soundFile = require("../assets/timeout.mp3");
        break;
      default:
        return;
    }
    const { sound } = await Audio.Sound.createAsync(soundFile);
    await sound.playAsync();
  };

  useEffect(() => {
    setShuffledAnimals(shuffleArray(levels[currentLevel].animals));
    setSelectedAnimals([]);
    setStartTime(Date.now());
    setTimer(levels[currentLevel].time);

    const interval = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 0) {
          clearInterval(interval);
          playSound("timeout");
          Alert.alert("Time's up!", "You ran out of time.");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [currentLevel]);

  const handleAnimalTap = (animalName) => {
    if (!selectedAnimals.includes(animalName)) {
      setSelectedAnimals([...selectedAnimals, animalName]);
      playSound("tap");
    }
  };

  const handleSubmit = () => {
    const correctOrder = levels[currentLevel].animals.map((a) => a.name);

    if (selectedAnimals.length !== correctOrder.length) {
      Alert.alert("Incomplete!", "Please select all animals in the food chain.");
      return;
    }

    let isCorrect = true;
    for (let i = 0; i < correctOrder.length; i++) {
      if (selectedAnimals[i] !== correctOrder[i]) {
        isCorrect = false;
        break;
      }
    }

    const timeTaken = Math.floor((Date.now() - startTime) / 1000);
    const levelScore = isCorrect ? Math.max(50 - timeTaken, 0) : 0;

    if (isCorrect) {
      playSound("success");
      Alert.alert("Correct!", `You earned ${levelScore} points!`);
      setScore(score + levelScore);
      if (currentLevel + 1 < levels.length) {
        setCurrentLevel(currentLevel + 1);
      } else {
        Alert.alert("Game Over", `You completed all levels!\nTotal Score: ${score + levelScore}`);
      }
    } else {
      playSound("error");
      Alert.alert("Incorrect!", "Try again. Correct order not selected.");
    }
  };

  const handleReset = () => {
    setSelectedAnimals([]);
    setShuffledAnimals(shuffleArray(levels[currentLevel].animals));
    setStartTime(Date.now());
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header Section */}
        <View style={styles.header}>
          <Text style={styles.title}>Chain of Life</Text>
          <View style={styles.statsContainer}>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>Level</Text>
              <Text style={styles.statValue}>{levels[currentLevel].level}</Text>
            </View>
            <View style={[styles.statBox, styles.timerBox]}>
              <Text style={styles.statLabel}>Time</Text>
              <Text style={[styles.statValue, styles.timerText]}>{timer}s</Text>
            </View>
            <View style={[styles.statBox, styles.scoreBox]}>
              <Text style={styles.statLabel}>Score</Text>
              <Text style={[styles.statValue, styles.scoreText]}>{score}</Text>
            </View>
          </View>
        </View>

        {/* Instructions */}
        <View style={styles.instructionContainer}>
          <Text style={styles.instructions}>Arrange the animals in correct food chain order</Text>
        </View>

        {/* Animal Cards */}
        <View style={styles.cardContainer}>
          {shuffledAnimals.map((animal, index) => (
            <TouchableOpacity 
              key={index} 
              onPress={() => handleAnimalTap(animal.name)} 
              style={[
                styles.card,
                selectedAnimals.includes(animal.name) && styles.selectedCard
              ]}
              activeOpacity={0.8}
            >
              <View style={styles.imageContainer}>
                <Image source={animal.img} style={styles.image} />
              </View>
              <Text style={styles.animalName}>{animal.name}</Text>
              {selectedAnimals.includes(animal.name) && (
                <View style={styles.orderBadge}>
                  <Text style={styles.orderText}>{selectedAnimals.indexOf(animal.name) + 1}</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* Selected Order Display */}
        {selectedAnimals.length > 0 && (
          <View style={styles.selectionContainer}>
            <Text style={styles.selectionTitle}>Your Selection:</Text>
            <Text style={styles.selected}>{selectedAnimals.join(" → ")}</Text>
          </View>
        )}

        {/* Action Buttons */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity 
            style={[styles.button, styles.submitButton]} 
            onPress={handleSubmit}
            activeOpacity={0.9}
          >
            <Text style={styles.buttonText}>Submit Answer</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.button, styles.resetButton]} 
            onPress={handleReset}
            activeOpacity={0.9}
          >
            <Text style={[styles.buttonText, styles.resetButtonText]}>Reset</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1,
    backgroundColor: "linear-gradient(135deg, #415ac6ff 0%, #764ba2 100%)"
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingVertical: 30,
    backgroundColor: "rgba(254, 242, 223, 0.56)"
  },
  header: {
    alignItems: "center",
    marginBottom: 30
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#2d3748",
    textAlign: "center",
    marginBottom: 20,
    letterSpacing: 0.5
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    maxWidth: 320
  },
  statBox: {
    backgroundColor: "#ffffff",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 16,
    alignItems: "center",
    minWidth: 80,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 6
  },
  timerBox: {
    backgroundColor: "#fed7d7"
  },
  scoreBox: {
    backgroundColor: "#c6f6d5"
  },
  statLabel: {
    fontSize: 12,
    color: "#718096",
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5
  },
  statValue: {
    fontSize: 20,
    fontWeight: "800",
    color: "#2d3748",
    marginTop: 2
  },
  timerText: {
    color: "#e53e3e"
  },
  scoreText: {
    color: "#38a169"
  },
  instructionContainer: {
    backgroundColor: "#edf2f7",
    padding: 16,
    borderRadius: 12,
    marginBottom: 25,
    borderLeftWidth: 4,
    borderLeftColor: "#0be4a7ff"
  },
  instructions: { 
    fontSize: 16,
    color: "#4a5568",
    textAlign: "center",
    fontWeight: "600",
    lineHeight: 22
  },
  cardContainer: { 
    flexDirection: "row", 
    flexWrap: "wrap", 
    justifyContent: "center",
    marginBottom: 25
  },
  card: { 
    alignItems: "center", 
    margin: 8,
    padding: 16,
    backgroundColor: "#fdfcfaff",
    borderRadius: 16,
    width: 110,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    borderWidth: 2,
    borderColor: "transparent",
    position: "relative"
  },
  selectedCard: {
    borderColor: "#4299e1",
    backgroundColor: "#50b9f2ae",
    transform: [{ scale: 0.98 }]
  },
  imageContainer: {
    backgroundColor: "#f7fafc",
    padding: 8,
    borderRadius: 12,
    marginBottom: 10
  },
  image: { 
    width: 70, 
    height: 70,
    borderRadius: 5
  },
  animalName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#2d3748",
    textAlign: "center"
  },
  orderBadge: {
    position: "absolute",
    top: -8,
    right: -8,
    backgroundColor: "#4299e1",
    borderRadius: 12,
    width: 24,
    height: 24,
    justifyContent: "center",
    alignItems: "center"
  },
  orderText: {
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "800"
  },
  selectionContainer: {
    backgroundColor: "#f0fff4",
    padding: 16,
    borderRadius: 12,
    marginBottom: 25,
    borderWidth: 1,
    borderColor: "#9ae6b4"
  },
  selectionTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#38a169",
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 0.5
  },
  selected: { 
    fontSize: 16,
    color: "#2d3748",
    textAlign: "center",
    fontWeight: "600",
    lineHeight: 24
  },
  buttonContainer: { 
    width: "100%",
    marginTop: 10,
    gap: 12
  },
  button: { 
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6
  },
  submitButton: {
    backgroundColor: "#4299e1"
  },
  resetButton: {
    backgroundColor: "#ffffff",
    borderWidth: 2,
    borderColor: "#ed8936"
  },
  buttonText: { 
    fontSize: 16,
    fontWeight: "700",
    color: "#ffffff",
    letterSpacing: 0.5
  },
  resetButtonText: {
    color: "#ed8936"
  }
});