import React, { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { Audio } from "expo-av";

// Environmental issue words
const environmentalWords = [
  "POLLUTION", "DEFORESTATION", "CLIMATE", "RECYCLE", "WASTE",
  "OZONE", "CARBON", "PLASTIC", "BIODIVERSITY", "EMISSIONS",
  "RENEWABLE", "GLOBALWARMING", "DROUGHT", "FLOOD", "EXTINCTION",
  "SMOG", "URBANIZATION", "DEGRADATION", "OCEAN", "CORAL",
  "REEF", "MICROPLASTICS", "ECOFRIENDLY", "E-WASTE", "ACIDRAIN",
  "GREENHOUSE", "SUSTAINABLE", "HYDROPOWER", "GEOTHERMAL", "SOLAR",
  "WIND", "COMPOST", "AIRPOLLUTION", "WATERPOLLUTION", "SOILEROSION",
  "OVERFISHING", "DESERTIFICATION", "RADIATION", "NUCLEARWASTE", "CHEMICALSPILL",
  "INDUSTRIALWASTE", "NOISEPOLLUTION", "GLACIERMELT", "OCEANACIDIFICATION", "LANDDEGRADATION",
  "URBANSPRAWL", "OILSPILL", "TOXICWASTE", "DEPLETION", "OVERCONSUMPTION"
];

// Hints
const hints = {
  POLLUTION: "Contamination of air, water, or soil.",
  DEFORESTATION: "Large-scale removal of trees.",
  CLIMATE: "Long-term weather patterns.",
  RECYCLE: "Convert waste into reusable material.",
  WASTE: "Unwanted or discarded material.",
  OZONE: "Protective layer against UV rays.",
  CARBON: "Key element in greenhouse gases.",
  PLASTIC: "Non-biodegradable synthetic waste.",
  BIODIVERSITY: "Variety of life forms.",
  EMISSIONS: "Gases released into atmosphere.",
  RENEWABLE: "Energy replenished naturally.",
  GLOBALWARMING: "Rising global temperatures.",
  DROUGHT: "Prolonged shortage of water.",
  FLOOD: "Overflow of water onto land.",
  EXTINCTION: "Permanent loss of a species.",
  SMOG: "Mix of smoke and fog.",
  URBANIZATION: "Expansion of cities.",
  DEGRADATION: "Decline in environmental quality.",
  OCEAN: "Earth's largest water bodies.",
  CORAL: "Marine organisms forming reefs.",
  REEF: "Coral-built underwater structure.",
  MICROPLASTICS: "Tiny plastic particles in environment.",
  ECOFRIENDLY: "Products safe for nature.",
  "E-WASTE": "Discarded electronic items.",
  ACIDRAIN: "Rain containing harmful chemicals.",
  GREENHOUSE: "Effect trapping Earth's heat.",
  SUSTAINABLE: "Meeting needs without harm.",
  HYDROPOWER: "Energy from flowing water.",
  GEOTHERMAL: "Heat energy from Earth.",
  SOLAR: "Energy from sunlight.",
  WIND: "Air movement used for power.",
  COMPOST: "Decomposed organic waste.",
  AIRPOLLUTION: "Harmful gases in atmosphere.",
  WATERPOLLUTION: "Contamination of water bodies.",
  SOILEROSION: "Washing away of topsoil.",
  OVERFISHING: "Depleting fish stocks.",
  DESERTIFICATION: "Spread of deserts on land.",
  RADIATION: "Energy waves harmful in excess.",
  NUCLEARWASTE: "Toxic byproduct of reactors.",
  CHEMICALSPILL: "Hazardous chemical release.",
  INDUSTRIALWASTE: "Byproducts of factories.",
  NOISEPOLLUTION: "Excessive sound levels.",
  GLACIERMELT: "Melting of polar ice.",
  OCEANACIDIFICATION: "Increase in seawater acidity.",
  LANDDEGRADATION: "Decline in soil fertility.",
  URBANSPRAWL: "Uncontrolled city growth.",
  OILSPILL: "Leakage of oil in water.",
  TOXICWASTE: "Harmful waste materials.",
  DEPLETION: "Reduction of natural resources.",
  OVERCONSUMPTION: "Excessive use of resources."
};

const MAX_WRONG = 6;

export default function Hangman() {
  const [word, setWord] = useState("");
  const [guessedLetters, setGuessedLetters] = useState([]);
  const [wrongGuesses, setWrongGuesses] = useState(0);
  const [level, setLevel] = useState(1);
  const [wins, setWins] = useState(0);
  const [score, setScore] = useState(0);
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    resetGame();
  }, []);

  const playSound = async (file) => {
    const { sound } = await Audio.Sound.createAsync(file);
    await sound.playAsync();
  };

  const resetGame = () => {
    const randomWord =
      environmentalWords[Math.floor(Math.random() * environmentalWords.length)];
    setWord(randomWord);
    setGuessedLetters([]);
    setWrongGuesses(0);
    setShowHint(false);
  };

  const handleGuess = (letter) => {
    if (guessedLetters.includes(letter)) return;

    setGuessedLetters((prev) => [...prev, letter]);

    if (word.includes(letter)) {
      playSound(require("../assets/correct.mp3"));
      const allGuessed = word.split("").every((l) => guessedLetters.includes(l) || l === letter);
      if (allGuessed) {
        setScore(score + 10);
        playSound(require("../assets/win.mp3"));
        Alert.alert("You Win!", `The word was "${word}"`, [
          { text: "Next Level", onPress: () => nextLevel() },
        ]);
      }
    } else {
      const newWrong = wrongGuesses + 1;
      setWrongGuesses(newWrong);
      playSound(require("../assets/wrong.mp3"));

      if (newWrong >= MAX_WRONG) {
        playSound(require("../assets/lose.mp3"));
        Alert.alert("Game Over", `The word was "${word}"`, [
          { text: "Try Again", onPress: () => resetGame() },
        ]);
      }
    }
  };

  const nextLevel = () => {
    setWins(wins + 1);
    setLevel(level + 1);
    resetGame();
  };

  const handleHint = () => {
    if (!showHint) {
      setScore(score - 3);
      setShowHint(true);
    }
  };

  const renderWord = () => {
    if (!word) return null;
    return (
      <View style={styles.wordContainer}>
        {word.split("").map((letter, index) => (
          <Text key={index} style={styles.letter}>
            {guessedLetters.includes(letter) ? letter : "_"}
          </Text>
        ))}
      </View>
    );
  };

  const renderKeyboard = () => {
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
    return (
      <View style={styles.keyboard}>
        {alphabet.map((letter) => (
          <TouchableOpacity
            key={letter}
            style={[
              styles.key,
              guessedLetters.includes(letter) && styles.keyDisabled,
            ]}
            onPress={() => handleGuess(letter)}
            disabled={guessedLetters.includes(letter)}
          >
            <Text style={styles.keyText}>{letter}</Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  const renderHangman = () => (
    <View style={styles.hangman}>
      <View style={styles.gallowBase} />
      <View style={styles.gallowPole} />
      <View style={styles.gallowBeam} />
      <View style={styles.gallowRope} />
      {wrongGuesses > 0 && <View style={styles.head} />}
      {wrongGuesses > 1 && <View style={styles.body} />}
      {wrongGuesses > 2 && <View style={styles.leftArm} />}
      {wrongGuesses > 3 && <View style={styles.rightArm} />}
      {wrongGuesses > 4 && <View style={styles.leftLeg} />}
      {wrongGuesses > 5 && <View style={styles.rightLeg} />}
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Hangman</Text>
      <Text style={styles.subtitle}>Level {level} • Wins: {wins} • Score: {score}</Text>
      {renderHangman()}
      <Text style={styles.info}>Guesses left: {MAX_WRONG - wrongGuesses}</Text>
      {renderWord()}

      {/* Hint button */}
      <TouchableOpacity style={styles.hintButton} onPress={handleHint}>
        <Text style={styles.hintText}>Show Hint (-3 pts)</Text>
      </TouchableOpacity>

      {/* Display hint */}
      {showHint && word && (
        <Text style={styles.hintBox}>{hints[word]}</Text>
      )}

      {renderKeyboard()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#ffffff", alignItems: "center", paddingTop: 50 },
  title: { fontSize: 22, fontWeight: "bold", color: "#333333" },
  subtitle: { fontSize: 16, marginBottom: 20, color: "#666666" },
  info: { fontSize: 16, marginVertical: 10, color: "#666666" },
  wordContainer: { flexDirection: "row", justifyContent: "center", marginVertical: 20, flexWrap: "wrap" },
  letter: { fontSize: 26, fontWeight: "bold", marginHorizontal: 5, color: "#333333" },
  keyboard: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", marginTop: 20 },
  key: { width: 35, height: 45, backgroundColor: "#f5f5f5", margin: 4, justifyContent: "center", alignItems: "center", borderRadius: 5, borderWidth: 1, borderColor: "#e0e0e0" },
  keyDisabled: { backgroundColor: "#cccccc" },
  keyText: { fontSize: 18, fontWeight: "bold", color: "#333333" },
  hangman: { width: 200, height: 250, alignItems: "center", marginBottom: 20 },
  gallowBase: { position: "absolute", bottom: 0, width: 120, height: 10, backgroundColor: "#333333" },
  gallowPole: { position: "absolute", bottom: 0, left: 40, width: 10, height: 200, backgroundColor: "#333333" },
  gallowBeam: { position: "absolute", top: 40, left: 40, width: 100, height: 10, backgroundColor: "#333333" },
  gallowRope: { position: "absolute", top: 50, left: 130, width: 2, height: 30, backgroundColor: "#333333" },
  head: { position: "absolute", top: 80, left: 110, width: 40, height: 40, borderRadius: 20, borderWidth: 3, borderColor: "#333333" },
  body: { position: "absolute", top: 120, left: 129, width: 3, height: 60, backgroundColor: "#333333" },
  leftArm: { position: "absolute", top: 130, left: 102, width: 30, height: 3, backgroundColor: "#333333", transform: [{ rotate: "-30deg" }] },
  rightArm: { position: "absolute", top: 130, left: 130, width: 30, height: 3, backgroundColor: "#333333", transform: [{ rotate: "30deg" }] },
  leftLeg: { position: "absolute", top: 185, left: 105, width: 30, height: 3, backgroundColor: "#333333", transform: [{ rotate: "140deg" }] },
  rightLeg: { position: "absolute", top: 185, left: 128, width: 30, height: 3, backgroundColor: "#333333", transform: [{ rotate: "-140deg" }] },
  hintButton: { marginVertical: 10, padding: 8, backgroundColor: "#333333", borderRadius: 5 },
  hintText: { color: "#ffffff", fontWeight: "bold" },
  hintBox: { marginVertical: 10, fontSize: 16, fontStyle: "italic", textAlign: "center", paddingHorizontal: 20, color: "#666666" },
});