// Game 4: Breakout Brick Breaker
// Native HTML5 Canvas + Synth Tones

(function() {
    let audioCtx = null;
    function playSound(freq, type, duration, enabled) {
        if (!enabled) return;
        try {
            if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            if (audioCtx.state === 'suspended') audioCtx.resume();
            
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            
            osc.type = type || 'sine';
            osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
            
            gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
            
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            
            osc.start();
            osc.stop(audioCtx.currentTime + duration);
        } catch (e) {
            console.warn("Audio blocked.");
        }
    }

    window.initBrickBreaker = function(canvas, soundEnabled, onGameOver, onScore) {
        const ctx = canvas.getContext('2d');
        let animationFrameId = null;
        let isMuted = !soundEnabled;

        let width = canvas.offsetWidth;
        let height = canvas.offsetHeight;
        canvas.width = width;
        canvas.height = height;

        // Paddle specs
        let paddleWidth = 100;
        const paddleHeight = 12;
        let paddleX = (width - paddleWidth) / 2;
        const paddleSpeed = 8;
        let rightPressed = false;
        let leftPressed = false;

        // Ball specs
        let balls = [];
        let score = 0;
        let lives = 3;
        let gameOver = false;
        let level = 1;
        let levelComplete = false;

        // Bricks specs
        const brickRows = 5;
        let brickCols = 10;
        const brickPadding = 6;
        const brickOffsetTop = 50;
        const brickOffsetLeft = 15;
        let brickWidth = (width - (brickOffsetLeft * 2) - (brickPadding * (brickCols - 1))) / brickCols;
        const brickHeight = 18;
        let bricks = [];

        // Power-ups
        let powerups = [];
        const POWERUP_TYPES = [
            { type: 'wide', color: '#00f2fe', label: 'W' }, // Wide paddle
            { type: 'multiball', color: '#feca57', label: 'M' }, // Spawns extra balls
            { type: 'sticky', color: '#10b981', label: 'S' } // Sticky paddle
        ];

        // Controls
        function keyDownHandler(e) {
            if (e.code === 'ArrowRight' || e.code === 'KeyD') {
                rightPressed = true;
            } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
                leftPressed = true;
            } else if (e.code === 'Space') {
                e.preventDefault();
                releaseStickyBalls();
            }
        }

        function keyUpHandler(e) {
            if (e.code === 'ArrowRight' || e.code === 'KeyD') {
                rightPressed = false;
            } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
                leftPressed = false;
            }
        }

        function mouseMoveHandler(e) {
            const rect = canvas.getBoundingClientRect();
            const relativeX = e.clientX - rect.left;
            if (relativeX > 0 && relativeX < width) {
                paddleX = relativeX - paddleWidth / 2;
            }
        }

        window.addEventListener('keydown', keyDownHandler);
        window.addEventListener('keyup', keyUpHandler);
        canvas.addEventListener('mousemove', mouseMoveHandler);

        function resetGame() {
            score = 0;
            lives = 3;
            level = 1;
            gameOver = false;
            levelComplete = false;
            paddleWidth = 100;
            paddleX = (width - paddleWidth) / 2;
            
            initBricks();
            resetBalls();
            powerups = [];
            
            playSound(520, 'sine', 0.25, !isMuted);
        }

        function nextLevel() {
            level++;
            levelComplete = false;
            paddleWidth = 100;
            paddleX = (width - paddleWidth) / 2;
            
            initBricks();
            resetBalls();
            powerups = [];
            
            playSound(880, 'sine', 0.3, !isMuted);
        }

        function resetBalls() {
            balls = [{
                x: width / 2,
                y: height - 35,
                dx: 3 + Math.random() * 2 * (Math.random() > 0.5 ? 1 : -1),
                dy: -4 - level * 0.5,
                radius: 7,
                color: '#fff',
                sticky: true
            }];
        }

        function releaseStickyBalls() {
            balls.forEach(ball => {
                if (ball.sticky) {
                    ball.sticky = false;
                    ball.dy = -4 - level * 0.5;
                }
            });
        }

        function initBricks() {
            bricks = [];
            brickWidth = (width - (brickOffsetLeft * 2) - (brickPadding * (brickCols - 1))) / brickCols;
            
            const colors = ['#ff0844', '#ff7675', '#feca57', '#1dd1a1', '#00f2fe'];
            for (let r = 0; r < brickRows; r++) {
                bricks[r] = [];
                for (let c = 0; c < brickCols; c++) {
                    bricks[r][c] = {
                        x: 0,
                        y: 0,
                        status: 1, // 1 = visible
                        color: colors[r % colors.length]
                    };
                }
            }
        }

        function movePaddle() {
            if (rightPressed && paddleX < width - paddleWidth) {
                paddleX += paddleSpeed;
            } else if (leftPressed && paddleX > 0) {
                paddleX -= paddleSpeed;
            }
        }

        function updatePhysics() {
            if (gameOver || levelComplete) return;

            movePaddle();

            // Update Powerups
            for (let i = powerups.length - 1; i >= 0; i--) {
                const pu = powerups[i];
                pu.y += 2.5; // drop speed
                
                // Collect check
                if (pu.y + 10 >= height - paddleHeight - 20 && pu.y - 10 <= height - 20) {
                    if (pu.x >= paddleX && pu.x <= paddleX + paddleWidth) {
                        applyPowerup(pu.type);
                        powerups.splice(i, 1);
                        continue;
                    }
                }
                
                // Out of screen
                if (pu.y > height) {
                    powerups.splice(i, 1);
                }
            }

            // Update Balls
            let activeBricks = 0;
            for (let r = 0; r < brickRows; r++) {
                for (let c = 0; c < brickCols; c++) {
                    if (bricks[r][c].status === 1) activeBricks++;
                }
            }

            if (activeBricks === 0) {
                levelComplete = true;
                return;
            }

            for (let i = balls.length - 1; i >= 0; i--) {
                const ball = balls[i];
                
                if (ball.sticky) {
                    // Stick to paddle
                    ball.x = paddleX + paddleWidth / 2;
                    ball.y = height - 20 - ball.radius;
                    continue;
                }

                // Update position
                ball.x += ball.dx;
                ball.y += ball.dy;

                // Wall bounces
                if (ball.x + ball.radius > width || ball.x - ball.radius < 0) {
                    ball.dx = -ball.dx;
                    playSound(380, 'sine', 0.04, !isMuted);
                }
                if (ball.y - ball.radius < 0) {
                    ball.dy = -ball.dy;
                    playSound(380, 'sine', 0.04, !isMuted);
                }

                // Paddle bounce
                if (ball.y + ball.radius >= height - 20 && ball.y - ball.radius <= height - 20 + paddleHeight) {
                    if (ball.x >= paddleX && ball.x <= paddleX + paddleWidth) {
                        // Compute bounce angle based on hitting position
                        const hitPos = (ball.x - (paddleX + paddleWidth/2)) / (paddleWidth/2);
                        ball.dx = hitPos * 5;
                        ball.dy = -Math.abs(ball.dy); // force go up
                        
                        // Check Sticky powerup
                        if (ball.stickyPower) {
                            ball.sticky = true;
                        }
                        
                        playSound(420, 'triangle', 0.08, !isMuted);
                    }
                }

                // Bricks collisions
                for (let r = 0; r < brickRows; r++) {
                    for (let c = 0; c < brickCols; c++) {
                        const b = bricks[r][c];
                        if (b.status === 1) {
                            if (ball.x + ball.radius > b.x && ball.x - ball.radius < b.x + brickWidth &&
                                ball.y + ball.radius > b.y && ball.y - ball.radius < b.y + brickHeight) {
                                
                                b.status = 0;
                                ball.dy = -ball.dy;
                                
                                score += 10;
                                playSound(600, 'sine', 0.05, !isMuted);
                                if (typeof onScore === 'function') onScore(score);

                                // Chance to drop powerup
                                if (Math.random() < 0.25) {
                                    spawnPowerup(b.x + brickWidth/2, b.y + brickHeight);
                                }
                                break;
                            }
                        }
                    }
                }

                // Out of screen bottom
                if (ball.y - ball.radius > height) {
                    balls.splice(i, 1);
                }
            }

            // Lose life if no balls left
            if (balls.length === 0) {
                lives--;
                playSound(180, 'sawtooth', 0.35, !isMuted);
                if (lives <= 0) {
                    gameOver = true;
                    if (typeof onGameOver === 'function') onGameOver(score);
                } else {
                    resetBalls();
                }
            }
        }

        function spawnPowerup(x, y) {
            const randType = POWERUP_TYPES[Math.floor(Math.random() * POWERUP_TYPES.length)];
            powerups.push({
                x: x,
                y: y,
                type: randType.type,
                color: randType.color,
                label: randType.label
            });
        }

        function applyPowerup(type) {
            playSound(780, 'sine', 0.12, !isMuted);
            if (type === 'wide') {
                paddleWidth = 150;
                // Shrink back to normal in 8 seconds
                setTimeout(() => {
                    if (!gameOver) paddleWidth = 100;
                }, 8000);
            } else if (type === 'multiball') {
                if (balls.length > 0) {
                    const base = balls[0];
                    balls.push(
                        { x: base.x, y: base.y, dx: base.dx - 1.5, dy: -Math.abs(base.dy), radius: 7, color: '#ffb199', sticky: false },
                        { x: base.x, y: base.y, dx: base.dx + 1.5, dy: -Math.abs(base.dy), radius: 7, color: '#ffb199', sticky: false }
                    );
                }
            } else if (type === 'sticky') {
                balls.forEach(ball => ball.stickyPower = true);
                setTimeout(() => {
                    balls.forEach(ball => ball.stickyPower = false);
                }, 10000);
            }
        }

        // Render Frame
        function draw() {
            animationFrameId = requestAnimationFrame(draw);
            updatePhysics();

            // Clear
            ctx.fillStyle = '#12131e';
            ctx.fillRect(0, 0, width, height);

            // Draw Bricks
            for (let r = 0; r < brickRows; r++) {
                for (let c = 0; c < brickCols; c++) {
                    const b = bricks[r][c];
                    if (b.status === 1) {
                        const brickX = c * (brickWidth + brickPadding) + brickOffsetLeft;
                        const brickY = r * (brickHeight + brickPadding) + brickOffsetTop;
                        b.x = brickX;
                        b.y = brickY;
                        
                        ctx.fillStyle = b.color;
                        ctx.beginPath();
                        ctx.roundRect(brickX, brickY, brickWidth, brickHeight, 4);
                        ctx.fill();
                    }
                }
            }

            // Draw Paddle (Glow Accent)
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#00f2fe';
            ctx.fillStyle = '#00f2fe';
            ctx.beginPath();
            ctx.roundRect(paddleX, height - 20, paddleWidth, paddleHeight, 6);
            ctx.fill();
            ctx.shadowBlur = 0;

            // Draw Balls
            balls.forEach(ball => {
                ctx.fillStyle = ball.color;
                ctx.beginPath();
                ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
                ctx.fill();
            });

            // Draw Powerups
            powerups.forEach(pu => {
                ctx.fillStyle = pu.color;
                ctx.beginPath();
                ctx.arc(pu.x, pu.y, 10, 0, Math.PI * 2);
                ctx.fill();
                
                ctx.fillStyle = '#111';
                ctx.font = '800 11px Outfit, sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(pu.label, pu.x, pu.y);
            });

            // Draw HUD Info (Lives, Score, Level)
            ctx.fillStyle = '#ffffff';
            ctx.font = '800 14px Outfit, sans-serif';
            ctx.textAlign = 'left';
            ctx.fillText(`Score: ${score}`, 20, 25);
            ctx.fillText(`Level: ${level}`, width / 2 - 30, 25);
            
            ctx.textAlign = 'right';
            ctx.fillText(`Lives: ${'❤️'.repeat(lives)}`, width - 20, 25);

            if (gameOver) {
                ctx.fillStyle = 'rgba(0,0,0,0.7)';
                ctx.fillRect(0, 0, width, height);

                ctx.fillStyle = '#ff0844';
                ctx.font = '800 36px Outfit, sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText('GAME OVER', width / 2, height / 2 - 20);

                ctx.fillStyle = '#ffffff';
                ctx.font = '600 15px Plus Jakarta Sans, sans-serif';
                ctx.fillText('Click inside or refresh to Restart', width / 2, height / 2 + 20);
            }

            if (levelComplete) {
                ctx.fillStyle = 'rgba(0,0,0,0.7)';
                ctx.fillRect(0, 0, width, height);

                ctx.fillStyle = '#10b981';
                ctx.font = '800 36px Outfit, sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText('LEVEL CLEAR!', width / 2, height / 2 - 20);

                ctx.fillStyle = '#ffffff';
                ctx.font = '600 15px Plus Jakarta Sans, sans-serif';
                ctx.fillText('Click inside to load Next Level', width / 2, height / 2 + 20);
            }
        }

        function handleCanvasClick() {
            if (gameOver) {
                resetGame();
            } else if (levelComplete) {
                nextLevel();
            } else {
                releaseStickyBalls();
            }
        }

        canvas.addEventListener('click', handleCanvasClick);

        resetGame();
        draw();

        return {
            destroy: () => {
                if (animationFrameId) cancelAnimationFrame(animationFrameId);
                window.removeEventListener('keydown', keyDownHandler);
                window.removeEventListener('keyup', keyUpHandler);
                canvas.removeEventListener('mousemove', mouseMoveHandler);
                canvas.removeEventListener('click', handleCanvasClick);
            },
            setSound: (enabled) => {
                isMuted = !enabled;
            },
            resize: () => {
                width = canvas.offsetWidth;
                height = canvas.offsetHeight;
                canvas.width = width;
                canvas.height = height;
                brickWidth = (width - (brickOffsetLeft * 2) - (brickPadding * (brickCols - 1))) / brickCols;
                paddleX = (width - paddleWidth) / 2;
            }
        };
    };
})();
