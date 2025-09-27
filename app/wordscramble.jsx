import React, { useState, useEffect, useRef } from "react";
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  Alert, 
  Animated,
  Dimensions,
  StatusBar,
  SafeAreaView,
  ScrollView
} from "react-native";
import { Audio } from "expo-av";
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

// Sample 10 words for demo (expand to 50)
const words = [
  { word: "pollution", hint: "Introduction of harmful substances into the environment." },
  { word: "deforestation", hint: "The removal of trees and forests for land use." },
  { word: "climatechange", hint: "Long-term changes in temperature and weather patterns." },
  { word: "recycling", hint: "Process of converting waste into reusable material." },
  { word: "biodiversity", hint: "Variety of living species in an ecosystem." },
  { word: "ozonedepletion", hint: "Thinning of the ozone layer due to CFCs." },
  { word: "globalwarming", hint: "Increase in Earth's average surface temperature." },
  { word: "conservation", hint: "Protection and preservation of natural resources." },
  { word: "wastemanagement", hint: "Proper collection, treatment, and disposal of waste." },
  { word: "acidrain", hint: "Rainfall with acidic components harming plants and water bodies." }
];

// Shuffle letters
const shuffleWord = (word) => {
  let arr = word.split("");
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.join("");
};

export default function wordscramble() {
  const [currentWord, setCurrentWord] = useState({});
  const [scrambledWord, setScrambledWord] = useState("");
  const [input, setInput] = useState("");
  const [score, setScore] = useState(100);
  const [hintVisible, setHintVisible] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [level, setLevel] = useState(1);
  const [wordsCompleted, setWordsCompleted] = useState(0);

  const timerRef = useRef(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(1)).current;

  const [correctSound, setCorrectSound] = useState();
  const [wrongSound, setWrongSound] = useState();
  const [timeUpSound, setTimeUpSound] = useState();

  // Load all sounds
  useEffect(() => {
    const loadSounds = async () => {
      try {
        const correct = new Audio.Sound();
        await correct.loadAsync(require("../assets/correct.mp3"));
        setCorrectSound(correct);

        const wrong = new Audio.Sound();
        await wrong.loadAsync(require("../assets/wrong.mp3"));
        setWrongSound(wrong);

        const timeup = new Audio.Sound();
        await timeup.loadAsync(require("../assets/timeout.mp3"));
        setTimeUpSound(timeup);
      } catch (error) {
        console.log("Error loading sounds:", error);
      }
    };
    loadSounds();
    pickNewWord();
    
    return () => {
      correctSound && correctSound.unloadAsync();
      wrongSound && wrongSound.unloadAsync();
      timeUpSound && timeUpSound.unloadAsync();
    };
  }, []);

  // Animate word entrance
  useEffect(() => {
    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();
  }, [currentWord]);

  // Timer animation
  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: 0,
      duration: 30000,
      useNativeDriver: false,
    }).start();
  }, [currentWord]);

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev === 1) {
          clearInterval(timerRef.current);
          playSound(timeUpSound);
          handleTimeUp();
          return 30;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [currentWord]);

  const handleTimeUp = () => {
    Alert.alert(
      "⏰ Time's Up!", 
      `The correct word was "${currentWord.word}"`,
      [{ text: "Continue", onPress: pickNewWord }],
      { cancelable: false }
    );
  };

  const pickNewWord = () => {
    const wordObj = words[Math.floor(Math.random() * words.length)];
    setCurrentWord(wordObj);
    setScrambledWord(shuffleWord(wordObj.word));
    setInput("");
    setHintVisible(false);
    setTimeLeft(30);
    
    // Reset animations
    fadeAnim.setValue(0);
    scaleAnim.setValue(0.8);
    progressAnim.setValue(1);
    
    // Update level based on words completed
    const newLevel = Math.floor(wordsCompleted / 5) + 1;
    setLevel(newLevel);
  };

  const playSound = async (sound) => {
    try { 
      if (sound) {
        await sound.replayAsync(); 
      }
    } catch (e) { 
      console.log("Sound error:", e); 
    }
  };

  const animateSuccess = () => {
    Animated.sequence([
      Animated.spring(scaleAnim, {
        toValue: 1.2,
        friction: 4,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 4,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const checkAnswer = () => {
    if (input.toLowerCase() === currentWord.word.toLowerCase()) {
      playSound(correctSound);
      clearInterval(timerRef.current);
      animateSuccess();
      
      const timeBonus = Math.floor(timeLeft / 3);
      const totalPoints = 10 + timeBonus;
      
      Alert.alert(
        "🎉 Correct!", 
        `Well done! +${totalPoints} points (${timeBonus} time bonus)`,
        [{ text: "Next Word", onPress: () => {
          setWordsCompleted(prev => prev + 1);
          pickNewWord();
        }}],
        { cancelable: false }
      );
      setScore(prev => prev + totalPoints);
    } else {
      playSound(wrongSound);
      Alert.alert(
        "❌ Incorrect", 
        "Try again! -2 points",
        [{ text: "OK" }]
      );
      setScore(prev => Math.max(0, prev - 2));
    }
  };

  const showHint = () => {
    setHintVisible(true);
    setScore(prev => Math.max(0, prev - 5));
  };

  const getTimerColor = () => {
    if (timeLeft > 20) return '#4CAF50';
    if (timeLeft > 10) return '#FF9800';
    return '#F44336';
  };

  const getProgressWidth = () => {
    return (timeLeft / 30) * 100;
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1B5E20" />
      
      <LinearGradient
        colors={['#1B5E20', '#2E7D32', '#4CAF50']}
        style={styles.gradient}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>🌱 EcoWord Challenge</Text>
            <View style={styles.levelContainer}>
              <Text style={styles.levelText}>Level {level}</Text>
              <Text style={styles.wordsCompletedText}>{wordsCompleted} words completed</Text>
            </View>
          </View>

          {/* Score Display */}
          <View style={styles.scoreContainer}>
            <Text style={styles.scoreLabel}>Score</Text>
            <Text style={styles.scoreValue}>{score}</Text>
          </View>

          {/* Timer */}
          <View style={styles.timerContainer}>
            <View style={styles.timerBar}>
              <Animated.View 
                style={[
                  styles.timerProgress, 
                  { 
                    width: `${getProgressWidth()}%`,
                    backgroundColor: getTimerColor() 
                  }
                ]} 
              />
            </View>
            <Text style={[styles.timerText, { color: getTimerColor() }]}>
              {timeLeft}s
            </Text>
          </View>

          {/* Main Game Area */}
          <Animated.View 
            style={[
              styles.gameArea,
              {
                opacity: fadeAnim,
                transform: [{ scale: scaleAnim }]
              }
            ]}
          >
            {/* Scrambled Word */}
            <View style={styles.wordContainer}>
              <Text style={styles.wordLabel}>Unscramble this word:</Text>
              <View style={styles.scrambledContainer}>
                {scrambledWord.split('').map((letter, index) => (
                  <View key={index} style={styles.letterBox}>
                    <Text style={styles.letter}>{letter.toUpperCase()}</Text>
                  </View>
                ))}
              </View>
            </View>

           

            {/* Input */}
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Type your answer here..."
                placeholderTextColor="#81C784"
                value={input}
                onChangeText={setInput}
                autoCapitalize="none"
                autoCorrect={false}
                onSubmitEditing={checkAnswer}
              />
            </View>

            {/* Buttons */}
            <View style={styles.buttonContainer}>
              <TouchableOpacity 
                style={styles.submitButton} 
                onPress={checkAnswer}
                activeOpacity={0.8}
              >
                <Text style={styles.submitButtonText}>✓ Submit Answer</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[
                  styles.hintButton, 
                  hintVisible && styles.hintButtonDisabled
                ]} 
                onPress={showHint} 
                disabled={hintVisible}
                activeOpacity={0.8}
              >
                <Text style={[
                  styles.hintButtonText,
                  hintVisible && styles.hintButtonTextDisabled
                ]}>
                  💡 Hint (-5 pts)
                </Text>
              </TouchableOpacity>
            </View>
             {/* Hint */}
            {hintVisible && (
              <Animated.View style={styles.hintContainer}>
                <Text style={styles.hintLabel}>💡 Hint:</Text>
                <Text style={styles.hintText}>{currentWord.hint}</Text>
              </Animated.View>
            )}
          </Animated.View>
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1B5E20',
  },
  gradient: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 10,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  levelContainer: {
    alignItems: 'center',
  },
  levelText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#E8F5E8',
  },
  wordsCompletedText: {
    fontSize: 14,
    color: '#C8E6C9',
    marginTop: 2,
  },
  scoreContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 20,
    padding: 10,
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  scoreLabel: {
    fontSize: 10,
    color: '#E8F5E8',
    fontWeight: '500',
  },
  scoreValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 5,
  },
  timerContainer: {
    marginBottom: 30,
    alignItems: 'center',
  },
  timerBar: {
    width: '100%',
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 10,
  },
  timerProgress: {
    height: '100%',
    borderRadius: 4,
  },
  timerText: {
    fontSize: 24,
    fontWeight: 'bold',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  gameArea: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 25,
    padding: 25,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  wordContainer: {
    alignItems: 'center',
    marginBottom: 25,
  },
  wordLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2E7D32',
    marginBottom: 15,
  },
  scrambledContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
  },
  letterBox: {
    backgroundColor: '#4CAF50',
    borderRadius: 12,
    padding: 10,
    margin: 3,
    minWidth: 40,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  letter: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  hintContainer: {
    backgroundColor: '#FFF3E0',
    borderRadius: 15,
    padding: 15,
    marginBottom: 30,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
  },
  hintLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#E65100',
    marginBottom: 5,
  },
  hintText: {
    fontSize: 15,
    color: '#BF360C',
    fontStyle: 'italic',
    lineHeight: 20,
  },
  inputContainer: {
    marginBottom: 25,
  },
  input: {
    borderWidth: 2,
    borderColor: '#4CAF50',
    borderRadius: 15,
    padding: 15,
    fontSize: 18,
    backgroundColor: '#F1F8E9',
    color: '#1B5E20',
    textAlign: 'center',
    fontWeight: '500',
  },
  buttonContainer: {
    gap: 12,
  },
  submitButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 15,
    padding: 18,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  hintButton: {
    backgroundColor: '#FF9800',
    borderRadius: 15,
    padding: 15,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  hintButtonDisabled: {
    backgroundColor: '#BDBDBD',
    shadowOpacity: 0,
    elevation: 0,
  },
  hintButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  hintButtonTextDisabled: {
    color: '#757575',
  },
});