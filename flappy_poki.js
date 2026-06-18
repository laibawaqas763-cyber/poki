// Game 1: Flappy Poki Game Engine
// Native HTML5 Canvas + Web Audio API synthesizer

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
            console.warn("Web Audio API blocked or not supported.");
        }
    }

    window.initFlappyPoki = function(canvas, soundEnabled, onGameOver, onScore) {
        const ctx = canvas.getContext('2d');
        let animationFrameId = null;
        let isMuted = !soundEnabled;

        // Base sizing
        let width = canvas.offsetWidth;
        let height = canvas.offsetHeight;
        canvas.width = width;
        canvas.height = height;

        // Game State Variables
        let score = 0;
        let gameOver = false;
        let paused = false;

        // Slime Character Specs
        const bird = {
            x: width * 0.25,
            y: height / 2,
            radius: 18,
            velocity: 0,
            gravity: 0.45,
            jumpPower: -7.5,
            color: '#00f2fe'
        };

        // Obstacles (Pipes)
        let pipes = [];
        const pipeWidth = 65;
        const pipeGap = 160;
        const pipeSpeed = 3;
        let frameCount = 0;

        // Neon City Background Shapes (Parallax)
        let backgroundBuildings = [];
        function initBackground() {
            backgroundBuildings = [];
            let currentX = 0;
            while (currentX < width * 2) {
                const bWidth = 80 + Math.random() * 80;
                const bHeight = 100 + Math.random() * 200;
                backgroundBuildings.push({
                    x: currentX,
                    width: bWidth,
                    height: bHeight,
                    color: `rgba(161, 140, 209, ${0.03 + Math.random() * 0.04})`
                });
                currentX += bWidth - 10;
            }
        }
        initBackground();

        // Control handlers
        function flap() {
            if (gameOver) {
                resetGame();
                return;
            }
            if (paused) return;
            bird.velocity = bird.jumpPower;
            playSound(330, 'triangle', 0.15, !isMuted);
        }

        function handleKeyDown(e) {
            if (e.code === 'Space' || e.code === 'ArrowUp') {
                e.preventDefault();
                flap();
            } else if (e.code === 'KeyP') {
                paused = !paused;
                playSound(paused ? 200 : 400, 'sine', 0.1, !isMuted);
            }
        }

        function handleTouch(e) {
            // Prevent scrolling on mobile touch
            if (e.cancelable) e.preventDefault();
            flap();
        }

        // Add Listeners
        window.addEventListener('keydown', handleKeyDown);
        canvas.addEventListener('touchstart', handleTouch, { passive: false });
        canvas.addEventListener('mousedown', flap);

        // Reset game state
        function resetGame() {
            score = 0;
            gameOver = false;
            paused = false;
            bird.y = height / 2;
            bird.velocity = 0;
            pipes = [];
            frameCount = 0;
            initBackground();
            playSound(520, 'sine', 0.2, !isMuted);
        }

        // Generate Pipes
        function spawnPipe() {
            // Randomize pipe heights safely
            const minHeight = 50;
            const maxHeight = height - pipeGap - minHeight;
            const topHeight = minHeight + Math.random() * (maxHeight - minHeight);
            
            pipes.push({
                x: width,
                topHeight: topHeight,
                bottomY: topHeight + pipeGap,
                passed: false
            });
        }

        // Main Draw & Update loop
        function loop() {
            if (paused) {
                drawPauseScreen();
                animationFrameId = requestAnimationFrame(loop);
                return;
            }

            ctx.clearRect(0, 0, width, height);

            // Draw Background Buildings (Parallax)
            backgroundBuildings.forEach(building => {
                ctx.fillStyle = building.color;
                ctx.fillRect(building.x, height - building.height, building.width, building.height);
                // Draw neon contour
                ctx.strokeStyle = 'rgba(161, 140, 209, 0.1)';
                ctx.lineWidth = 1.5;
                ctx.strokeRect(building.x, height - building.height, building.width, building.height);

                if (!gameOver) building.x -= 0.6; // building drift
            });

            // Recirculate parallax buildings
            if (backgroundBuildings.length > 0 && backgroundBuildings[0].x + backgroundBuildings[0].width < 0) {
                const old = backgroundBuildings.shift();
                const last = backgroundBuildings[backgroundBuildings.length - 1];
                old.x = last.x + last.width - 10;
                backgroundBuildings.push(old);
            }

            // Game mechanics update
            if (!gameOver) {
                frameCount++;
                if (frameCount % 100 === 0) {
                    spawnPipe();
                }

                // Update bird physics
                bird.velocity += bird.gravity;
                bird.y += bird.velocity;

                // Ceiling/Floor boundaries
                if (bird.y + bird.radius >= height) {
                    bird.y = height - bird.radius;
                    triggerGameOver();
                } else if (bird.y - bird.radius <= 0) {
                    bird.y = bird.radius;
                    bird.velocity = 0.5; // push down softly
                }
            }

            // Draw & Update Pipes
            for (let i = pipes.length - 1; i >= 0; i--) {
                const pipe = pipes[i];
                if (!gameOver) pipe.x -= pipeSpeed;

                // Draw Pipe pillars (Neon Retro visual style)
                // Top Pipe
                ctx.fillStyle = 'rgba(255, 8, 68, 0.15)';
                ctx.strokeStyle = '#ff0844';
                ctx.lineWidth = 3;
                ctx.fillRect(pipe.x, 0, pipeWidth, pipe.topHeight);
                ctx.strokeRect(pipe.x, -5, pipeWidth, pipe.topHeight + 5);
                
                // Top cap
                ctx.fillStyle = '#12131e';
                ctx.fillRect(pipe.x - 4, pipe.topHeight - 15, pipeWidth + 8, 15);
                ctx.strokeRect(pipe.x - 4, pipe.topHeight - 15, pipeWidth + 8, 15);

                // Bottom Pipe
                ctx.fillStyle = 'rgba(255, 8, 68, 0.15)';
                ctx.fillRect(pipe.x, pipe.bottomY, pipeWidth, height - pipe.bottomY);
                ctx.strokeRect(pipe.x, pipe.bottomY, pipeWidth, height - pipe.bottomY + 5);
                
                // Bottom cap
                ctx.fillStyle = '#12131e';
                ctx.fillRect(pipe.x - 4, pipe.bottomY, pipeWidth + 8, 15);
                ctx.strokeRect(pipe.x - 4, pipe.bottomY, pipeWidth + 8, 15);

                // Collision Check
                const buffer = 2; // soft collision buffer
                if (bird.x + bird.radius - buffer > pipe.x && bird.x - bird.radius + buffer < pipe.x + pipeWidth) {
                    if (bird.y - bird.radius + buffer < pipe.topHeight || bird.y + bird.radius - buffer > pipe.bottomY) {
                        triggerGameOver();
                    }
                }

                // Score Check
                if (!gameOver && !pipe.passed && bird.x > pipe.x + pipeWidth) {
                    pipe.passed = true;
                    score++;
                    playSound(660, 'sine', 0.08, !isMuted);
                    if (typeof onScore === 'function') onScore(score);
                }

                // Remove offscreen pipes
                if (pipe.x + pipeWidth < 0) {
                    pipes.splice(i, 1);
                }
            }

            // Draw Slime Character
            ctx.shadowBlur = 15;
            ctx.shadowColor = bird.color;
            ctx.fillStyle = bird.color;
            ctx.beginPath();
            ctx.arc(bird.x, bird.y, bird.radius, 0, Math.PI * 2);
            ctx.fill();
            
            // Draw cute face
            ctx.shadowBlur = 0; // reset shadow
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.arc(bird.x + 5, bird.y - 4, 4, 0, Math.PI * 2);
            ctx.arc(bird.x - 5, bird.y - 4, 4, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#111';
            ctx.beginPath();
            ctx.arc(bird.x + 6, bird.y - 3, 2, 0, Math.PI * 2);
            ctx.arc(bird.x - 4, bird.y - 3, 2, 0, Math.PI * 2);
            ctx.fill();
            // Smiling mouth
            ctx.strokeStyle = '#111';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(bird.x, bird.y + 4, 5, 0, Math.PI);
            ctx.stroke();

            // Draw Score HUD
            ctx.shadowBlur = 10;
            ctx.shadowColor = 'rgba(0,0,0,0.5)';
            ctx.fillStyle = '#ffffff';
            ctx.font = '800 28px Outfit, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(score, width / 2, 50);

            if (gameOver) {
                drawGameOverScreen();
            } else {
                animationFrameId = requestAnimationFrame(loop);
            }
        }

        function triggerGameOver() {
            if (gameOver) return;
            gameOver = true;
            playSound(150, 'sawtooth', 0.45, !isMuted);
            if (typeof onGameOver === 'function') onGameOver(score);
        }

        function drawPauseScreen() {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
            ctx.fillRect(0, 0, width, height);

            ctx.fillStyle = '#ffffff';
            ctx.font = '800 32px Outfit, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('PAUSED', width / 2, height / 2 - 10);
            
            ctx.font = '600 16px Plus Jakarta Sans, sans-serif';
            ctx.fillStyle = 'rgba(255,255,255,0.7)';
            ctx.fillText('Press [P] to Resume', width / 2, height / 2 + 25);
        }

        function drawGameOverScreen() {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
            ctx.fillRect(0, 0, width, height);

            ctx.fillStyle = '#ff0844';
            ctx.font = '800 36px Outfit, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('GAME OVER', width / 2, height / 2 - 40);

            ctx.fillStyle = '#ffffff';
            ctx.font = '800 20px Outfit, sans-serif';
            ctx.fillText(`Score: ${score}`, width / 2, height / 2 + 10);

            ctx.font = '600 15px Plus Jakarta Sans, sans-serif';
            ctx.fillStyle = 'rgba(255,255,255,0.7)';
            ctx.fillText('Tap Screen or press Space to Restart', width / 2, height / 2 + 50);
        }

        // Start Loop
        resetGame();
        loop();

        // Engine Destroy and Cleanups API
        return {
            destroy: () => {
                if (animationFrameId) cancelAnimationFrame(animationFrameId);
                window.removeEventListener('keydown', handleKeyDown);
                canvas.removeEventListener('touchstart', handleTouch);
                canvas.removeEventListener('mousedown', flap);
            },
            setSound: (enabled) => {
                isMuted = !enabled;
            },
            resize: () => {
                width = canvas.offsetWidth;
                height = canvas.offsetHeight;
                canvas.width = width;
                canvas.height = height;
                bird.x = width * 0.25;
                if (!gameOver) {
                    resetGame();
                }
            }
        };
    };
})();
