const canvas = document.getElementById("snakeGame");
const ctx = canvas.getContext("2d");
const scoreElement = document.getElementById("scoreVal");
const levelElement = document.getElementById("levelVal");
const hiScoreElement = document.getElementById("hiScoreVal");
const eatSound = document.getElementById("eatSound");
const deadSound = document.getElementById("deadSound");
const bgMusic = document.getElementById("bgMusic");

const box = 20;
let score = 0;
let level = 1;
let currentSpeed = 180;
let snake = [{ x: 9 * box, y: 10 * box }];
let food = { x: Math.floor(Math.random() * 17 + 1) * box, y: Math.floor(Math.random() * 17 + 1) * box };
let particles = [];
let snakeColor = localStorage.getItem("selectedSkin") || "#39ff14";
let d = "RIGHT";
let gameStarted = false;
let gameInterval;

// High Score Load
let hiScore = localStorage.getItem("snakeHiScore") || 0;
hiScoreElement.innerText = hiScore;

// Keyboard Controls
document.addEventListener("keydown", (e) => {
    if (!gameStarted && [37, 38, 39, 40].includes(e.keyCode)) {
        startGame();
    }
    if (e.keyCode == 37 && d != "RIGHT") d = "LEFT";
    else if (e.keyCode == 38 && d != "DOWN") d = "UP";
    else if (e.keyCode == 39 && d != "LEFT") d = "RIGHT";
    else if (e.keyCode == 40 && d != "UP") d = "DOWN";
});

function startGame() {
    gameStarted = true;
    if(bgMusic) bgMusic.play();
    runGame();
}

function setSkin(color) {
    // Logic to prevent selecting locked skins
    if (color === '#ffd700' && level < 5) return;
    if (color === '#ff0033' && level < 10) return;
    
    snakeColor = color;
    localStorage.setItem("selectedSkin", color);
}

function createParticles(x, y) {
    for (let i = 0; i < 8; i++) {
        particles.push({
            x: x + box/2,
            y: y + box/2,
            xv: (Math.random() - 0.5) * 5,
            yv: (Math.random() - 0.5) * 5,
            life: 20,
            color: "#ff00ff"
        });
    }
}

function handleParticles() {
    for (let i = particles.length - 1; i >= 0; i--) {
        let p = particles[i];
        p.x += p.xv;
        p.y += p.yv;
        p.life--;
        if (p.life <= 0) {
            particles.splice(i, 1);
        } else {
            ctx.fillStyle = p.color;
            ctx.fillRect(p.x, p.y, 3, 3);
        }
    }
}

function runGame() {
    if (!gameStarted) return;
    draw();
    // setTimeout automatically uses the updated currentSpeed on the next call
    gameInterval = setTimeout(runGame, currentSpeed);
}

function setDir(dir) {
    if (!gameStarted) startGame();
    if (dir == "LEFT" && d != "RIGHT") d = "LEFT";
    if (dir == "UP" && d != "DOWN") d = "UP";
    if (dir == "RIGHT" && d != "LEFT") d = "RIGHT";
    if (dir == "DOWN" && d != "UP") d = "DOWN";
}

function draw() {
    ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    handleParticles();

    // Skin Unlock Check
    const goldBtn = document.getElementById("goldSkin");
    const rubyBtn = document.getElementById("rubySkin");
    
    if (level >= 5 && goldBtn) goldBtn.classList.remove("locked");
    if (level >= 10 && rubyBtn) rubyBtn.classList.remove("locked");

    // Draw Snake
    snake.forEach((seg, i) => {
        ctx.fillStyle = (i == 0) ? snakeColor : "rgba(255,255,255,0.2)";
        ctx.shadowBlur = (i == 0) ? 15 : 0;
        ctx.shadowColor = snakeColor;
        ctx.fillRect(seg.x, seg.y, box - 2, box - 2);
        ctx.shadowBlur = 0;
    });

    // Draw Food
    ctx.fillStyle = "#ff00ff";
    ctx.shadowBlur = 10;
    ctx.shadowColor = "#ff00ff";
    ctx.fillRect(food.x + 5, food.y + 5, 10, 10);
    ctx.shadowBlur = 0;

    let snakeX = snake[0].x;
    let snakeY = snake[0].y;

    if (d == "LEFT") snakeX -= box;
    if (d == "UP") snakeY -= box;
    if (d == "RIGHT") snakeX += box;
    if (d == "DOWN") snakeY += box;

    // Eat Food Logic
    if (snakeX == food.x && snakeY == food.y) {
        score++;
        if(eatSound) eatSound.play();
        createParticles(food.x, food.y);
        scoreElement.innerText = score;
        
        if (score > hiScore) {
            hiScore = score;
            localStorage.setItem("snakeHiScore", hiScore);
            hiScoreElement.innerText = hiScore;
        }

        // SPEED INCREASE LOGIC
        if (score % 5 == 0) {
            level++;
            if(levelElement) levelElement.innerText = level;
            // Decrease interval to go faster
            currentSpeed = Math.max(60, currentSpeed - 15);
        }
        
        food = { 
            x: Math.floor(Math.random() * 17 + 1) * box, 
            y: Math.floor(Math.random() * 17 + 1) * box 
        };
    } else {
        snake.pop();
    }

    let newHead = { x: snakeX, y: snakeY };

    // Death Check
    if (snakeX < 0 || snakeY < 0 || snakeX >= canvas.width || snakeY >= canvas.height || 
        snake.some(seg => seg.x === newHead.x && seg.y === newHead.y)) {
        
        if(deadSound) deadSound.play();
        if(bgMusic) bgMusic.pause();
        clearTimeout(gameInterval);
        gameStarted = false;
        document.getElementById("restart-menu").style.display = "flex";
        return;
    }
    
    snake.unshift(newHead);
}