import React, { useEffect, useRef, useState, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ImageBackground,
  Image,
  StyleSheet,
  Dimensions,
} from "react-native";
import { Audio } from "expo-av";

const ROCKET_SIZE = 110;
const BULLET_SPEED = 12;
const START_LIVES = 3;

const HARMFUL = ["CFC", "HCFC", "CCl4", "CH3CCl3", "CH3Br"];
const GOOD = ["O2", "N2", "Ar"];

export default function Ozone() {
  const [objects, setObjects] = useState([]);
  const [bullets, setBullets] = useState([]);
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [lives, setLives] = useState(START_LIVES);
  const [running, setRunning] = useState(true);
  const [ozoneThickness, setOzoneThickness] = useState(100); // Start at 100%
  const [gameSize, setGameSize] = useState({
    width: Dimensions.get("window").width - 40,
    height: Dimensions.get("window").height - 100,
  });

  const rocketXState = useRef(gameSize.width / 2 - ROCKET_SIZE / 2);
  const tickRef = useRef(null);
  const spawnRef = useRef(null);
  const nextId = useRef(1);

  const levelConfig = {
    1: { spawnInterval: 900, speed: 1.2 },
    2: { spawnInterval: 650, speed: 2.3 },
    3: { spawnInterval: 450, speed: 3.3 },
  };

  const ozoneY = gameSize.height * 0.65;

  // --- expo-av Sound objects ---
  const shootSound = useRef(new Audio.Sound()).current;
  const hitSound = useRef(new Audio.Sound()).current;
  const gameOverSound = useRef(new Audio.Sound()).current;

  useEffect(() => {
    const loadSounds = async () => {
      try {
        await shootSound.loadAsync(require("../assets/shoot.wav"));
        await hitSound.loadAsync(require("../assets/hit.mp3"));
        await gameOverSound.loadAsync(require("../assets/gameover.wav"));
      } catch (e) {
        console.log("Error loading sounds:", e);
      }
    };
    loadSounds();

    return () => {
      shootSound.unloadAsync();
      hitSound.unloadAsync();
      gameOverSound.unloadAsync();
    };
  }, []);

  useEffect(() => {
    const updateSize = () => {
      const { width, height } = Dimensions.get("window");
      setGameSize({
        width: Math.min(400, width - 20),
        height: Math.min(700, height - 80),
      });
      rocketXState.current = width / 2 - ROCKET_SIZE / 2;
    };
    const sub = Dimensions.addEventListener("change", updateSize);
    return () => sub?.remove();
  }, []);

  useEffect(() => {
    if (running) {
      startGameLoop();
      startSpawning();
    } else {
      stopAll();
    }
    return () => stopAll();
  }, [level, running]);

  const startGameLoop = useCallback(() => {
    if (tickRef.current) clearInterval(tickRef.current);
    tickRef.current = setInterval(step, 16);
  }, []);

  const startSpawning = useCallback(() => {
    if (spawnRef.current) clearInterval(spawnRef.current);
    const cfg = levelConfig[level];
    spawnRef.current = setInterval(() => {
      spawnObject(cfg.speed);
    }, cfg.spawnInterval);
  }, [level]);

  const stopAll = useCallback(() => {
    if (tickRef.current) clearInterval(tickRef.current);
    if (spawnRef.current) clearInterval(spawnRef.current);
  }, []);

  const spawnObject = (speed) => {
    const isHarmful = Math.random() < 0.6;
    const label = isHarmful
      ? HARMFUL[Math.floor(Math.random() * HARMFUL.length)]
      : GOOD[Math.floor(Math.random() * GOOD.length)];
    const size = 48 + Math.random() * 18;
    const left = Math.random() * (gameSize.width - size - 20) + 10;
    const id = nextId.current++;

    setObjects((prev) => [
      ...prev,
      { id, x: left, y: -size, size, label, harmful: isHarmful, speed },
    ]);
  };

  const step = () => {
    setObjects((prev) => {
      const moved = prev
        .map((o) => ({ ...o, y: o.y + o.speed }))
        .filter((o) => {
          if (o.y + o.size >= ozoneY) {
            if (o.harmful) {
              setLives((l) => Math.max(0, l - 1));
              setOzoneThickness((t) => {
                const newOzone = t - 25; // decrease 25% per hit
                if (newOzone <= 0) {
                  setRunning(false);       // stop game when ozone reaches 0
                  gameOverSound.replayAsync();
                  return 0;
                }
                return newOzone;
              });
            }
            return false;
          }
          return true;
        });
      return moved;
    });

    setBullets((prevB) => {
      let newBullets = prevB
        .map((b) => ({ ...b, y: b.y - BULLET_SPEED }))
        .filter((b) => b.y > -20);

      setObjects((prevObjs) => {
        let newObjects = [...prevObjs];
        for (let bi = newBullets.length - 1; bi >= 0; bi--) {
          const b = newBullets[bi];
          for (let oi = newObjects.length - 1; oi >= 0; oi--) {
            const o = newObjects[oi];
            if (rectsCollide(b.x, b.y, 6, 12, o.x, o.y, o.size, o.size)) {
              if (o.harmful) {
                setScore((s) => s + 1);
                hitSound.replayAsync();
              } else {
                setScore((s) => Math.max(0, s - 1));
              }
              newBullets.splice(bi, 1);
              newObjects.splice(oi, 1);
              break;
            }
          }
        }
        return newObjects;
      });

      return newBullets;
    });
  };

  const rectsCollide = (x1, y1, w1, h1, x2, y2, w2, h2) => {
    return !(x1 + w1 < x2 || x1 > x2 + w2 || y1 + h1 < y2 || y1 > y2 + h2);
  };

  const moveRocket = (dx) => {
    rocketXState.current = Math.max(
      6,
      Math.min(gameSize.width - ROCKET_SIZE - 6, rocketXState.current + dx)
    );
    setObjects((o) => [...o]);
  };

  const shoot = async () => {
    const bx = rocketXState.current + ROCKET_SIZE / 2 - 3;
    const by = gameSize.height - 170;
    setBullets((b) => [...b, { id: Date.now(), x: bx, y: by }]);
    await shootSound.replayAsync();
  };

  const restart = () => {
    setScore(0);
    setLevel(1);
    setLives(START_LIVES);
    setObjects([]);
    setBullets([]);
    setOzoneThickness(100); // Reset to 100%
    nextId.current = 1;
    rocketXState.current = gameSize.width / 2 - ROCKET_SIZE / 2;
    setRunning(true);
  };

  const getObjectColor = (obj) => {
    if (obj.harmful) {
      const colors = ["#69231dc7", "#982bc393", "#042559c2", "#562402a0"];
      return colors[obj.id % colors.length];
    } else {
      const colors = ["#044725b3", "#03ae78a6", "#79cb07b2", "#4ead44b0"];
      return colors[obj.id % colors.length];
    }
  };

  return (
    <View style={styles.container}>
      <ImageBackground
        source={require("../assets/earth.png")}
        resizeMode="cover"
        style={[styles.gameArea, { width: gameSize.width, height: gameSize.height }]}
      >
        {/* Ozone line */}
        <View
          style={[
            styles.ozoneLine,
            { top: ozoneY, width: gameSize.width - 40, height: (ozoneThickness / 100) * 20 },
          ]}
        />

        {/* Ozone text + percentage */}
        <View style={{ position: "absolute", right: 30, top: ozoneY - 25, flexDirection: "row", alignItems: "center" }}>
          <Text style={{ color: "white", fontWeight: "bold", marginRight: 8 }}>OZONE</Text>
          <Text style={{ color: "white", fontWeight: "bold" }}>{Math.round(ozoneThickness)}%</Text>
        </View>

        {/* Falling objects */}
        {objects.map((obj) => (
          <View
            key={obj.id}
            style={{
              position: "absolute",
              left: obj.x,
              top: obj.y,
              width: obj.size,
              height: obj.size,
              borderRadius: obj.size / 2,
              backgroundColor: getObjectColor(obj),
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={{ color: "white", fontWeight: "bold", fontSize: 10 }}>
              {obj.label}
            </Text>
          </View>
        ))}

        {/* Bullets */}
        {bullets.map((bullet) => (
          <View
            key={bullet.id}
            style={{
              position: "absolute",
              left: bullet.x,
              top: bullet.y,
              width: 6,
              height: 12,
              borderRadius: 3,
              backgroundColor: "yellow",
            }}
          />
        ))}

        {/* Rocket */}
        <Image
          source={require("../assets/rocket.png")}
          style={{
            position: "absolute",
            left: rocketXState.current,
            bottom: 110,
            width: ROCKET_SIZE,
            height: ROCKET_SIZE,
            resizeMode: "contain",
          }}
        />

        {/* HUD */}
        <View style={styles.hud}>
          <Text style={styles.hudText}>Level {level}</Text>
          <Text style={styles.hudText}>Score: {score}</Text>
          <View style={{ flexDirection: "row" }}>
            {Array.from({ length: lives }).map((_, i) => (
              <Image
                key={i}
                source={require("../assets/leaf.png")}
                style={{ width: 24, height: 24, marginRight: 4 }}
              />
            ))}
          </View>
        </View>

        {/* Controls */}
        <View style={styles.controls}>
          <TouchableOpacity onPress={() => moveRocket(-60)} style={styles.btn}>
            <Text style={styles.btnText}>◀</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={shoot} style={[styles.btn, { backgroundColor: "orange" }]}>
            <Text style={styles.btnText}>SHOOT</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => moveRocket(60)} style={styles.btn}>
            <Text style={styles.btnText}>▶</Text>
          </TouchableOpacity>
        </View>

        {/* Pause/Resume */}
        <View style={styles.topRight}>
          {running ? (
            <TouchableOpacity
              onPress={() => setRunning(false)}
              style={[styles.smallBtn, { backgroundColor: "yellow" }]}
            >
              <Text style={{ fontWeight: "bold" }}>Pause</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              onPress={() => setRunning(true)}
              style={[styles.smallBtn, { backgroundColor: "green" }]}
            >
              <Text style={{ color: "white", fontWeight: "bold" }}>Resume</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Game Over */}
        {!running && ozoneThickness <= 0 && (
          <View style={styles.overlay}>
            <Text style={styles.overlayTitle}>Game Over!</Text>
            <Text style={styles.overlayText}>Final Score: {score}</Text>
            <TouchableOpacity onPress={restart} style={[styles.btn, { backgroundColor: "blue" }]}>
              <Text style={styles.btnText}>Play Again</Text>
            </TouchableOpacity>
          </View>
        )}
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "black",
    alignItems: "center",
    justifyContent: "center",
  },
  gameArea: {
    borderRadius: 20,
    overflow: "hidden",
    position: "relative",
  },
  ozoneLine: {
    position: "absolute",
    left: 20,
    backgroundColor: "cyan",
    borderRadius: 10,
  },
  hud: {
    position: "absolute",
    top: 20,
    left: 20,
    right: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  hudText: {
    color: "white",
    fontWeight: "bold",
  },
  controls: {
    position: "absolute",
    bottom: 20,
    left: 20,
    right: 20,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  btn: {
    backgroundColor: "#03255be4",
    paddingVertical: 25,
    paddingHorizontal: 35,
    borderRadius: 20,
  },
  btnText: {
    color: "white",
    fontWeight: "bold",
  },
  smallBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 6,
  },
  topRight: {
    position: "absolute",
    top: 50,
    right: 20,
    alignItems: "flex-end",
  },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.7)",
    alignItems: "center",
    justifyContent: "center",
  },
  overlayTitle: {
    color: "white",
    fontSize: 30,
    fontWeight: "bold",
    marginBottom: 20,
  },
  overlayText: {
    color: "white",
    fontSize: 18,
    marginBottom: 20,
  },
});
