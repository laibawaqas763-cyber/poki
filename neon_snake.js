// Game 2: Neon Snake Engine (Single & Local 2-Player support)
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
            
            gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
            
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            
            osc.start();
            osc.stop(audioCtx.currentTime + duration);
        } catch (e) {
            console.warn("Web Audio API blocked.");
        }
    }

    window.initNeonSnake = function(canvas, soundEnabled, onGameOver, onScore) {
        const ctx = canvas.getContext('2d');
        let animationFrameId = null;
        let isMuted = !soundEnabled;

        // Dimensions
        let width = canvas.offsetWidth;
        let height = canvas.offsetHeight;
        canvas.width = width;
        canvas.height = height;

        // Grid parameters
        const gridSize = 20;
        let cols = Math.floor(width / gridSize);
        let rows = Math.floor(height / gridSize);

        // Game states: 'menu', 'playing', 'paused', 'gameover'
        let mode = 'menu'; // 'menu', 'playing', 'paused', 'gameover'
        let isTwoPlayer = false;
        let score = 0;
        let p2Score = 0;
        let winnerText = '';

        // Game loop speed controllers
        let lastUpdateTime = 0;
        let updateInterval = 100; // ms per tick

        // Player Snakes definition
        let snake1 = {
            body: [],
            dir: { x: 1, y: 0 },
            nextDir: { x: 1, y: 0 },
            color: '#00f2fe',
            dead: false
        };

        let snake2 = {
            body: [],
            dir: { x: -1, y: 0 },
            nextDir: { x: -1, y: 0 },
            color: '#ff0844',
            dead: false
        };

        // Food
        let foods = [];
        const maxFoods = 2;

        // Controls
        function handleKeyDown(e) {
            if (mode === 'menu') return;

            // Player 1 controls (Arrows)
            if (e.code === 'ArrowUp' && snake1.dir.y === 0) snake1.nextDir = { x: 0, y: -1 };
            if (e.code === 'ArrowDown' && snake1.dir.y === 0) snake1.nextDir = { x: 0, y: 1 };
            if (e.code === 'ArrowLeft' && snake1.dir.x === 0) snake1.nextDir = { x: -1, y: 0 };
            if (e.code === 'ArrowRight' && snake1.dir.x === 0) snake1.nextDir = { x: 1, y: 0 };

            // Player 2 controls (WASD)
            if (isTwoPlayer) {
                if (e.code === 'KeyW' && snake2.dir.y === 0) snake2.nextDir = { x: 0, y: -1 };
                if (e.code === 'KeyS' && snake2.dir.y === 0) snake2.nextDir = { x: 0, y: 1 };
                if (e.code === 'KeyA' && snake2.dir.x === 0) snake2.nextDir = { x: -1, y: 0 };
                if (e.code === 'KeyD' && snake2.dir.x === 0) snake2.nextDir = { x: 1, y: 0 };
            }

            // Pause
            if (e.code === 'KeyP') {
                if (mode === 'playing') mode = 'paused';
                else if (mode === 'paused') mode = 'playing';
                playSound(mode === 'paused' ? 200 : 400, 'sine', 0.1, !isMuted);
            }
        }

        function handleMouseClick(e) {
            if (mode !== 'menu') {
                if (mode === 'gameover') {
                    mode = 'menu';
                    playSound(400, 'sine', 0.1, !isMuted);
                }
                return;
            }

            const rect = canvas.getBoundingClientRect();
            const clickX = e.clientX - rect.left;
            const clickY = e.clientY - rect.top;

            // Box dimensions on menu screen
            const boxWidth = 160;
            const boxHeight = 80;
            const centerY = height / 2;
            const gap = 40;

            const leftBoxX = width / 2 - boxWidth - gap / 2;
            const rightBoxX = width / 2 + gap / 2;

            if (clickY >= centerY - boxHeight/2 && clickY <= centerY + boxHeight/2) {
                // Click P1
                if (clickX >= leftBoxX && clickX <= leftBoxX + boxWidth) {
                    isTwoPlayer = false;
                    resetGame();
                }
                // Click P2
                else if (clickX >= rightBoxX && clickX <= rightBoxX + boxWidth) {
                    isTwoPlayer = true;
                    resetGame();
                }
            }
        }

        window.addEventListener('keydown', handleKeyDown);
        canvas.addEventListener('mousedown', handleMouseClick);

        // Reset
        function resetGame() {
            score = 0;
            p2Score = 0;
            winnerText = '';
            mode = 'playing';

            // Snake 1 Setup (Center left, going right)
            snake1.body = [
                { x: Math.floor(cols * 0.25), y: Math.floor(rows * 0.5) },
                { x: Math.floor(cols * 0.25) - 1, y: Math.floor(rows * 0.5) },
                { x: Math.floor(cols * 0.25) - 2, y: Math.floor(rows * 0.5) }
            ];
            snake1.dir = { x: 1, y: 0 };
            snake1.nextDir = { x: 1, y: 0 };
            snake1.dead = false;

            if (isTwoPlayer) {
                // Snake 2 Setup (Center right, going left)
                snake2.body = [
                    { x: Math.floor(cols * 0.75), y: Math.floor(rows * 0.5) },
                    { x: Math.floor(cols * 0.75) + 1, y: Math.floor(rows * 0.5) },
                    { x: Math.floor(cols * 0.75) + 2, y: Math.floor(rows * 0.5) }
                ];
                snake2.dir = { x: -1, y: 0 };
                snake2.nextDir = { x: -1, y: 0 };
                snake2.dead = false;
            }

            foods = [];
            spawnFood();
            spawnFood();

            playSound(520, 'sine', 0.25, !isMuted);
        }

        function spawnFood() {
            let placed = false;
            while (!placed) {
                const foodPos = {
                    x: Math.floor(Math.random() * cols),
                    y: Math.floor(Math.random() * rows),
                    color: Math.random() > 0.85 ? '#feca57' : '#10b981', // Gold food or normal green
                    type: Math.random() > 0.85 ? 'super' : 'normal'
                };

                // Avoid placing food on snakes
                let overlap = false;
                snake1.body.forEach(cell => { if(cell.x === foodPos.x && cell.y === foodPos.y) overlap = true; });
                if (isTwoPlayer) {
                    snake2.body.forEach(cell => { if(cell.x === foodPos.x && cell.y === foodPos.y) overlap = true; });
                }

                if (!overlap) {
                    foods.push(foodPos);
                    placed = true;
                }
            }
        }

        function updateSnakes() {
            // Apply turns
            snake1.dir = snake1.nextDir;
            if (isTwoPlayer) snake2.dir = snake2.nextDir;

            // Calculate next positions
            const head1 = {
                x: snake1.body[0].x + snake1.dir.x,
                y: snake1.body[0].y + snake1.dir.y
            };

            let head2 = null;
            if (isTwoPlayer) {
                head2 = {
                    x: snake2.body[0].x + snake2.dir.x,
                    y: snake2.body[0].y + snake2.dir.y
                };
            }

            // check border crashes (out of grid bounds)
            if (head1.x < 0 || head1.x >= cols || head1.y < 0 || head1.y >= rows) snake1.dead = true;
            if (isTwoPlayer && (head2.x < 0 || head2.x >= cols || head2.y < 0 || head2.y >= rows)) snake2.dead = true;

            // check self-collisions
            snake1.body.forEach((cell, idx) => {
                if (idx > 0 && cell.x === head1.x && cell.y === head1.y) snake1.dead = true;
            });
            if (isTwoPlayer) {
                snake2.body.forEach((cell, idx) => {
                    if (idx > 0 && cell.x === head2.x && cell.y === head2.y) snake2.dead = true;
                });
                
                // cross-collisions P1 vs P2
                snake2.body.forEach(cell => {
                    if (cell.x === head1.x && cell.y === head1.y) snake1.dead = true;
                });
                snake1.body.forEach(cell => {
                    if (cell.x === head2.x && cell.y === head2.y) snake2.dead = true;
                });
            }

            if (snake1.dead || (isTwoPlayer && snake2.dead)) {
                triggerGameOver();
                return;
            }

            // Move P1
            snake1.body.unshift(head1);
            let ate1 = false;
            for (let i = foods.length - 1; i >= 0; i--) {
                if (head1.x === foods[i].x && head1.y === foods[i].y) {
                    ate1 = true;
                    score += foods[i].type === 'super' ? 3 : 1;
                    playSound(foods[i].type === 'super' ? 880 : 660, 'sine', 0.08, !isMuted);
                    foods.splice(i, 1);
                    spawnFood();
                    if (typeof onScore === 'function') onScore(score);
                    break;
                }
            }
            if (!ate1) {
                snake1.body.pop();
            }

            // Move P2
            if (isTwoPlayer) {
                snake2.body.unshift(head2);
                let ate2 = false;
                for (let i = foods.length - 1; i >= 0; i--) {
                    if (head2.x === foods[i].x && head2.y === foods[i].y) {
                        ate2 = true;
                        p2Score += foods[i].type === 'super' ? 3 : 1;
                        playSound(foods[i].type === 'super' ? 880 : 660, 'sine', 0.08, !isMuted);
                        foods.splice(i, 1);
                        spawnFood();
                        break;
                    }
                }
                if (!ate2) {
                    snake2.body.pop();
                }
            }
        }

        function triggerGameOver() {
            mode = 'gameover';
            playSound(120, 'sawtooth', 0.5, !isMuted);
            
            if (isTwoPlayer) {
                if (snake1.dead && snake2.dead) winnerText = 'IT IS A DRAW!';
                else if (snake1.dead) winnerText = 'PLAYER 2 (RED) WINS!';
                else winnerText = 'PLAYER 1 (BLUE) WINS!';
                if (typeof onGameOver === 'function') onGameOver(Math.max(score, p2Score));
            } else {
                winnerText = 'GAME OVER';
                if (typeof onGameOver === 'function') onGameOver(score);
            }
        }

        // Render Frame loop
        function draw(time) {
            animationFrameId = requestAnimationFrame(draw);

            // Time tick tick
            if (mode === 'playing') {
                if (time - lastUpdateTime > updateInterval) {
                    updateSnakes();
                    lastUpdateTime = time;
                }
            }

            // Draw Background grid
            ctx.fillStyle = '#12131e';
            ctx.fillRect(0, 0, width, height);

            ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)';
            ctx.lineWidth = 0.5;
            for (let c = 0; c <= cols; c++) {
                ctx.beginPath();
                ctx.moveTo(c * gridSize, 0);
                ctx.lineTo(c * gridSize, height);
                ctx.stroke();
            }
            for (let r = 0; r <= rows; r++) {
                ctx.beginPath();
                ctx.moveTo(0, r * gridSize);
                ctx.lineTo(width, r * gridSize);
                ctx.stroke();
            }

            if (mode === 'menu') {
                drawMenu();
                return;
            }

            // Draw Foods
            foods.forEach(food => {
                ctx.shadowBlur = 12;
                ctx.shadowColor = food.color;
                ctx.fillStyle = food.color;
                ctx.beginPath();
                ctx.arc(food.x * gridSize + gridSize / 2, food.y * gridSize + gridSize / 2, gridSize / 2.5, 0, Math.PI * 2);
                ctx.fill();
            });

            // Draw Snake 1 (Blue Glow)
            ctx.shadowBlur = 10;
            ctx.shadowColor = snake1.color;
            snake1.body.forEach((cell, idx) => {
                ctx.fillStyle = idx === 0 ? '#fff' : snake1.color;
                ctx.fillRect(cell.x * gridSize + 1, cell.y * gridSize + 1, gridSize - 2, gridSize - 2);
            });

            // Draw Snake 2 (Red Glow)
            if (isTwoPlayer) {
                ctx.shadowColor = snake2.color;
                snake2.body.forEach((cell, idx) => {
                    ctx.fillStyle = idx === 0 ? '#fff' : snake2.color;
                    ctx.fillRect(cell.x * gridSize + 1, cell.y * gridSize + 1, gridSize - 2, gridSize - 2);
                });
            }

            ctx.shadowBlur = 0; // reset glow

            // Draw Scores HUD
            ctx.fillStyle = '#ffffff';
            ctx.font = '800 20px Outfit, sans-serif';
            ctx.textAlign = 'left';
            if (isTwoPlayer) {
                ctx.fillStyle = snake1.color;
                ctx.fillText(`P1: ${score}`, 20, 35);
                ctx.textAlign = 'right';
                ctx.fillStyle = snake2.color;
                ctx.fillText(`P2: ${p2Score}`, width - 20, 35);
            } else {
                ctx.fillText(`Score: ${score}`, 20, 35);
            }

            if (mode === 'paused') {
                ctx.fillStyle = 'rgba(0,0,0,0.5)';
                ctx.fillRect(0,0,width,height);
                ctx.fillStyle = '#ffffff';
                ctx.font = '800 32px Outfit, sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText('PAUSED', width / 2, height / 2);
            }

            if (mode === 'gameover') {
                ctx.fillStyle = 'rgba(0,0,0,0.7)';
                ctx.fillRect(0,0,width,height);
                
                ctx.textAlign = 'center';
                ctx.font = '800 36px Outfit, sans-serif';
                ctx.fillStyle = '#ff0844';
                ctx.fillText(winnerText, width / 2, height / 2 - 20);
                
                ctx.fillStyle = '#ffffff';
                ctx.font = '600 16px Plus Jakarta Sans, sans-serif';
                ctx.fillText('Click to return to Game Menu', width / 2, height / 2 + 30);
            }
        }

        function drawMenu() {
            // Draw title
            ctx.textAlign = 'center';
            ctx.fillStyle = '#ffffff';
            ctx.font = '800 42px Outfit, sans-serif';
            ctx.shadowBlur = 15;
            ctx.shadowColor = '#00f2fe';
            ctx.fillText('NEON SNAKE', width / 2, height / 2 - 90);
            ctx.shadowBlur = 0;

            ctx.font = '600 14px Plus Jakarta Sans, sans-serif';
            ctx.fillStyle = 'rgba(255,255,255,0.6)';
            ctx.fillText('Select Game Mode to Play', width / 2, height / 2 - 60);

            // Draw Selector buttons
            const boxWidth = 160;
            const boxHeight = 80;
            const centerY = height / 2;
            const gap = 40;

            const leftBoxX = width / 2 - boxWidth - gap / 2;
            const rightBoxX = width / 2 + gap / 2;

            // P1 Box
            ctx.strokeStyle = '#00f2fe';
            ctx.lineWidth = 2.5;
            ctx.fillStyle = 'rgba(0, 242, 252, 0.05)';
            ctx.beginPath();
            ctx.roundRect(leftBoxX, centerY - boxHeight/2, boxWidth, boxHeight, 12);
            ctx.stroke();
            ctx.fill();
            
            ctx.fillStyle = '#ffffff';
            ctx.font = '800 18px Outfit, sans-serif';
            ctx.fillText('1 PLAYER', leftBoxX + boxWidth/2, centerY - 5);
            ctx.font = '600 12px Plus Jakarta Sans, sans-serif';
            ctx.fillStyle = 'rgba(255,255,255,0.5)';
            ctx.fillText('Keyboard / Swipe', leftBoxX + boxWidth/2, centerY + 18);

            // P2 Box
            ctx.strokeStyle = '#ff0844';
            ctx.fillStyle = 'rgba(255, 8, 68, 0.05)';
            ctx.beginPath();
            ctx.roundRect(rightBoxX, centerY - boxHeight/2, boxWidth, boxHeight, 12);
            ctx.stroke();
            ctx.fill();

            ctx.fillStyle = '#ffffff';
            ctx.font = '800 18px Outfit, sans-serif';
            ctx.fillText('2 PLAYERS', rightBoxX + boxWidth/2, centerY - 5);
            ctx.font = '600 12px Plus Jakarta Sans, sans-serif';
            ctx.fillStyle = 'rgba(255,255,255,0.5)';
            ctx.fillText('Arrows vs WASD', rightBoxX + boxWidth/2, centerY + 18);
        }

        // Start draw loop
        requestAnimationFrame(draw);

        return {
            destroy: () => {
                if (animationFrameId) cancelAnimationFrame(animationFrameId);
                window.removeEventListener('keydown', handleKeyDown);
                canvas.removeEventListener('mousedown', handleMouseClick);
            },
            setSound: (enabled) => {
                isMuted = !enabled;
            },
            resize: () => {
                width = canvas.offsetWidth;
                height = canvas.offsetHeight;
                canvas.width = width;
                canvas.height = height;
                cols = Math.floor(width / gridSize);
                rows = Math.floor(height / gridSize);
                if (mode === 'playing') {
                    resetGame();
                }
            }
        };
    };
})();
