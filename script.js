// Canvas setup
const canvas = document.getElementById('pongCanvas');
const ctx = canvas.getContext('2d');

// Game objects
const paddleHeight = 80;
const paddleWidth = 10;
const ballSize = 8;
const ballSpeed = 4;
const paddleSpeed = 6;

// Paddle objects
const player = {
    x: 20,
    y: canvas.height / 2 - paddleHeight / 2,
    width: paddleWidth,
    height: paddleHeight,
    dy: 0,
    score: 0
};

const computer = {
    x: canvas.width - 20 - paddleWidth,
    y: canvas.height / 2 - paddleHeight / 2,
    width: paddleWidth,
    height: paddleHeight,
    dy: 0,
    score: 0
};

// Ball object
const ball = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    size: ballSize,
    dx: ballSpeed,
    dy: ballSpeed,
    speed: ballSpeed
};

// Game state
let gameRunning = false;
let keys = {};

// Event listeners for keyboard input
document.addEventListener('keydown', (e) => {
    keys[e.key] = true;

    // Spacebar to start/pause
    if (e.key === ' ') {
        e.preventDefault();
        gameRunning = !gameRunning;
    }
});

document.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

// Mouse movement for paddle control
canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mouseY = e.clientY - rect.top;

    // Move player paddle based on mouse
    player.y = mouseY - paddleHeight / 2;
    player.y = Math.max(0, Math.min(player.y, canvas.height - paddleHeight));
});

// Update function
function update() {
    if (!gameRunning) return;

    // Player paddle control with arrow keys
    if (keys['ArrowUp'] && player.y > 0) {
        player.y -= paddleSpeed;
    }
    if (keys['ArrowDown'] && player.y < canvas.height - paddleHeight) {
        player.y += paddleSpeed;
    }

    // Computer AI - follows the ball
    const computerCenter = computer.y + paddleHeight / 2;
    const ballCenter = ball.y;
    const aiSpeed = 3.5;

    if (computerCenter < ballCenter - 35) {
        computer.y += aiSpeed;
    } else if (computerCenter > ballCenter + 35) {
        computer.y -= aiSpeed;
    }

    // Keep computer paddle in bounds
    computer.y = Math.max(0, Math.min(computer.y, canvas.height - paddleHeight));

    // Ball movement
    ball.x += ball.dx;
    ball.y += ball.dy;

    // Ball collision with top and bottom walls
    if (ball.y - ball.size < 0 || ball.y + ball.size > canvas.height) {
        ball.dy = -ball.dy;
        ball.y = Math.max(ball.size, Math.min(ball.y, canvas.height - ball.size));
    }

    // Ball collision with player paddle
    if (
        ball.x - ball.size < player.x + player.width &&
        ball.y > player.y &&
        ball.y < player.y + paddleHeight
    ) {
        ball.dx = -ball.dx;
        ball.dx = Math.abs(ball.dx); // Ensure it goes right
        ball.x = player.x + player.width + ball.size;

        // Add spin based on where ball hits paddle
        const hitPos = (ball.y - (player.y + paddleHeight / 2)) / (paddleHeight / 2);
        ball.dy += hitPos * 2;
    }

    // Ball collision with computer paddle
    if (
        ball.x + ball.size > computer.x &&
        ball.y > computer.y &&
        ball.y < computer.y + paddleHeight
    ) {
        ball.dx = -ball.dx;
        ball.dx = -Math.abs(ball.dx); // Ensure it goes left
        ball.x = computer.x - ball.size;

        // Add spin based on where ball hits paddle
        const hitPos = (ball.y - (computer.y + paddleHeight / 2)) / (paddleHeight / 2);
        ball.dy += hitPos * 2;
    }

    // Ball limit speed
    const maxSpeed = ballSpeed + 2;
    if (Math.abs(ball.dy) > maxSpeed) {
        ball.dy = maxSpeed * Math.sign(ball.dy);
    }

    // Ball goes out of bounds (left side - computer scores)
    if (ball.x - ball.size < 0) {
        computer.score++;
        resetBall();
    }

    // Ball goes out of bounds (right side - player scores)
    if (ball.x + ball.size > canvas.width) {
        player.score++;
        resetBall();
    }

    // Update score display
    document.getElementById('playerScore').textContent = player.score;
    document.getElementById('computerScore').textContent = computer.score;
}

// Reset ball to center
function resetBall() {
    ball.x = canvas.width / 2;
    ball.y = canvas.height / 2;
    ball.dx = ballSpeed * (Math.random() > 0.5 ? 1 : -1);
    ball.dy = ballSpeed * (Math.random() > 0.5 ? 1 : -1);
    gameRunning = false; // Pause game on score
}

// Draw function
function draw() {
    // Clear canvas with dark background
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw center line
    ctx.strokeStyle = '#00d4ff';
    ctx.setLineDash([10, 10]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw paddles
    ctx.fillStyle = '#00d4ff';
    ctx.fillRect(player.x, player.y, player.width, player.height);
    ctx.fillRect(computer.x, computer.y, computer.width, computer.height);

    // Draw ball with glow effect
    ctx.shadowColor = '#00d4ff';
    ctx.shadowBlur = 15;
    ctx.fillStyle = '#00d4ff';
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Draw status text
    ctx.fillStyle = '#00d4ff';
    ctx.font = '16px Arial';
    ctx.textAlign = 'center';
    if (!gameRunning) {
        ctx.font = 'bold 20px Arial';
        ctx.fillText('PRESS SPACE TO START', canvas.width / 2, 30);
    } else {
        ctx.font = '14px Arial';
        ctx.fillText('SPACE TO PAUSE', canvas.width / 2, 30);
    }
}

// Game loop
function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

// Start the game
gameLoop();