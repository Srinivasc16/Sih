import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  FlatList,
  Animated,
  Dimensions,
} from 'react-native';
import { Audio } from 'expo-av';

const TOTAL_LEVELS = 30;
const TIME_PER_QUESTION = 20; // seconds

const QUESTIONS = [
  {
    id: 1,
    question: "What is the main human activity causing climate change?",
    options: ["Deforestation", "Farming", "Burning fossil fuels", "Fishing"],
    answerIndex: 2,
    explanation: "Burning fossil fuels releases greenhouse gases which drive global warming.",
    topic: "Climate Change",
  },
  {
    id: 2,
    question: "Which layer of the atmosphere protects us from most UV radiation?",
    options: ["Thermosphere", "Stratosphere (ozone layer)", "Mesosphere", "Troposphere"],
    answerIndex: 1,
    explanation: "The ozone layer in the stratosphere absorbs harmful UV radiation.",
    topic: "Ozone Layer",
  },
  {
    id: 3,
    question: "Which process returns water from the atmosphere to the Earth?",
    options: ["Evaporation", "Condensation", "Precipitation", "Transpiration"],
    answerIndex: 2,
    explanation: "Precipitation (rain, snow, sleet) returns water to Earth.",
    topic: "Water Cycle",
  },
  {
    id: 4,
    question: "Which gas is the largest contributor to the greenhouse effect?",
    options: ["Carbon dioxide", "Ozone", "Nitrous oxide", "Methane"],
    answerIndex: 0,
    explanation: "Carbon dioxide is the major greenhouse gas driving climate change.",
    topic: "Greenhouse Effect",
  },
  {
    id: 5,
    question: "Which renewable energy comes from sunlight?",
    options: ["Wind energy", "Solar energy", "Hydropower", "Geothermal energy"],
    answerIndex: 1,
    explanation: "Solar energy is harnessed directly from the sun’s rays.",
    topic: "Renewable Energy",
  },
  {
    id: 6,
    question: "Deforestation primarily increases which gas in the atmosphere?",
    options: ["Oxygen", "Nitrogen", "Carbon dioxide", "Methane"],
    answerIndex: 2,
    explanation: "Trees absorb CO₂; cutting them releases more CO₂ into the air.",
    topic: "Deforestation",
  },
  {
    id: 7,
    question: "What is the largest source of marine pollution?",
    options: ["Oil spills", "Plastic waste", "Chemical dumping", "Sewage"],
    answerIndex: 1,
    explanation: "Plastic waste makes up the majority of marine pollution.",
    topic: "Ocean Pollution",
  },
  {
    id: 8,
    question: "Which international agreement aims to limit global warming?",
    options: ["Kyoto Protocol", "Paris Agreement", "Montreal Protocol", "Stockholm Agreement"],
    answerIndex: 1,
    explanation: "The Paris Agreement sets targets to limit warming to well below 2°C.",
    topic: "Climate Policy",
  },
  {
    id: 9,
    question: "Which gas damages the ozone layer the most?",
    options: ["CO₂", "CFCs", "Methane", "SO₂"],
    answerIndex: 1,
    explanation: "Chlorofluorocarbons (CFCs) break down ozone molecules in the stratosphere.",
    topic: "Ozone Depletion",
  },
  {
    id: 10,
    question: "Which is the main cause of acid rain?",
    options: ["CO₂ emissions", "Sulfur dioxide and nitrogen oxides", "Methane release", "Dust storms"],
    answerIndex: 1,
    explanation: "SO₂ and NOₓ combine with water to form acids that fall as rain.",
    topic: "Air Pollution",
  },
  {
    id: 11,
    question: "Which of these is a non-renewable resource?",
    options: ["Wind", "Coal", "Solar", "Hydropower"],
    answerIndex: 1,
    explanation: "Coal is a fossil fuel that cannot be replenished quickly.",
    topic: "Energy",
  },
  {
    id: 12,
    question: "Which practice helps conserve water?",
    options: ["Over-irrigation", "Rainwater harvesting", "Deforestation", "Open drains"],
    answerIndex: 1,
    explanation: "Rainwater harvesting stores water for later use.",
    topic: "Water Conservation",
  },
  {
    id: 13,
    question: "Which type of farming avoids synthetic pesticides and fertilizers?",
    options: ["Industrial farming", "Organic farming", "Monoculture", "Slash-and-burn"],
    answerIndex: 1,
    explanation: "Organic farming uses natural methods instead of synthetic chemicals.",
    topic: "Sustainable Farming",
  },
  {
    id: 14,
    question: "Which gas is released by rice paddies and cattle?",
    options: ["Carbon dioxide", "Methane", "Nitrous oxide", "Oxygen"],
    answerIndex: 1,
    explanation: "Methane is a potent greenhouse gas released by livestock and rice fields.",
    topic: "Agriculture",
  },
  {
    id: 15,
    question: "What is the main cause of coral bleaching?",
    options: ["Overfishing", "Oil spills", "Rising ocean temperatures", "Plastic waste"],
    answerIndex: 2,
    explanation: "Corals expel algae when stressed by higher ocean temperatures.",
    topic: "Marine Ecosystems",
  },
  {
    id: 16,
    question: "Which is the best way to manage biodegradable waste?",
    options: ["Open burning", "Composting", "Landfilling", "Dumping in water bodies"],
    answerIndex: 1,
    explanation: "Composting turns biodegradable waste into useful fertilizer.",
    topic: "Waste Management",
  },
  {
    id: 17,
    question: "What percentage of Earth’s water is freshwater?",
    options: ["2.5%", "10%", "25%", "50%"],
    answerIndex: 0,
    explanation: "Only about 2.5% of Earth’s water is freshwater; the rest is saline.",
    topic: "Water Resources",
  },
  {
    id: 18,
    question: "Which ecosystem stores the most carbon?",
    options: ["Grasslands", "Deserts", "Forests", "Wetlands"],
    answerIndex: 2,
    explanation: "Forests are the largest terrestrial carbon sinks.",
    topic: "Forests",
  },
  {
    id: 19,
    question: "What is the main driver of species extinction?",
    options: ["Habitat loss", "Predation", "Volcanic eruptions", "Genetic mutations"],
    answerIndex: 0,
    explanation: "Habitat loss from deforestation, farming, and urbanization drives extinction.",
    topic: "Biodiversity",
  },
  {
    id: 20,
    question: "Which pollutant is most harmful to human lungs?",
    options: ["PM2.5 (fine particulate matter)", "Ozone", "Carbon monoxide", "CO₂"],
    answerIndex: 0,
    explanation: "PM2.5 particles penetrate deep into lungs and harm health.",
    topic: "Air Quality",
  },
  {
    id: 21,
    question: "Which energy source comes from Earth’s internal heat?",
    options: ["Nuclear", "Geothermal", "Solar", "Hydropower"],
    answerIndex: 1,
    explanation: "Geothermal energy is heat from Earth’s interior.",
    topic: "Renewable Energy",
  },
  {
    id: 22,
    question: "Which of these is a greenhouse gas?",
    options: ["Nitrogen", "Oxygen", "Carbon dioxide", "Argon"],
    answerIndex: 2,
    explanation: "Carbon dioxide traps heat in the atmosphere.",
    topic: "Climate Change",
  },
  {
    id: 23,
    question: "Which country leads in wind power generation?",
    options: ["India", "USA", "China", "Germany"],
    answerIndex: 2,
    explanation: "China is the world leader in wind power capacity.",
    topic: "Renewable Energy",
  },
  {
    id: 24,
    question: "What is the primary cause of desertification?",
    options: ["Heavy rainfall", "Deforestation and overgrazing", "Volcanoes", "Snow melting"],
    answerIndex: 1,
    explanation: "Loss of vegetation due to overuse turns fertile land into desert.",
    topic: "Land Degradation",
  },
  {
    id: 25,
    question: "Which practice reduces soil erosion?",
    options: ["Overgrazing", "Afforestation", "Deforestation", "Mining"],
    answerIndex: 1,
    explanation: "Planting trees (afforestation) stabilizes soil and prevents erosion.",
    topic: "Soil Conservation",
  },
  {
    id: 26,
    question: "Which pollutant mainly comes from vehicles?",
    options: ["Sulfur dioxide", "Carbon monoxide", "Methane", "Ammonia"],
    answerIndex: 1,
    explanation: "Vehicles emit carbon monoxide from incomplete fuel combustion.",
    topic: "Air Pollution",
  },
  {
    id: 27,
    question: "What is the term for reducing, reusing, and recycling waste?",
    options: ["3Rs", "Eco-balance", "Waste neutrality", "Green cycle"],
    answerIndex: 0,
    explanation: "The 3Rs promote sustainable waste management.",
    topic: "Sustainability",
  },
  {
    id: 28,
    question: "Which is the main greenhouse gas from agriculture?",
    options: ["Methane", "Carbon dioxide", "Ozone", "CFCs"],
    answerIndex: 0,
    explanation: "Agriculture releases methane from livestock and rice fields.",
    topic: "Agriculture",
  },
  {
    id: 29,
    question: "Which environmental problem is caused by excess nitrogen fertilizers?",
    options: ["Eutrophication", "Ozone depletion", "Deforestation", "Acid rain"],
    answerIndex: 0,
    explanation: "Excess nutrients cause algal blooms and eutrophication in water bodies.",
    topic: "Water Pollution",
  },
  {
    id: 30,
    question: "Which action helps reduce plastic pollution?",
    options: ["Using single-use plastics", "Choosing reusable alternatives and proper disposal", "Dumping in rivers", "Open burning"],
    answerIndex: 1,
    explanation: "Using reusable products and proper disposal prevents plastic pollution.",
    topic: "Plastic Pollution",
  },
];

function shuffleArray(array) {
  let shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export default function EnvQuiz30() {
  const [questions, setQuestions] = useState([]);
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TIME_PER_QUESTION);
  const [selected, setSelected] = useState(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [explanation, setExplanation] = useState('');
  const [completed, setCompleted] = useState(false);
  const timerRef = useRef(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    setQuestions(shuffleArray(QUESTIONS));
    startTimer();
    animateEntry();
    return () => {
      clearInterval(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (timeLeft === 0 && !showAnswer) {
      setShowAnswer(true);
      setSelected(null);
      setExplanation(questions[level - 1].explanation);
      playWrong();
      setTimeout(() => goNext(false), 2500);
    }
  }, [timeLeft, showAnswer]);

  useEffect(() => {
    if (timeLeft <= 5 && timeLeft > 0) {
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [timeLeft]);

  function animateEntry() {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }

  async function playCorrect() {
    try {
      const { sound } = await Audio.Sound.createAsync(require('../assets/correct.mp3'));
      await sound.playAsync();
    } catch (e) {}
  }

  async function playWrong() {
    try {
      const { sound } = await Audio.Sound.createAsync(require('../assets/wrong.mp3'));
      await sound.playAsync();
    } catch (e) {}
  }

  async function playComplete() {
    try {
      const { sound } = await Audio.Sound.createAsync(require('../assets/complete.mp3'));
      await sound.playAsync();
    } catch (e) {}
  }

  function startTimer() {
    clearInterval(timerRef.current);
    setTimeLeft(TIME_PER_QUESTION);
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
  }

  function answerQuestion(index) {
    if (showAnswer) return;
    setSelected(index);
    setShowAnswer(true);

    const currentQ = questions[level - 1];
    const correct = index === currentQ.answerIndex;
    setExplanation(currentQ.explanation);

    if (correct) {
      const points = 10 + Math.max(0, timeLeft);
      setScore((s) => s + points);
      playCorrect();
    } else {
      playWrong();
    }

    setTimeout(() => goNext(correct), 2500);
  }

  function goNext() {
    clearInterval(timerRef.current);
    if (level >= TOTAL_LEVELS) {
      setCompleted(true);
      playComplete();
      return;
    }
    setLevel((l) => l + 1);
    setSelected(null);
    setShowAnswer(false);
    setExplanation('');
    fadeAnim.setValue(0);
    slideAnim.setValue(50);
    animateEntry();
    startTimer();
  }

  function restart() {
    clearInterval(timerRef.current);
    setQuestions(shuffleArray(QUESTIONS));
    setLevel(1);
    setScore(0);
    setSelected(null);
    setShowAnswer(false);
    setCompleted(false);
    setExplanation('');
    setTimeLeft(TIME_PER_QUESTION);
    fadeAnim.setValue(0);
    slideAnim.setValue(50);
    animateEntry();
    startTimer();
  }

  if (questions.length === 0) return null;
  const current = questions[level - 1];
  const progress = (level / TOTAL_LEVELS) * 100;
  const timeProgress = (timeLeft / TIME_PER_QUESTION) * 100;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header with gradient background */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.headerText}>Environment Quiz</Text>
          <View style={styles.levelBadge}>
            <Text style={styles.levelText}>Level {level}</Text>
          </View>
        </View>
        <Text style={styles.topicText}>{current.topic}</Text>
        
        {/* Progress bar */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${progress}%` }]} />
          </View>
          <Text style={styles.progressLabel}>{level}/{TOTAL_LEVELS}</Text>
        </View>
      </View>

      {/* Timer and Score */}
      <View style={styles.statsContainer}>
        <Animated.View style={[styles.timerContainer, { transform: [{ scale: pulseAnim }] }]}>
          <View style={styles.timerCircle}>
            <View style={styles.timerBar}>
              <View style={[styles.timerFill, { width: `${timeProgress}%` }]} />
            </View>
            <Text style={[styles.timerText, timeLeft <= 5 && styles.timerUrgent]}>
              {timeLeft}s
            </Text>
          </View>
        </Animated.View>
        
        <View style={styles.scoreContainer}>
          <Text style={styles.scoreLabel}>Score</Text>
          <Text style={styles.scoreValue}>{score.toLocaleString()}</Text>
        </View>
      </View>

      {/* Question Card */}
      <Animated.View 
        style={[
          styles.questionCard,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }]
          }
        ]}
      >
        <Text style={styles.questionText}>{current.question}</Text>

        <FlatList
          data={current.options}
          keyExtractor={(_, i) => String(i)}
          showsVerticalScrollIndicator={false}
          renderItem={({ item, index }) => {
            const isSelected = selected === index;
            const isCorrect = current.answerIndex === index;
            let optionStyle = [styles.optionButton];

            if (showAnswer) {
              if (isCorrect) {
                optionStyle.push(styles.correctOption);
              } else if (isSelected && !isCorrect) {
                optionStyle.push(styles.wrongOption);
              } else {
                optionStyle.push(styles.disabledOption);
              }
            } else if (isSelected) {
              optionStyle.push(styles.selectedOption);
            }

            return (
              <TouchableOpacity
                style={optionStyle}
                onPress={() => answerQuestion(index)}
                disabled={showAnswer}
                activeOpacity={0.7}
              >
                <View style={styles.optionContent}>
                  <View style={styles.optionLetter}>
                    <Text style={styles.optionLetterText}>
                      {String.fromCharCode(65 + index)}
                    </Text>
                  </View>
                  <Text style={styles.optionText}>{item}</Text>
                </View>
              </TouchableOpacity>
            );
          }}
        />

        {showAnswer && explanation !== '' && (
          <Animated.View style={[styles.explanationContainer, { opacity: fadeAnim }]}>
            <Text style={styles.explanationLabel}>Explanation</Text>
            <Text style={styles.explanationText}>{explanation}</Text>
          </Animated.View>
        )}
      </Animated.View>

      {/* Completion Modal */}
      {completed && (
        <View style={styles.completionOverlay}>
          <View style={styles.completionModal}>
            <Text style={styles.completionTitle}>Quiz Complete!</Text>
            <View style={styles.finalScoreContainer}>
              <Text style={styles.finalScoreLabel}>Final Score</Text>
              <Text style={styles.finalScoreValue}>{score.toLocaleString()}</Text>
            </View>
            <TouchableOpacity 
              style={styles.restartButton} 
              onPress={restart}
              activeOpacity={0.8}
            >
              <Text style={styles.restartButtonText}>Start New Quiz</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  header: {
    backgroundColor: '#1E293B',
    paddingTop: 20,
    paddingBottom: 24,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  headerText: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  levelBadge: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  levelText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  topicText: {
    fontSize: 16,
    color: '#94A3B8',
    marginBottom: 16,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  progressBar: {
    flex: 1,
    height: 6,
    backgroundColor: '#334155',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#10B981',
    borderRadius: 3,
  },
  progressLabel: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '600',
    minWidth: 40,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  timerContainer: {
    alignItems: 'center',
  },
  timerCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#1E293B',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  timerBar: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    right: 8,
    height: 4,
    backgroundColor: '#334155',
    borderRadius: 2,
    overflow: 'hidden',
  },
  timerFill: {
    height: '100%',
    backgroundColor: '#F59E0B',
    borderRadius: 2,
  },
  timerText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  timerUrgent: {
    color: '#EF4444',
  },
  scoreContainer: {
    alignItems: 'flex-end',
  },
  scoreLabel: {
    fontSize: 12,
    color: '#94A3B8',
    fontWeight: '600',
    marginBottom: 4,
  },
  scoreValue: {
    fontSize: 24,
    fontWeight: '800',
    color: '#10B981',
  },
  questionCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginBottom: 20,
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 16,
  },
  questionText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
    lineHeight: 28,
    marginBottom: 24,
  },
  optionButton: {
    backgroundColor: '#F8FAFC',
    borderWidth: 2,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    marginBottom: 12,
    overflow: 'hidden',
  },
  selectedOption: {
    borderColor: '#3B82F6',
    backgroundColor: '#EFF6FF',
  },
  correctOption: {
    borderColor: '#10B981',
    backgroundColor: '#ECFDF5',
  },
  wrongOption: {
    borderColor: '#EF4444',
    backgroundColor: '#FEF2F2',
  },
  disabledOption: {
    opacity: 0.5,
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  optionLetter: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  optionLetterText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#475569',
  },
  optionText: {
    flex: 1,
    fontSize: 16,
    color: '#374151',
    lineHeight: 24,
  },
  explanationContainer: {
    marginTop: 20,
    padding: 16,
    backgroundColor: '#F0F9FF',
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#3B82F6',
  },
  explanationLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#3B82F6',
    textTransform: 'uppercase',
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  explanationText: {
    fontSize: 14,
    color: '#1F2937',
    lineHeight: 20,
  },
  completionOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  completionModal: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    width: '100%',
    maxWidth: 300,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.3,
    shadowRadius: 40,
    elevation: 20,
  },
  completionTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1F2937',
    marginBottom: 24,
    textAlign: 'center',
  },
  finalScoreContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  finalScoreLabel: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '600',
    marginBottom: 8,
  },
  finalScoreValue: {
    fontSize: 36,
    fontWeight: '900',
    color: '#10B981',
  },
  restartButton: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 16,
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  restartButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});