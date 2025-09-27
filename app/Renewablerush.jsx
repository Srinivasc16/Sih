import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  FlatList,
  Dimensions,
  LinearGradient,
} from "react-native";
import { Audio } from "expo-av";

const { width: screenWidth } = Dimensions.get("window");

// Energy types
const ENERGIES = {
  renewable: [
    { id: "solar", label: "Solar ☀️", color: "#FFD700" },
    { id: "wind", label: "Wind 💨", color: "#87CEEB" },
    { id: "hydro", label: "Hydro 🌊", color: "#4682B4" },
    { id: "biomass", label: "Biomass 🌱", color: "#32CD32" },
    { id: "geothermal", label: "Geothermal🌋", color: "#FF4500" },
    { id: "tidal", label: "Tidal 🌊", color: "#20B2AA" },
    { id: "wave", label: "Wave 🌊", color: "#48CAE4" },
  ],
  nonRenewable: [
    { id: "coal", label: "Coal 🪨", color: "#2F4F4F" },
    { id: "oil", label: "Oil 🛢️", color: "#8B4513" },
    { id: "gas", label: "NaturalGas 🔥", color: "#FF6347" },
    { id: "nuclear", label: "Nuclear ☢️", color: "#FFFF00" },
    { id: "peat", label: "Peat 🌾", color: "#8B7355" },
    { id: "tarSands", label: "Tar Sands 🏭", color: "#654321" },
    { id: "shale", label: "Shale Oil 🏔️", color: "#696969" },
  ],
};

// Shuffle helper
function shuffleArray(array) {
  return [...array].sort(() => Math.random() - 0.5);
}

export default function Renewablerush() {
  const [jars, setJars] = useState({ renewable: [], nonRenewable: [], other: [] });
  const [selected, setSelected] = useState(null);
  const [time, setTime] = useState(0);
  const [timerOn, setTimerOn] = useState(false);
  const [score, setScore] = useState(0);
  const [sounds, setSounds] = useState({ pick: null, drop: null, win: null });
  const [bgMusic, setBgMusic] = useState(null);
  const [isMuted, setIsMuted] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);

  // Load sounds and background music
  useEffect(() => {
    async function loadSounds() {
      try {
        const pick = new Audio.Sound();
        const drop = new Audio.Sound();
        const win = new Audio.Sound();
        const bg = new Audio.Sound();

        await pick.loadAsync(require("../assets/pick.mp3"));
        await drop.loadAsync(require("../assets/drop.mp3"));
        await win.loadAsync(require("../assets/win.mp3"));
        await bg.loadAsync(require("../assets/bg.mp3"));

        await bg.setIsLoopingAsync(true);
        await bg.playAsync();

        setSounds({ pick, drop, win });
        setBgMusic(bg);
      } catch (error) {
        console.log("Sound loading error:", error);
      }
    }
    loadSounds();
  }, []);

  // Timer
  useEffect(() => {
    if (!timerOn) return;
    const interval = setInterval(() => setTime((t) => t + 1), 1000);
    return () => clearInterval(interval);
  }, [timerOn]);

  function startGame() {
    const allRenewable = shuffleArray(ENERGIES.renewable.map((e) => e.id));
    const allNonRenewable = shuffleArray(ENERGIES.nonRenewable.map((e) => e.id));

    const renewable = allRenewable.slice(0, 7);
    const nonRenewable = allNonRenewable.slice(0, 7);
    const other = shuffleArray([...allRenewable.slice(7), ...allNonRenewable.slice(7)]).slice(0, 4);

    setJars({ renewable, nonRenewable, other });
    setSelected(null);
    setTime(0);
    setScore(0);
    setTimerOn(true);
    setGameStarted(true);
  }

  function getEnergyData(id) {
    return (
      ENERGIES.renewable.find((e) => e.id === id) ||
      ENERGIES.nonRenewable.find((e) => e.id === id) ||
      { id, label: id, color: "#888" }
    );
  }

  async function playSound(name) {
    try {
      if (sounds[name] && !isMuted) await sounds[name].replayAsync();
    } catch (e) {
      console.log("Sound error:", e);
    }
  }

  function handleJarPress(jarName) {
    if (!gameStarted) return;

    if (selected) {
      const newJars = { ...jars };
      if (newJars[selected].length === 0) {
        setSelected(null);
        return;
      }

      if (newJars[jarName].length >= 7) {
        Alert.alert("⚠️ Jar Full!", "This jar can hold only 7 items.", [
          { text: "OK", style: "default" }
        ]);
        setSelected(null);
        return;
      }

      const item = newJars[selected][0];
      newJars[selected] = newJars[selected].slice(1);
      newJars[jarName] = [item, ...newJars[jarName]];
      setJars(newJars);
      setSelected(null);
      playSound("drop");
      checkWin(newJars);
    } else {
      if (jars[jarName].length > 0) {
        setSelected(jarName);
        playSound("pick");
      }
    }
  }

  function checkWin(currentJars) {
    if (
      currentJars.other.length === 0 &&
      currentJars.renewable.every((e) => ENERGIES.renewable.find((r) => r.id === e)) &&
      currentJars.nonRenewable.every((e) => ENERGIES.nonRenewable.find((n) => n.id === e))
    ) {
      setTimerOn(false);
      const finalScore = Math.max(1000 - time * 10, 100);
      setScore(finalScore);
      playSound("win");
      Alert.alert(
        "🎉 Congratulations!",
        `Perfect sorting!\n\n⏱️ Time: ${time}s\n⭐ Score: ${finalScore}`,
        [
          { text: "Play Again", onPress: startGame, style: "default" }
        ]
      );
    }
  }

  function toggleMute() {
    if (bgMusic) {
      bgMusic.setIsMutedAsync(!isMuted);
      setIsMuted(!isMuted);
    }
  }

  function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  function getJarTitle(name) {
    switch(name) {
      case 'renewable': return '♻️ Renewable Energy';
      case 'nonRenewable': return '🏭 Non-Renewable Energy';
      case 'other': return '📦 Mixed Energy Sources';
      default: return name;
    }
  }

  function getJarColor(name) {
    switch(name) {
      case 'renewable': return '#4CAF50';
      case 'nonRenewable': return '#FF5722';
      case 'other': return '#9C27B0';
      default: return '#666';
    }
  }

  function renderEnergyItem({ item, index }) {
    const energyData = getEnergyData(item);
    return (
      <View style={[styles.energyBall, { backgroundColor: energyData.color }]}>
        <Text style={styles.energyText}>{energyData.label}</Text>
      </View>
    );
  }

  function renderJar(name, items) {
    const isSelected = selected === name;
    const jarColor = getJarColor(name);
    const itemCount = items.length;
    
    return (
      <TouchableOpacity
        style={[styles.jarContainer, isSelected && styles.selectedJar]}
        onPress={() => handleJarPress(name)}
        activeOpacity={0.8}
      >
        {/* Jar Lid */}
        <View style={[styles.jarLid, { backgroundColor: jarColor }]}>
          <Text style={styles.jarTitle}>{getJarTitle(name)}</Text>
          <View style={styles.itemCounter}>
            <Text style={styles.counterText}>{itemCount}/7</Text>
          </View>
        </View>
        
        {/* Jar Body */}
        <View style={[styles.jarBody, { borderColor: jarColor }]}>
          <View style={styles.jarContent}>
            <FlatList
              data={items}
              keyExtractor={(item, index) => `${item}-${index}`}
              renderItem={renderEnergyItem}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.energyList}
            />
          </View>
          
          {/* Jar Bottom Shadow */}
          <View style={styles.jarBottom} />
        </View>
        
        {/* Selection Glow Effect */}
        {isSelected && <View style={[styles.selectionGlow, { backgroundColor: jarColor }]} />}
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.container}>
      {/* Background Gradient */}
      <View style={styles.backgroundGradient}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>⚡Renewable Rush</Text>
          <Text style={styles.headerSubtitle}>Sort renewable and non-renewable energy sources</Text>
        </View>

        {/* Stats Bar */}
        <View style={styles.statsBar}>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>⏱️ TIME</Text>
            <Text style={styles.statValue}>{formatTime(time)}</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>⭐ SCORE</Text>
            <Text style={styles.statValue}>{score}</Text>
          </View>
        </View>

        {/* Start Screen */}
        {!gameStarted && (
          <View style={styles.startScreen}>
            <View style={styles.instructionsCard}>
              <Text style={styles.instructionsTitle}>📋 How to Play</Text>
              <Text style={styles.instructionsText}>
                • Tap a jar to select it{'\n'}
                • Tap another jar to move energy sources{'\n'}
                • Sort renewable vs non-renewable energy{'\n'}
                • Complete the puzzle as fast as possible!
              </Text>
            </View>
            <TouchableOpacity style={styles.startButton} onPress={startGame}>
              <Text style={styles.startButtonText}>▶️ START GAME</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Game Jars */}
        {gameStarted && (
          <View style={styles.gameArea}>
            <View style={styles.jarsContainer}>
              {renderJar("other", jars.other)}
              {renderJar("renewable", jars.renewable)}
              {renderJar("nonRenewable", jars.nonRenewable)}
            </View>
            
            {/* Game Controls */}
            <View style={styles.gameControls}>
              <TouchableOpacity style={styles.restartButton} onPress={startGame}>
                <Text style={styles.restartButtonText}>RESTART</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Mute Button */}
        <TouchableOpacity style={styles.muteButton} onPress={toggleMute}>
          <Text style={styles.muteButtonText}>
            {isMuted ? "🔇" : "🔊"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A',
  },
  backgroundGradient: {
    flex: 1,
    backgroundColor: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d30 50%, #1a1a1a 100%)',
    paddingTop: 50,
  },
  header: {
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    textShadowColor: '#00FF88',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 10,
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#B0B0B0',
    textAlign: 'center',
  },
  statsBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 40,
    marginBottom: 20,
  },
  statItem: {
    alignItems: 'center',
    backgroundColor: '#1E1E1E',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#333',
  },
  statLabel: {
    fontSize: 12,
    color: '#888',
    fontWeight: '600',
  },
  statValue: {
    fontSize: 20,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginTop: 4,
  },
  startScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  instructionsCard: {
    backgroundColor: '#1E1E1E',
    padding: 24,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#333',
    marginBottom: 32,
    width: '100%',
    maxWidth: 350,
  },
  instructionsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 16,
    textAlign: 'center',
  },
  instructionsText: {
    fontSize: 16,
    color: '#B0B0B0',
    lineHeight: 24,
  },
  startButton: {
    backgroundColor: '#00FF88',
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 25,
    elevation: 8,
    shadowColor: '#00FF88',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  startButtonText: {
    color: '#000',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  gameArea: {
    flex: 1,
    paddingHorizontal: 10,
  },
  jarsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flex: 1,
    paddingBottom: 20,
  },
  jarContainer: {
    flex: 1,
    marginHorizontal: 5,
    maxHeight: 400,
  },
  selectedJar: {
    transform: [{ scale: 1.05 }],
  },
  selectionGlow: {
    position: 'absolute',
    top: -5,
    left: -5,
    right: -5,
    bottom: -5,
    borderRadius: 20,
    opacity: 0.3,
    zIndex: -1,
  },
  jarLid: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderWidth: 2,
    borderBottomWidth: 0,
    borderColor: 'rgba(255,255,255,0.2)',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  jarTitle: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  itemCounter: {
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 12,
    paddingVertical: 4,
    paddingHorizontal: 8,
    marginTop: 4,
    alignSelf: 'center',
  },
  counterText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  jarBody: {
    flex: 1,
    backgroundColor: 'rgba(30,30,30,0.8)',
    borderBottomLeftRadius: 15,
    borderBottomRightRadius: 15,
    borderWidth: 2,
    borderTopWidth: 0,
    borderColor: 'rgba(255,255,255,0.2)',
    padding: 8,
    minHeight: 200,
  },
  jarContent: {
    flex: 1,
  },
  jarBottom: {
    height: 8,
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    marginTop: 4,
  },
  energyList: {
    paddingVertical: 4,
  },
  energyBall: {
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginVertical: 3,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  energyText: {
    color: '#000',
    fontSize: 11,
    fontWeight: 'bold',
    textAlign: 'center',
    textShadowColor: 'rgba(255,255,255,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1,
  },
  gameControls: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  restartButton: {
    backgroundColor: '#FF6B35',
    paddingVertical: 14,
    borderRadius: 20,
    elevation: 4,
    shadowColor: '#FF6B35',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  restartButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  muteButton: {
    position: 'absolute',
    bottom: 80,
    right: 20,
    backgroundColor: '#333',
    borderRadius: 25,
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  muteButtonText: {
    fontSize: 20,
  },
});