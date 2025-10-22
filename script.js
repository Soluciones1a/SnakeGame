// ========================================
// CULEBRITA SOLUCIONES 1A - LÓGICA DEL JUEGO
// ========================================

// Variables principales del juego
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('current-score');
const highScoreElement = document.getElementById('high-score');
const gameOverElement = document.getElementById('game-over-message');
const finalScoreElement = document.getElementById('final-score');
const skyContainer = document.getElementById('sky-container');

// Configuración del juego
const GRID_SIZE = 20;
const CANVAS_WIDTH = canvas.width;
const CANVAS_HEIGHT = canvas.height;
const TILE_COUNT_X = CANVAS_WIDTH / GRID_SIZE;
const TILE_COUNT_Y = CANVAS_HEIGHT / GRID_SIZE;

// Estado del juego
let gameState = {
    snake: [{ x: 10, y: 10 }],
    food: { x: 15, y: 15 },
    direction: { x: 0, y: 0 },
    score: 0,
    highScore: parseInt(localStorage.getItem('culebritaHighScore')) || 0,
    gameRunning: false,
    gameSpeed: 150
};

// Colores del juego con temática cyberpunk
const COLORS = {
    snake: '#00ff00',        // Verde neón para el cuerpo
    snakeHead: '#00ffff',    // Cian neón para la cabeza
    snakeEyes: '#ffffff',    // Blanco para los ojos
    food: '#0066ff',         // Azul brillante para la comida
    background: '#000011',   // Fondo oscuro
    grid: '#001122'          // Líneas de cuadrícula sutiles
};

// ========================================
// FUNCIONES DE INICIALIZACIÓN
// ========================================

/**
 * Inicializa el juego y todos sus componentes
 */
function initializeGame() {
    console.log('🐍 Iniciando Culebrita Soluciones 1A...');
    
    // Configurar puntuación
    updateScoreDisplay();
    
    // Generar comida inicial
    generateFood();
    
    // Crear aviones de fondo
    createBackgroundAirplanes();
    
    // Iniciar el juego automáticamente
    startGame();
    
    // Configurar controles
    setupControls();
}

/**
 * Inicia el bucle principal del juego
 */
function startGame() {
    gameState.gameRunning = true;
    gameState.snake = [{ x: 10, y: 10 }];
    gameState.direction = { x: 0, y: 0 };
    gameState.score = 0;
    updateScoreDisplay();
    hideGameOverMessage();
    
    console.log('🎮 Juego iniciado');
    gameLoop();
}

/**
 * Configura los controles del teclado
 */
function setupControls() {
    document.addEventListener('keydown', handleKeyPress);
    console.log('⌨️ Controles configurados');
}

/**
 * Maneja las pulsaciones de teclas
 */
function handleKeyPress(event) {
    if (!gameState.gameRunning) return;
    
    const key = event.key;
    const currentDir = gameState.direction;
    
    // Prevenir giros de 180 grados
    switch (key) {
        case 'ArrowUp':
            if (currentDir.y !== 1) {
                gameState.direction = { x: 0, y: -1 };
            }
            break;
        case 'ArrowDown':
            if (currentDir.y !== -1) {
                gameState.direction = { x: 0, y: 1 };
            }
            break;
        case 'ArrowLeft':
            if (currentDir.x !== 1) {
                gameState.direction = { x: -1, y: 0 };
            }
            break;
        case 'ArrowRight':
            if (currentDir.x !== -1) {
                gameState.direction = { x: 1, y: 0 };
            }
            break;
    }
}

// ========================================
// FUNCIONES DE DIBUJO
// ========================================

/**
 * Dibuja la cabeza de la culebrita con ojos direccionales
 */
function drawSnakeHead(head) {
    const x = head.x * GRID_SIZE;
    const y = head.y * GRID_SIZE;
    
    // Dibujar cabeza con efecto neón
    ctx.fillStyle = COLORS.snakeHead;
    ctx.shadowColor = COLORS.snakeHead;
    ctx.shadowBlur = 15;
    ctx.fillRect(x + 2, y + 2, GRID_SIZE - 4, GRID_SIZE - 4);
    ctx.shadowBlur = 0;
    
    // Dibujar ojos direccionales
    drawSnakeEyes(head, x, y);
}

/**
 * Dibuja los ojos de la culebrita orientados según la dirección
 */
function drawSnakeEyes(head, x, y) {
    const centerX = x + GRID_SIZE / 2;
    const centerY = y + GRID_SIZE / 2;
    const eyeSize = 4;
    const eyeDistance = 6;
    
    ctx.fillStyle = COLORS.snakeEyes;
    ctx.shadowColor = COLORS.snakeEyes;
    ctx.shadowBlur = 8;
    
    // Calcular posición de los ojos según la dirección
    let eye1X, eye1Y, eye2X, eye2Y;
    
    if (gameState.direction.x === 1) { // Derecha
        eye1X = centerX + 2;
        eye1Y = centerY - eyeDistance/2;
        eye2X = centerX + 2;
        eye2Y = centerY + eyeDistance/2;
    } else if (gameState.direction.x === -1) { // Izquierda
        eye1X = centerX - 2;
        eye1Y = centerY - eyeDistance/2;
        eye2X = centerX - 2;
        eye2Y = centerY + eyeDistance/2;
    } else if (gameState.direction.y === -1) { // Arriba
        eye1X = centerX - eyeDistance/2;
        eye1Y = centerY - 2;
        eye2X = centerX + eyeDistance/2;
        eye2Y = centerY - 2;
    } else if (gameState.direction.y === 1) { // Abajo
        eye1X = centerX - eyeDistance/2;
        eye1Y = centerY + 2;
        eye2X = centerX + eyeDistance/2;
        eye2Y = centerY + 2;
    } else { // Dirección neutral (inicio)
        eye1X = centerX - eyeDistance/2;
        eye1Y = centerY - 2;
        eye2X = centerX + eyeDistance/2;
        eye2Y = centerY - 2;
    }
    
    // Dibujar los dos ojos
    ctx.beginPath();
    ctx.arc(eye1X, eye1Y, eyeSize, 0, 2 * Math.PI);
    ctx.fill();
    
    ctx.beginPath();
    ctx.arc(eye2X, eye2Y, eyeSize, 0, 2 * Math.PI);
    ctx.fill();
    
    ctx.shadowBlur = 0;
}

/**
 * Dibuja el cuerpo de la culebrita
 */
function drawSnakeBody() {
    ctx.fillStyle = COLORS.snake;
    ctx.shadowColor = COLORS.snake;
    ctx.shadowBlur = 10;
    
    for (let i = 1; i < gameState.snake.length; i++) {
        const segment = gameState.snake[i];
        const x = segment.x * GRID_SIZE;
        const y = segment.y * GRID_SIZE;
        ctx.fillRect(x + 2, y + 2, GRID_SIZE - 4, GRID_SIZE - 4);
    }
    
    ctx.shadowBlur = 0;
}

/**
 * Dibuja la comida azul brillante
 */
function drawFood() {
    const x = gameState.food.x * GRID_SIZE;
    const y = gameState.food.y * GRID_SIZE;
    
    // Dibujar comida con efecto neón azul
    ctx.fillStyle = COLORS.food;
    ctx.shadowColor = COLORS.food;
    ctx.shadowBlur = 20;
    ctx.fillRect(x + 2, y + 2, GRID_SIZE - 4, GRID_SIZE - 4);
    ctx.shadowBlur = 0;
    
    // Dibujar símbolo de manzana en el centro
    ctx.fillStyle = '#ffffff';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('🍎', x + GRID_SIZE/2, y + GRID_SIZE/2 + 4);
}

/**
 * Limpia el canvas y dibuja el fondo
 */
function clearCanvas() {
    ctx.fillStyle = COLORS.background;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    // Dibujar cuadrícula sutil
    ctx.strokeStyle = COLORS.grid;
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= TILE_COUNT_X; i++) {
        ctx.beginPath();
        ctx.moveTo(i * GRID_SIZE, 0);
        ctx.lineTo(i * GRID_SIZE, CANVAS_HEIGHT);
        ctx.stroke();
    }
    for (let i = 0; i <= TILE_COUNT_Y; i++) {
        ctx.beginPath();
        ctx.moveTo(0, i * GRID_SIZE);
        ctx.lineTo(CANVAS_WIDTH, i * GRID_SIZE);
        ctx.stroke();
    }
}

// ========================================
// LÓGICA DEL JUEGO
// ========================================

/**
 * Genera comida en una posición aleatoria
 */
function generateFood() {
    let newFood;
    do {
        newFood = {
            x: Math.floor(Math.random() * TILE_COUNT_X),
            y: Math.floor(Math.random() * TILE_COUNT_Y)
        };
    } while (isPositionOccupied(newFood));
    
    gameState.food = newFood;
    console.log('🍎 Nueva comida generada en:', newFood);
}

/**
 * Verifica si una posición está ocupada por la serpiente
 */
function isPositionOccupied(position) {
    return gameState.snake.some(segment => 
        segment.x === position.x && segment.y === position.y
    );
}

/**
 * Mueve la culebrita según la dirección actual
 */
function moveSnake() {
    if (gameState.direction.x === 0 && gameState.direction.y === 0) return;
    
    const head = { ...gameState.snake[0] };
    head.x += gameState.direction.x;
    head.y += gameState.direction.y;
    
    // Verificar colisiones con bordes
    if (head.x < 0 || head.x >= TILE_COUNT_X || head.y < 0 || head.y >= TILE_COUNT_Y) {
        gameOver();
        return;
    }
    
    // Verificar colisiones con el cuerpo
    if (gameState.snake.some(segment => segment.x === head.x && segment.y === head.y)) {
        gameOver();
        return;
    }
    
    gameState.snake.unshift(head);
    
    // Verificar si comió la comida
    if (head.x === gameState.food.x && head.y === gameState.food.y) {
        gameState.score += 10;
        updateScoreDisplay();
        generateFood();
        console.log('🍎 ¡Comida consumida! Puntuación:', gameState.score);
    } else {
        gameState.snake.pop();
    }
}

/**
 * Actualiza la pantalla de puntuación
 */
function updateScoreDisplay() {
    scoreElement.textContent = gameState.score;
    highScoreElement.textContent = gameState.highScore;
}

/**
 * Maneja el fin del juego
 */
function gameOver() {
    console.log('💀 Game Over! Puntuación final:', gameState.score);
    
    gameState.gameRunning = false;
    
    // Actualizar mejor puntuación
    if (gameState.score > gameState.highScore) {
        gameState.highScore = gameState.score;
        localStorage.setItem('culebritaHighScore', gameState.highScore);
        updateScoreDisplay();
    }
    
    // Mostrar mensaje de game over
    showGameOverMessage();
    
    // Reiniciar automáticamente después de 3 segundos
    setTimeout(() => {
        console.log('🔄 Reiniciando juego automáticamente...');
        startGame();
    }, 3000);
}

/**
 * Muestra el mensaje de game over
 */
function showGameOverMessage() {
    finalScoreElement.textContent = gameState.score;
    gameOverElement.classList.remove('game-over-hidden');
    gameOverElement.classList.add('game-over-visible');
}

/**
 * Oculta el mensaje de game over
 */
function hideGameOverMessage() {
    gameOverElement.classList.add('game-over-hidden');
    gameOverElement.classList.remove('game-over-visible');
}

// ========================================
// EFECTOS VISUALES DE FONDO
// ========================================

/**
 * Crea los aviones de fondo con animaciones
 */
function createBackgroundAirplanes() {
    // Limpiar aviones existentes
    skyContainer.innerHTML = '';
    
    // Crear 5 aviones con diferentes características
    for (let i = 0; i < 5; i++) {
        const airplane = document.createElement('div');
        airplane.className = 'airplane';
        airplane.innerHTML = '✈';
        airplane.style.top = Math.random() * 80 + 10 + '%';
        airplane.style.animationDelay = Math.random() * 20 + 's';
        airplane.style.animationDuration = (Math.random() * 15 + 20) + 's';
        skyContainer.appendChild(airplane);
    }
    
    console.log('✈️ Aviones de fondo creados');
}

// ========================================
// BUCLE PRINCIPAL DEL JUEGO
// ========================================

/**
 * Bucle principal del juego
 */
function gameLoop() {
    if (!gameState.gameRunning) return;
    
    // Limpiar y dibujar
    clearCanvas();
    drawSnakeBody();
    drawSnakeHead(gameState.snake[0]);
    drawFood();
    
    // Mover la serpiente
    moveSnake();
    
    // Continuar el bucle
    setTimeout(gameLoop, gameState.gameSpeed);
}

// ========================================
// INICIALIZACIÓN AUTOMÁTICA
// ========================================

// Iniciar el juego cuando se carga la página
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Culebrita Soluciones 1A cargado');
    initializeGame();
});

// Iniciar también si el DOM ya está listo
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeGame);
} else {
    initializeGame();
}