import React, {useState, useEffect, useRef} from "react";
import {
    View,
    Text,
    StyleSheet,
    PanResponder,
    Dimensions,
    Image,
    TouchableOpacity,
    StatusBar,
} from "react-native";
import {LinearGradient} from 'expo-linear-gradient'; // Install: expo install expo-linear-gradient

const {width, height} = Dimensions.get("window");
const getRandomX = () => Math.random() * (width - 60);

// Item configurations with asset paths
const WASTE_ITEMS = [
    {type: "waste", emoji: "🍌", asset: require("../assets/banana.png"), name: "Banana Peel"},
    {type: "waste", emoji: "💧", asset: require("../assets/water_bottle.png"), name: "Water Bottle"},
    {type: "waste", emoji: "🥤", asset: require("../assets/soda_can.png"), name: "Soda Can"},
    {type: "waste", emoji: "🍕", asset: require("../assets/pizza_box.png"), name: "Pizza Box"},
    {type: "waste", emoji: "☕", asset: require("../assets/coffee_cup.png"), name: "Coffee Cup"},
    {type: "waste", emoji: "🧻", asset: require("../assets/paper.png"), name: "Crushed Paper"},
];

const GOOD_ITEMS = [
    {type: "good", emoji: "🍎", asset: require("../assets/apple.png"), name: "Fresh Apple"},
    {type: "good", emoji: "🍊", asset: require("../assets/orange.png"), name: "Orange"},
    {type: "good", emoji: "🥕", asset: require("../assets/carrot.png"), name: "Carrot"},
    {type: "good", emoji: "🍞", asset: require("../assets/bread.png"), name: "Fresh Bread"},
];

export default function Game() {
    const [highScore, setHighScore] = useState(0);
    const [items, setItems] = useState([]);
    const [trashPos, setTrashPos] = useState({x: width / 2 - 30, y: height - 140});
    const [lives, setLives] = useState(3);
    const [score, setScore] = useState(0);
    const [gameStarted, setGameStarted] = useState(false);
    const [gameOver, setGameOver] = useState(false);
    const [combo, setCombo] = useState(0);
    const [showCombo, setShowCombo] = useState(false);
    const animationId = useRef(null);
    const {width, height} = Dimensions.get("window");
    const TRASH_SIZE = 60; // ✅ fix: define trash size
    const getRandomX = () => Math.random() * (width - 60);

    useEffect(() => {
        let spawnInterval;
        if (gameStarted && !gameOver) {
            spawnItem(); // Spawn first item immediately
            spawnInterval = setInterval(() => {
                spawnItem();
            }, 1500 - Math.floor(score / 10) * 100); // Spawn every 1.5 seconds, faster with higher score
        }

        return () => {
            if (spawnInterval) clearInterval(spawnInterval);
        };
    }, [gameStarted, gameOver, score]);

    const spawnItem = () => {
        const allItems = [...WASTE_ITEMS, ...GOOD_ITEMS];
        const randomItem = allItems[Math.floor(Math.random() * allItems.length)];

        setItems(prev => [...prev, {
            id: Date.now() + Math.random(), // Unique ID for each item
            x: getRandomX(),
            y: -60,
            ...randomItem,
        }]);
    };

// Add this new function to spawn items at intervals
    const startSpawning = () => {
        const spawnInterval = setInterval(() => {
            spawnItem();
        }, 1500 - Math.floor(score / 10) * 100); // Spawn faster as score increases

        return spawnInterval;
    };

    useEffect(() => {
        if (!gameStarted || gameOver || items.length === 0) return;

        const update = () => {
            setItems((prevItems) => {
                return prevItems.map(item => {
                    const fallSpeed = 4 + Math.floor(score / 10) * 1.5;
                    const newY = item.y + fallSpeed;

                    // Improved collision detection
                    const itemCenterX = item.x + 30;
                    const itemCenterY = newY + 30;
                    const trashCenterX = trashPos.x + 50;
                    const trashCenterY = trashPos.y + 50;

                    const distance = Math.sqrt(
                        Math.pow(itemCenterX - trashCenterX, 2) +
                        Math.pow(itemCenterY - trashCenterY, 2)
                    );

                    if (distance < 65) {
                        if (item.type === "waste") {
                            setScore((s) => s + 1);
                            setCombo((c) => {
                                const newCombo = c + 1;
                                if (newCombo > 1) {
                                    setShowCombo(true);
                                    setTimeout(() => setShowCombo(false), 1000);
                                }
                                return newCombo;
                            });
                        } else {
                            setLives((l) => l - 1);
                            setCombo(0);
                        }
                        return null; // Mark for removal
                    }


                    if (newY >= height) {
                        if (item.type === "waste") {
                            setLives((l) => l - 1);
                            setCombo(0);
                        }
                        return null; // Mark for removal
                    }

                    return {...item, y: newY};
                }).filter(item => item !== null); // Remove null items
            });

            animationId.current = requestAnimationFrame(update);
        };

        animationId.current = requestAnimationFrame(update);
        return () => cancelAnimationFrame(animationId.current);
    }, [trashPos, score, gameStarted, gameOver, items]);
    useEffect(() => {
        if (score > highScore) {
            setHighScore(score);
        }
    }, [score, highScore]);
    useEffect(() => {
        if (lives <= 0 && gameStarted) {
            setGameOver(true);
            setItems([]);
            if (animationId.current) {
                cancelAnimationFrame(animationId.current);
            }
        }
    }, [lives, gameStarted]);

    const resetGame = () => {
        setScore(0);
        setLives(3);
        setCombo(0);
        setItems([]);
        setGameOver(false);
        setGameStarted(true);
        setTrashPos({x: width / 2 - 50, y: height - 150});
    };
    const resetToMenu = () => {
        setScore(0);
        setLives(3);
        setCombo(0);
        setItems([]);
        setGameOver(false);
        setGameStarted(false);
        setTrashPos({x: width / 2 - 50, y: height - 150});
    };

    const panResponder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () => true,
            onMoveShouldSetPanResponder: () => true,
            onPanResponderMove: (_, gesture) => {
                setTrashPos({
                    x: gesture.moveX - TRASH_SIZE / 2,
                    y: gesture.moveY - TRASH_SIZE / 2,
                });
            },
        })
    ).current;

    const getLifeColor = (index) => {
        if (index < lives) return "#FF6B6B";
        return "#FFE0E0";
    };

    if (!gameStarted) {
        return (
            <LinearGradient colors={['#4CAF50', '#81C784']} style={styles.container}>
                <StatusBar barStyle="light-content"/>
                <View style={styles.menuContainer}>
                    <Text style={styles.title}>
                        Clean and Catch <Text style={{fontSize: 34}}>🌱</Text>
                    </Text>
                    <Text style={styles.subtitle}>Sort waste from fresh items!</Text>

                    <View style={styles.instructionsContainer}>
                        <Text style={styles.instructionTitle}>How to Play:</Text>
                        <Text style={styles.instruction}>🗑 Catch waste items in the trash can</Text>
                        <Text style={styles.instruction}>🍎 Avoid catching fresh items</Text>
                        <Text style={styles.instruction}>👆 Touch and drag to move trash can</Text>
                        <Text style={styles.instruction}>❤ You have 3 lives - don't waste them!</Text>
                    </View>

                    <TouchableOpacity style={styles.startButton} onPress={() => setGameStarted(true)}>
                        <Text style={styles.startButtonText}>Start Game</Text>
                    </TouchableOpacity>
                </View>
            </LinearGradient>
        );
    }

    if (gameOver) {
        return (
            <LinearGradient colors={['#FF5722', '#FF8A65']} style={styles.container}>
                <StatusBar barStyle="light-content"/>
                <View style={styles.gameOverContainer}>
                    <Text style={styles.gameOverTitle}>🎮 Game Over!</Text>
                    <Text style={styles.finalScore}>Final Score: {score}</Text>
                    <Text style={styles.highScoreText}>High Score: {highScore}</Text>
                    <Text style={styles.gameOverMessage}>
                        {score === highScore && score > 0 ? "🎉 NEW HIGH SCORE!" :
                            score >= 50 ? "🏆 Eco Champion!" :
                                score >= 25 ? "🌟 Great Job!" :
                                    score >= 10 ? "👍 Good Effort!" : "🌱 Keep Learning!"}
                    </Text>

                    <TouchableOpacity style={styles.playAgainButton} onPress={resetGame}>
                        <Text style={styles.playAgainText}>Play Again</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.menuButton} onPress={resetToMenu}>
                        <Text style={styles.menuButtonText}>Main Menu</Text>
                    </TouchableOpacity>

                </View>
            </LinearGradient>
        );
    }

    return (
        <LinearGradient colors={['#E8F5E8', '#F1F8E9']} style={styles.container}>
            <StatusBar barStyle="dark-content"/>

            {/* Header UI */}
            <View style={styles.header}>
                <View style={styles.scoreContainer}>
                    <Text style={styles.scoreLabel}>Score</Text>
                    <Text style={styles.scoreValue}>{score}</Text>
                    <Text style={styles.highScoreLabel}>Best: {highScore}</Text>
                </View>

                <View style={styles.livesContainer}>
                    {[0, 1, 2].map((index) => (
                        <View
                            key={index}
                            style={[
                                styles.heart,
                                {backgroundColor: getLifeColor(index)}
                            ]}
                        >
                            <Text style={styles.heartText}>♥</Text>
                        </View>
                    ))}
                </View>
            </View>

            {/* Combo display */}
            {showCombo && combo > 1 && (
                <View style={styles.comboContainer}>
                    <Text style={styles.comboText}>🔥 {combo}x COMBO!</Text>
                </View>
            )}

            {/* Game area */}
            <View style={styles.gameArea} {...panResponder.panHandlers}>
                {/* Falling items */}
                {items.map((item) => (
                    <View
                        key={item.id}
                        style={[
                            styles.item,
                            {
                                left: item.x,
                                top: item.y,
                                backgroundColor: item.type === "waste" ? "#C8E6C9" : "#FFECB3",
                                borderColor: item.type === "waste" ? "#4CAF50" : "#FF9800",
                            },
                        ]}
                    >
                        <Image
                            source={item.asset}
                            style={[
                                styles.itemImage,
                                // Custom sizes for specific items
                                item.name === "Water Bottle" && styles.waterBottleImage,
                                item.name === "Pizza Box" && styles.pizzaBoxImage,
                            ]}
                            resizeMode="contain"
                        />
                    </View>
                ))}

                {/* Trash can */}
                <View style={[styles.trashCan, {left: trashPos.x, top: trashPos.y}]}>
                    <View style={styles.trashCanInner}>
                        <Text style={styles.trashCanText}>🗑</Text>
                        <View style={styles.trashCanRim}/>
                    </View>
                </View>
            </View>

            {/* Bottom instruction */}
            <View style={styles.bottomInstruction}>
                <Text style={styles.instructionText}>👆 Touch anywhere to move trash can</Text>
            </View>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    menuContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    title: {
        fontSize: 34,
        fontWeight: 'bold',
        color: 'white',
        marginBottom: 10,
        textShadowColor: 'rgba(0,0,0,0.3)',
        textShadowOffset: {width: 2, height: 2},
        textShadowRadius: 4,
    },
    subtitle: {
        fontSize: 18,
        color: 'white',
        marginBottom: 40,
        textAlign: 'center',
        opacity: 0.9,
    },
    instructionsContainer: {
        backgroundColor: 'rgba(255,255,255,0.2)',
        padding: 20,
        borderRadius: 15,
        marginBottom: 40,
    },
    instructionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: 'white',
        marginBottom: 15,
        textAlign: 'center',
    },
    instruction: {
        fontSize: 16,
        color: 'white',
        marginBottom: 8,
        textAlign: 'center',
    },
    startButton: {
        backgroundColor: 'white',
        paddingHorizontal: 40,
        paddingVertical: 15,
        borderRadius: 25,
        shadowColor: '#000',
        shadowOffset: {width: 0, height: 4},
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
    startButtonText: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#4CAF50',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 40,
        paddingBottom: 20,
        backgroundColor: '#FDF6E3',
    },
    scoreContainer: {
        alignItems: 'center',
        backgroundColor: 'white',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 20,
        shadowColor: '#000',
        shadowOffset: {width: 0, height: 2},
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    scoreLabel: {
        fontSize: 14,
        color: '#666',
        fontWeight: '600',
    },
    scoreValue: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#4CAF50',
    },
    livesContainer: {
        flexDirection: 'row',
        backgroundColor: '#FDF6E3',
    },
    heart: {
        width: 35,
        height: 35,
        borderRadius: 17.5,
        marginLeft: 5,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: {width: 0, height: 2},
        shadowOpacity: 0.2,
        shadowRadius: 3,
        elevation: 3,
    },
    heartText: {
        fontSize: 18,
        color: 'white',
    },
    comboContainer: {
        position: 'absolute',
        top: 120,
        alignSelf: 'center',
        zIndex: 1000,
        backgroundColor: '#FF6B35',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 20,
        shadowColor: '#000',
        shadowOffset: {width: 0, height: 4},
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
    comboText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: 'white',
    },
    gameArea: {
        flex: 1,
        position: 'relative',
        backgroundColor: '#FDF6E3',
    },
    item: {
        position: 'absolute',
        width: 60,
        height: 60,
        borderRadius: 30,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 3,
        shadowColor: '#000',
        shadowOffset: {width: 0, height: 4},
        shadowOpacity: 0.2,
        shadowRadius: 6,
        elevation: 6,
    },
    itemImage: {
        width: 45,
        height: 45,
    },
    waterBottleImage: {
        width: 55,
        height: 60,
    },
    pizzaBoxImage: {
        width: 55,
        height: 50,
    },
    trashCan: {
        position: 'absolute',
        width: 100,
        height: 100,
    },
    trashCanInner: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: '#4CAF50',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: {width: 0, height: 6},
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
        borderWidth: 4,
        borderColor: '#388E3C',
    },
    trashCanText: {
        fontSize: 45,
    },
    trashCanRim: {
        position: 'absolute',
        top: -5,
        width: 108,
        height: 108,
        borderRadius: 54,
        borderWidth: 3,
        borderColor: '#2E7D32',
        backgroundColor: 'transparent',
    },
    bottomInstruction: {
        padding: 15,
        alignItems: 'center',
        backgroundColor: '#FDF6E3',
    },
    instructionText: {
        fontSize: 14,
        color: '#666',
        opacity: 0.8,
    },
    gameOverContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    gameOverTitle: {
        fontSize: 42,
        fontWeight: 'bold',
        color: 'white',
        marginBottom: 20,
        textShadowColor: 'rgba(0,0,0,0.3)',
        textShadowOffset: {width: 2, height: 2},
        textShadowRadius: 4,
    },
    finalScore: {
        fontSize: 24,
        color: 'white',
        marginBottom: 10,
        fontWeight: '600',
    },
    gameOverMessage: {
        fontSize: 18,
        color: 'white',
        marginBottom: 40,
        textAlign: 'center',
    },
    playAgainButton: {
        backgroundColor: 'white',
        paddingHorizontal: 40,
        paddingVertical: 15,
        borderRadius: 25,
        marginBottom: 15,
        shadowColor: '#000',
        shadowOffset: {width: 0, height: 4},
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
    playAgainText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#FF5722',
    },
    menuButton: {
        backgroundColor: 'rgba(255,255,255,0.3)',
        paddingHorizontal: 30,
        paddingVertical: 12,
        borderRadius: 20,
        borderWidth: 2,
        borderColor: 'white',
    },
    menuButtonText: {
        fontSize: 16,
        color: 'white',
        fontWeight: '600',
    },
    highScoreText: {
        fontSize: 18,
        color: 'white',
        marginBottom: 10,
        fontWeight: '500',
        opacity: 0.9,
    },
    highScoreLabel: {
        fontSize: 12,
        color: '#999',
        fontWeight: '500',
        marginTop: 2,
    },
});