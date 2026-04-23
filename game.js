<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Snake Game</title>
    <style>
        body {
            background-color: #2c3e50;
            color: #ecf0f1;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            height: 100vh;
            margin: 0;
        }

        h1 {
            margin-top: 0;
            text-shadow: 2px 2px 4px rgba(0,0,0,0.5);
        }

        #game-container {
            position: relative;
        }

        canvas {
            background-color: #34495e;
            border: 4px solid #2ecc71;
            border-radius: 5px;
            box-shadow: 0 0 20px rgba(0,0,0,0.5);
        }

        #score-board {
            font-size: 24px;
            font-weight: bold;
            margin-bottom: 10px;
        }

        #game-over {
            display: none;
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background-color: rgba(0, 0, 0, 0.8);
            padding: 20px;
            border-radius: 10px;
            text-align: center;
            border: 2px solid #e74c3c;
        }

        button {
            background-color: #2ecc71;
            color: white;
            border: none;
            padding: 10px 20px;
            font-size: 16px;
            border-radius: 5px;
            cursor: pointer;
            margin-top: 10px;
        }

        button:hover {
            background-color: #27ae60;
        }

        .controls-hint {
            margin-top: 15px;
            color: #bdc3c7;
            font-size: 14px;
        }
    </style>
</head>
<body>

    <h1>Snake.io Clone</h1>
    
    <div id="score-board">Score: <span id="score">0</span></div>

    <div id="game-container">
        <canvas id="gameCanvas" width="400" height="400"></canvas>
        <div id="game-over">
            <h2>Game Over!</h2>
            <button onclick="resetGame()">Play Again</button>
        </div>
    </div>

    <div class="controls-hint">Use Arrow Keys or W, A, S, D to move</div>

    <script>
        const canvas = document.getElementById("gameCanvas");
        const ctx = canvas.getContext("2d");
        const scoreElement = document.getElementById("score");
        const gameOverScreen = document.getElementById("game-over");

        // Game settings
        const gridSize = 20;
        const tileCount = canvas.width / gridSize;
        let gameSpeed = 100;
        let gameLoop;

        // Snake variables
        let snake = [];
        let dx = 0;
        let dy = 0;

        // Food variables
        let foodX;
        let foodY;

        // Score
        let score = 0;
        let changingDirection = false;

        function initGame() {
            // Starting position (center)
            snake = [
                { x: 10, y: 10 },
                { x: 10, y: 11 },
                { x: 10, y: 12 }
            ];
            dx = 0;
            dy = -1;
            score = 0;
            scoreElement.innerText = score;
            gameOverScreen.style.display = "none";
            
            spawnFood();
            
            if (gameLoop) clearTimeout(gameLoop);
            main();
        }

        function main() {
            if (checkGameOver()) {
                gameOverScreen.style.display = "block";
                return;
            }

            changingDirection = false;
            
            gameLoop = setTimeout(function() {
                clearCanvas();
                drawFood();
                moveSnake();
                drawSnake();
                main();
            }, gameSpeed);
        }

        function clearCanvas() {
            ctx.fillStyle = "#34495e";
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }

        function drawSnake() {
            snake.forEach((part, index) => {
                // Head is a different color
                ctx.fillStyle = index === 0 ? "#27ae60" : "#2ecc71";
                ctx.strokeStyle = "#2c3e50";
                
                // Draw rounded rectangle for snake parts
                ctx.fillRect(part.x * gridSize, part.y * gridSize, gridSize, gridSize);
                ctx.strokeRect(part.x * gridSize, part.y * gridSize, gridSize, gridSize);
            });
        }

        function moveSnake() {
            // Create new head based on current direction
            const head = { x: snake[0].x + dx, y: snake[0].y + dy };
            snake.unshift(head); // Add new head

            // Check if snake ate food
            if (head.x === foodX && head.y === foodY) {
                score += 10;
                scoreElement.innerText = score;
                spawnFood();
                // Increase speed slightly as you score
                if (gameSpeed > 50) gameSpeed -= 2;
            } else {
                snake.pop(); // Remove tail if no food eaten
            }
        }

        function spawnFood() {
            foodX = Math.floor(Math.random() * tileCount);
            foodY = Math.floor(Math.random() * tileCount);
            
            // Ensure food doesn't spawn on the snake
            snake.forEach(function has_snake_eaten_food(part) {
                const has_eaten = part.x == foodX && part.y == foodY;
                if (has_eaten) spawnFood();
            });
        }

        function drawFood() {
            ctx.fillStyle = "#e74c3c";
            ctx.strokeStyle = "#c0392b";
            
            // Draw an apple-like circle
            ctx.beginPath();
            ctx.arc(foodX * gridSize + gridSize/2, foodY * gridSize + gridSize/2, gridSize/2 - 2, 0, 2 * Math.PI);
            ctx.fill();
            ctx.stroke();
        }

        function checkGameOver() {
            // Wall collision
            if (snake[0].x < 0 || snake[0].x >= tileCount || snake[0].y < 0 || snake[0].y >= tileCount) {
                return true;
            }

            // Self collision (start checking from index 4 because head can't touch first 3 parts)
            for (let i = 4; i < snake.length; i++) {
                if (snake[i].x === snake[0].x && snake[i].y === snake[0].y) {
                    return true;
                }
            }
            return false;
        }

        function changeDirection(event) {
            const LEFT_KEY = 37;
            const RIGHT_KEY = 39;
            const UP_KEY = 38;
            const DOWN_KEY = 40;
            
            const W_KEY = 87;
            const A_KEY = 65;
            const S_KEY = 83;
            const D_KEY = 68;

            if (changingDirection) return;
            
            const keyPressed = event.keyCode;
            const goingUp = dy === -1;
            const goingDown = dy === 1;
            const goingRight = dx === 1;
            const goingLeft = dx === -1;

            if ((keyPressed === LEFT_KEY || keyPressed === A_KEY) && !goingRight) {
                dx = -1;
                dy = 0;
                changingDirection = true;
            }
            if ((keyPressed === UP_KEY || keyPressed === W_KEY) && !goingDown) {
                dx = 0;
                dy = -1;
                changingDirection = true;
            }
            if ((keyPressed === RIGHT_KEY || keyPressed === D_KEY) && !goingLeft) {
                dx = 1;
                dy = 0;
                changingDirection = true;
            }
            if ((keyPressed === DOWN_KEY || keyPressed === S_KEY) && !goingUp) {
                dx = 0;
                dy = 1;
                changingDirection = true;
            }
        }

        function resetGame() {
            gameSpeed = 100;
            initGame();
        }

        // Listen for keyboard input
        document.addEventListener("keydown", changeDirection);

        // Start the game for the first time
        initGame();
    </script>
</body>
</html>