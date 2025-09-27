// App.js
import React, { useRef, useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  Image,
  PanResponder,
  TouchableOpacity,
  Animated,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Video, Audio } from "expo-av"; // ✅ added Audio

const { width, height } = Dimensions.get("window");

// CONFIG
const SHARK_SIZE = 80;
const FISH_SIZE = 55;
const POLLUTION_SIZE = 60;
const SPAWN_FISH_INTERVAL = 1200;
const SPAWN_POLLUTION_INTERVAL = 3000;
const MAX_HEALTH = 5;

const rnd = (min, max) => Math.random() * (max - min) + min;

function inside(a, b, sizeA = 20, sizeB = 20) {
  return (
    Math.abs(a.x - b.x) < (sizeA + sizeB) / 2 &&
    Math.abs(a.y - b.y) < (sizeA + sizeB) / 2
  );
}

export default function App() {
  const [shark, setShark] = useState({
    x: width / 2 - SHARK_SIZE / 2,
    y: height / 2,
  });
  const sharkRef = useRef(shark);
  sharkRef.current = shark;

  const [fishes, setFishes] = useState([]);
  const [pollutions, setPollutions] = useState([]);
  const [score, setScore] = useState(0);
  const [health, setHealth] = useState(MAX_HEALTH);
  const [running, setRunning] = useState(true);
  const [gameStarted, setGameStarted] = useState(false);

  // 🔊 Audio refs
  const bgmRef = useRef(null);
  const eatSoundRef = useRef(null);
  const hitSoundRef = useRef(null);
  const gameOverSoundRef = useRef(null);

  // Animation values
  const scoreAnimValue = useRef(new Animated.Value(1)).current;
  const healthAnimValue = useRef(new Animated.Value(1)).current;
  const sharkAnimValue = useRef(new Animated.Value(1)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // 🔊 Load sounds
  useEffect(() => {
    const loadSounds = async () => {
      try {
        bgmRef.current = new Audio.Sound();
        await bgmRef.current.loadAsync(require("../assets/watermusic.mp3"));
        await bgmRef.current.setIsLoopingAsync(true);
        await bgmRef.current.playAsync();

        eatSoundRef.current = new Audio.Sound();
        await eatSoundRef.current.loadAsync(require("../assets/eating.mp3"));

        hitSoundRef.current = new Audio.Sound();
        await hitSoundRef.current.loadAsync(require("../assets/crack.mp3"));

        gameOverSoundRef.current = new Audio.Sound();
        await gameOverSoundRef.current.loadAsync(require("../assets/gameover.wav"));
      } catch (e) {
        console.log("Sound load error:", e);
      }
    };

    loadSounds();

    return () => {
      if (bgmRef.current) bgmRef.current.unloadAsync();
      if (eatSoundRef.current) eatSoundRef.current.unloadAsync();
      if (hitSoundRef.current) hitSoundRef.current.unloadAsync();
      if (gameOverSoundRef.current) gameOverSoundRef.current.unloadAsync();
    };
  }, []);

  const playEat = async () => {
    try {
      if (eatSoundRef.current) await eatSoundRef.current.replayAsync();
    } catch {}
  };

  const playHit = async () => {
    try {
      if (hitSoundRef.current) await hitSoundRef.current.replayAsync();
    } catch {}
  };

  const playGameOver = async () => {
    try {
      if (gameOverSoundRef.current) await gameOverSoundRef.current.replayAsync();
    } catch {}
  };

  // Spawn fishes periodically
 // Spawn 5 fishes initially when game starts
 // Fish types
const fishTypes = [
  require("../assets/smallfish.png"),
 
  require("../assets/f3.png"),
 
  require("../assets/f2.png"),
  require("../assets/f5.png"),
];

// Spawn fishes continuously
useEffect(() => {
  if (!gameStarted) return;

  const spawnFish = () => {
    const direction = Math.random() < 0.5 ? 1 : -1; // 1 → right, -1 → left
    const fish = {
      id: Date.now() + Math.random(),
      x: direction === 1 ? -FISH_SIZE : width,
      y: rnd(100, height - 150),
      vx: rnd(2, 4) * direction,
      vy: 0,
      img: fishTypes[Math.floor(Math.random() * fishTypes.length)],
    };
    setFishes((prev) => [...prev, fish]);
  };

  // Initial 5 fishes
  for (let i = 0; i < 5; i++) spawnFish();

  // Spawn new fish periodically
  const fishInterval = setInterval(spawnFish, SPAWN_FISH_INTERVAL);

  // Move fishes continuously
  const moveInterval = setInterval(() => {
    setFishes((prev) =>
      prev.map((f) => {
        let nx = f.x + f.vx;
        // Wrap around screen edges
        if (nx < -FISH_SIZE) nx = width;
        if (nx > width) nx = -FISH_SIZE;
        return { ...f, x: nx };
      })
    );
  }, 30);

  return () => {
    clearInterval(fishInterval);
    clearInterval(moveInterval);
  };
}, [gameStarted]);


  // Spawn pollution periodically
  useEffect(() => {
    if (!gameStarted) return;
    const pollutionInterval = setInterval(() => {
      const newPollution = {
        id: Date.now() + Math.random(),
        x: rnd(0, width - POLLUTION_SIZE),
        y: -POLLUTION_SIZE,
        vx: 0,
        vy: rnd(2, 4),
        rot: 0,
        img: require("../assets/plas.png"), // make sure this asset exists
      };
      setPollutions((prev) => [...prev, newPollution]);
    }, SPAWN_POLLUTION_INTERVAL);

    return () => clearInterval(pollutionInterval);
  }, [gameStarted]);

  // Game loop
  useEffect(() => {
    if (!running || !gameStarted) return;
    const interval = setInterval(() => {
      if (health <= 0) {
        setRunning(false);
        playGameOver();
        return;
      }

      const sharkPos = {
        x: sharkRef.current.x + SHARK_SIZE / 2,
        y: sharkRef.current.y + SHARK_SIZE / 2,
      };

      // move fish
      setFishes((prev) =>
        prev
          .map((f) => ({ ...f, x: f.x + f.vx, y: f.y + f.vy }))
          .filter((f) => f.x > -100 && f.x < width + 100)
      );

      // collisions fish
      setFishes((prev) => {
        const remain = [];
        for (let f of prev) {
          const fPos = { x: f.x + FISH_SIZE / 2, y: f.y + FISH_SIZE / 2 };
          if (inside(sharkPos, fPos, SHARK_SIZE, FISH_SIZE)) {
            setScore((s) => s + 1);
            playEat();
          } else remain.push(f);
        }
        return remain;
      });

      // move pollution
      setPollutions((prev) =>
        prev
          .map((p) => ({ ...p, x: p.x + p.vx, y: p.y + p.vy, rot: p.rot + 2 }))
          .filter((p) => p.y < height + 100)
      );

      // collisions pollution
      setPollutions((prev) => {
        const remain = [];
        for (let p of prev) {
          const pos = { x: p.x + POLLUTION_SIZE / 2, y: p.y + POLLUTION_SIZE / 2 };
          if (inside(sharkPos, pos, SHARK_SIZE, POLLUTION_SIZE)) {
            setHealth((h) => Math.max(0, h - 1));
            playHit();
          } else remain.push(p);
        }
        return remain;
      });
    }, 30);
    return () => clearInterval(interval);
  }, [running, health, gameStarted]);

  // Shark upgrade system
  const sharkSprite =
    score < 50
      ? require("../assets/shark2.png")
      : score < 100
      ? require("../assets/sharkl1.png")
      : require("../assets/shark.png");

  const sharkSize =
    score < 50 ? SHARK_SIZE : score < 100 ? SHARK_SIZE * 2.0 : SHARK_SIZE * 1.8;

  // Start game
  const startGame = () => {
    setGameStarted(true);
    setRunning(true);
  };

  // Restart game
  const restartGame = () => {
    setShark({ x: width / 2 - SHARK_SIZE / 2, y: height / 2 });
    setFishes([]);
    setPollutions([]);
    setScore(0);
    setHealth(MAX_HEALTH);
    setRunning(true);
    setGameStarted(true);
  };

  const getSharkLevel = () => {
    if (score < 20) return { name: "Baby Shark", color: "#00ffff" };
    if (score < 50) return { name: "Young Shark", color: "#00ff00" };
    if (score < 100) return { name: "Adult Shark", color: "#ffff00" };
    if (score < 200) return { name: "Great Shark", color: "#ff8800" };
    return { name: "Mega Shark", color: "#ff0000" };
  };

  const sharkLevel = getSharkLevel();

  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gesture) => {
        const nx = gesture.moveX - SHARK_SIZE / 2;
        const ny = gesture.moveY - SHARK_SIZE / 2;
        setShark({
          x: Math.max(0, Math.min(width - SHARK_SIZE, nx)),
          y: Math.max(80, Math.min(height - SHARK_SIZE - 80, ny)),
        });
      },
    })
  ).current;


  return (
    <View style={styles.container}>
      {/* Water background */}
      <Video
        source={require("../assets/water.mp4")}
        style={styles.bg}
        resizeMode="cover"
        isLooping
        shouldPlay
        isMuted
      />

      {/* Overlay gradient */}
      <LinearGradient
        colors={["rgba(0,20,40,0.3)", "rgba(0,60,120,0.3)", "rgba(0,40,80,0.4)"]}
        style={styles.bg}
      />

      {/* Start Screen */}
      {!gameStarted && (
        <View style={styles.startScreen}>
          <LinearGradient
            colors={["rgba(0,50,100,0.9)", "rgba(0,30,60,0.9)"]}
            style={styles.startScreenBg}
          >
            <Animated.View style={[styles.titleContainer, { transform: [{ scale: pulseAnim }] }]}>
              <Text style={styles.gameTitle}>HUNGRY</Text>
              <Text style={[styles.gameTitle, styles.sharkTitle]}>SHARK</Text>
              <View style={styles.titleUnderline} />
            </Animated.View>
            
            <Text style={styles.subtitle}>Survive the Ocean Depths</Text>
            
            <View style={styles.instructions}>
              <Text style={styles.instructionText}>🐟 Eat fish to grow stronger</Text>
              <Text style={styles.instructionText}>🌿 Avoid pollution to stay healthy</Text>
              <Text style={styles.instructionText}>👆 Drag to move your shark</Text>
            </View>

            <TouchableOpacity style={styles.startButton} onPress={startGame}>
              <LinearGradient
                colors={["#00aaff", "#0088cc", "#006699"]}
                style={styles.startButtonGradient}
              >
                <Text style={styles.startButtonText}>START HUNTING</Text>
              </LinearGradient>
            </TouchableOpacity>
          </LinearGradient>
        </View>
      )}

      {/* Enhanced HUD */}
      {gameStarted && (
        <LinearGradient
          colors={["rgba(0,30,60,0.9)", "rgba(0,20,40,0.7)"]}
          style={styles.hud}
        >
          <View style={styles.hudLeft}>
            <Animated.View style={[styles.scoreContainer, { transform: [{ scale: scoreAnimValue }] }]}>
              <Text style={styles.scoreLabel}>SCORE</Text>
              <Text style={[styles.scoreValue, { color: sharkLevel.color }]}>{score}</Text>
            </Animated.View>
            <View style={styles.levelContainer}>
              <Text style={styles.levelText}>{sharkLevel.name}</Text>
              <View style={styles.progressBar}>
                <View 
                  style={[
                    styles.progressFill, 
                    { 
                      width: `${Math.min(100, ((score % 50) / 50) * 100)}%`,
                      backgroundColor: sharkLevel.color 
                    }
                  ]} 
                />
              </View>
            </View>
          </View>

          <Animated.View style={[styles.healthContainer, { transform: [{ scale: healthAnimValue }] }]}>
            <Text style={styles.healthLabel}>HEALTH</Text>
            <View style={styles.healthBar}>
              {Array.from({ length: MAX_HEALTH }).map((_, i) => (
                <View key={i} style={styles.healthSlot}>
                  {i < health && (
                    <Image
                      source={require("../assets/leaf.png")}
                      style={[
                        styles.healthIcon,
                        { opacity: health > 2 ? 1 : health === 2 ? 0.8 : 0.6 }
                      ]}
                    />
                  )}
                </View>
              ))}
            </View>
          </Animated.View>
        </LinearGradient>
      )}

      {/* Game Area */}
      {gameStarted && (
        <View style={styles.gameArea} {...pan.panHandlers}>
          {fishes.map((f) => (
            <Animated.View
              key={f.id}
              style={[
                styles.fishContainer,
                {
                  left: f.x,
                  top: f.y,
                  transform: [{ scaleX: f.vx > 0 ? -1 : 1 }],
                },
              ]}
            >
              <Image source={f.img} style={styles.fish} />
              <View style={styles.fishGlow} />
            </Animated.View>
          ))}

          {pollutions.map((p) => (
            <Animated.View
              key={p.id}
              style={[
                styles.pollutionContainer,
                {
                  left: p.x,
                  top: p.y,
                  transform: [{ rotate: `${p.rot}deg` }],
                },
              ]}
            >
              <Image source={p.img} style={styles.pollution} />
              <View style={styles.pollutionWarning} />
            </Animated.View>
          ))}

          {health > 0 && (
            <Animated.View
              style={[
                styles.sharkContainer,
                { 
                  left: shark.x, 
                  top: shark.y, 
                  width: sharkSize, 
                  height: sharkSize,
                  transform: [{ scale: sharkAnimValue }]
                },
              ]}
            >
              <Image source={sharkSprite} style={styles.shark} />
              <View style={[styles.sharkAura, { borderColor: sharkLevel.color }]} />
            </Animated.View>
          )}
        </View>
      )}

      {/* Game Over Overlay */}
      {!running && health <= 0 && (
        <View style={styles.overlay}>
          <LinearGradient
            colors={["rgba(20,0,0,0.95)", "rgba(40,0,0,0.9)", "rgba(60,0,0,0.95)"]}
            style={styles.gameOverBg}
          >
            <Text style={styles.gameOver}>GAME OVER</Text>
            <View style={styles.gameOverStats}>
              <Text style={styles.finalScoreLabel}>FINAL SCORE</Text>
              <Text style={styles.finalScore}>{score}</Text>
              <Text style={styles.finalLevel}>You were a {sharkLevel.name}</Text>
            </View>
            
            <TouchableOpacity style={styles.restartButton} onPress={restartGame}>
              <LinearGradient
                colors={["#ff4444", "#cc3333", "#aa2222"]}
                style={styles.restartButtonGradient}
              >
                <Text style={styles.restartButtonText}>TRY AGAIN</Text>
              </LinearGradient>
            </TouchableOpacity>
          </LinearGradient>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#001122" },
  bg: { position: "absolute", width, height },
  
  // Start Screen
  startScreen: {
    position: "absolute",
    top: 0,
    left: 0,
    width,
    height,
    justifyContent: "center",
    alignItems: "center",
  },
  startScreenBg: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  titleContainer: {
    alignItems: "center",
    marginBottom: 20,
  },
  gameTitle: {
    fontSize: 48,
    fontWeight: "900",
    color: "#ffffff",
    textAlign: "center",
    textShadowColor: "rgba(0,0,0,0.8)",
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  sharkTitle: {
    color: "#00aaff",
    fontSize: 52,
    marginTop: -10,
  },
  titleUnderline: {
    width: 200,
    height: 4,
    backgroundColor: "#00aaff",
    borderRadius: 2,
    marginTop: 10,
  },
  subtitle: {
    fontSize: 18,
    color: "#cccccc",
    textAlign: "center",
    marginBottom: 40,
    fontStyle: "italic",
  },
  instructions: {
    marginBottom: 50,
    alignItems: "center",
  },
  instructionText: {
    fontSize: 16,
    color: "#ffffff",
    marginVertical: 5,
    textAlign: "center",
  },
  startButton: {
    borderRadius: 15,
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  startButtonGradient: {
    paddingVertical: 18,
    paddingHorizontal: 40,
    borderRadius: 15,
    alignItems: "center",
  },
  startButtonText: {
    color: "#ffffff",
    fontSize: 20,
    fontWeight: "bold",
    letterSpacing: 1,
  },

  // Enhanced HUD
  hud: {
    height: 125,
    paddingTop: 30,
    paddingHorizontal: 15,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    borderBottomWidth: 2,
    borderBottomColor: "rgba(0,170,255,0.3)",
  },
  hudLeft: {
    flex: 1,
  },
  scoreContainer: {
    marginBottom: 8,
  },
  scoreLabel: {
    color: "#cccccc",
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 1,
  },
  scoreValue: {
    fontSize: 28,
    fontWeight: "900",
    textShadowColor: "rgba(0,0,0,0.8)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  levelContainer: {
    marginTop: 5,
  },
  levelText: {
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 4,
  },
  progressBar: {
    width: 120,
    height: 6,
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
  },
  healthContainer: {
    alignItems: "flex-end",
  },
  healthLabel: {
    color: "#cccccc",
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 1,
    marginBottom: 5,
  },
  healthBar: {
    flexDirection: "row",
  },
  healthSlot: {
    width: 30,
    height: 30,
    marginLeft: 3,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.3)",
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
  },
  healthIcon: {
    width: 20,
    height: 20,
  },

  // Game Area
  gameArea: { flex: 1, overflow: "hidden" },
  
  // Fish with glow effect
  fishContainer: {
    position: "absolute",
  },
  fish: { 
    width: FISH_SIZE, 
    height: FISH_SIZE,
    zIndex: 2,
  },
  fishGlow: {
    position: "absolute",
    top: -5,
    left: -5,
    width: FISH_SIZE + 10,
    height: FISH_SIZE + 10,
  
    borderRadius: FISH_SIZE / 2,
    zIndex: 1,
  },

  // Pollution with warning effect
  pollutionContainer: {
    position: "absolute",
  },
  pollution: { 
    width: POLLUTION_SIZE, 
    height: POLLUTION_SIZE,
    zIndex: 2,
  },
  pollutionWarning: {
    position: "absolute",
    top: -8,
    left: -8,
    width: POLLUTION_SIZE + 16,
    height: POLLUTION_SIZE + 16,
  
   
   
    zIndex: 1,
  },

  // Shark with aura
  sharkContainer: {
    position: "absolute",
  },
  shark: { 
    width: "100%", 
    height: "100%",
    zIndex: 2,
  },
  sharkAura: {
    position: "absolute",
    top: -10,
    left: -10,
    right: -10,
    bottom: -10,
    borderRadius: 50,

    opacity: 0.6,
    zIndex: 1,
  },

  // Game Over Overlay
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    width,
    height,
  },
  gameOverBg: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  gameOver: {
    fontSize: 44,
    fontWeight: "900",
    color: "#ff4444",
    marginBottom: 30,
    textAlign: "center",
    textShadowColor: "rgba(0,0,0,0.8)",
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 6,
  },
  gameOverStats: {
    alignItems: "center",
    marginBottom: 40,
    backgroundColor: "rgba(0,0,0,0.5)",
    padding: 25,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: "rgba(255,68,68,0.3)",
  },
  finalScoreLabel: {
    fontSize: 16,
    color: "#cccccc",
    fontWeight: "600",
    letterSpacing: 1,
  },
  finalScore: { 
    fontSize: 36, 
    color: "#ffffff", 
    fontWeight: "900",
    marginVertical: 8,
  },
  finalLevel: {
    fontSize: 18,
    color: "#00aaff",
    fontWeight: "600",
  },
  restartButton: {
    borderRadius: 15,
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  restartButtonGradient: {
    paddingVertical: 16,
    paddingHorizontal: 35,
    borderRadius: 15,
    alignItems: "center",
  },
  restartButtonText: {
    color: "#ffffff",
    fontSize: 18,
    fontWeight: "bold",
    letterSpacing: 1,
  },
});