// Game 3: 2048 Pokie Edition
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
            console.warn("Web Audio blocked.");
        }
    }

    window.initGame2048 = function(canvas, soundEnabled, onGameOver, onScore) {
        const ctx = canvas.getContext('2d');
        let animationFrameId = null;
        let isMuted = !soundEnabled;

        let width = canvas.offsetWidth;
        let height = canvas.offsetHeight;
        canvas.width = width;
        canvas.height = height;

        // 2048 parameters
        const gridSquares = 4;
        let boardSize = Math.min(width, height) * 0.85;
        if (boardSize > 400) boardSize = 400; // max size
        
        let boardX = (width - boardSize) / 2;
        let boardY = (height - boardSize) / 2;
        
        let padding = boardSize * 0.04;
        let cellSize = (boardSize - (padding * (gridSquares + 1))) / gridSquares;

        let grid = [];
        let score = 0;
        let gameOver = false;

        // Color mapping for tiles
        const TILE_COLORS = {
            2: { bg: '#eee4da', text: '#776e65' },
            4: { bg: '#ede0c8', text: '#776e65' },
            8: { bg: '#f2b179', text: '#f9f6f2' },
            16: { bg: '#f59563', text: '#f9f6f2' },
            32: { bg: '#f67c5f', text: '#f9f6f2' },
            64: { bg: '#f65e3b', text: '#f9f6f2' },
            128: { bg: '#edcf72', text: '#f9f6f2' },
            256: { bg: '#edcc61', text: '#f9f6f2' },
            512: { bg: '#edc850', text: '#f9f6f2' },
            1024: { bg: '#edc53f', text: '#f9f6f2' },
            2048: { bg: '#edc22e', text: '#f9f6f2' }
        };

        // Initialize empty board
        function resetGame() {
            grid = Array(gridSquares).fill().map(() => Array(gridSquares).fill(0));
            score = 0;
            gameOver = false;
            addRandomTile();
            addRandomTile();
            playSound(520, 'sine', 0.25, !isMuted);
        }

        function addRandomTile() {
            let emptyCells = [];
            for (let r = 0; r < gridSquares; r++) {
                for (let c = 0; c < gridSquares; c++) {
                    if (grid[r][c] === 0) {
                        emptyCells.push({ r, c });
                    }
                }
            }

            if (emptyCells.length > 0) {
                const randCell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
                grid[randCell.r][randCell.c] = Math.random() < 0.9 ? 2 : 4;
            }
        }

        // Slide operation
        function slideRow(row) {
            let filtered = row.filter(val => val !== 0);
            for (let i = 0; i < filtered.length - 1; i++) {
                if (filtered[i] === filtered[i+1]) {
                    filtered[i] *= 2;
                    score += filtered[i];
                    filtered[i+1] = 0;
                    playSound(440, 'triangle', 0.06, !isMuted);
                }
            }
            filtered = filtered.filter(val => val !== 0);
            while (filtered.length < gridSquares) {
                filtered.push(0);
            }
            return filtered;
        }

        function rotateBoardClockwise() {
            // Transpose and reverse rows
            let rotated = Array(gridSquares).fill().map(() => Array(gridSquares).fill(0));
            for (let r = 0; r < gridSquares; r++) {
                for (let c = 0; c < gridSquares; c++) {
                    rotated[c][gridSquares - 1 - r] = grid[r][c];
                }
            }
            grid = rotated;
        }

        function move(direction) {
            if (gameOver) return;
            
            let originalGrid = JSON.stringify(grid);
            
            // We rotate grid so that the logic always slides to the left
            // direction: 0 = Left, 1 = Up, 2 = Right, 3 = Down
            let rotations = 0;
            if (direction === 1) rotations = 3;      // Up
            else if (direction === 2) rotations = 2; // Right
            else if (direction === 3) rotations = 1; // Down

            for (let r = 0; r < rotations; r++) {
                rotateBoardClockwise();
            }

            // Slide left
            for (let r = 0; r < gridSquares; r++) {
                grid[r] = slideRow(grid[r]);
            }

            // Rotate back
            let rotationsBack = (4 - rotations) % 4;
            for (let r = 0; r < rotationsBack; r++) {
                rotateBoardClockwise();
            }

            // Check if anything changed
            if (JSON.stringify(grid) !== originalGrid) {
                addRandomTile();
                playSound(280, 'sine', 0.05, !isMuted);
                if (typeof onScore === 'function') onScore(score);
                
                checkGameOver();
            }
        }

        function checkGameOver() {
            // Board full?
            for (let r = 0; r < gridSquares; r++) {
                for (let c = 0; c < gridSquares; c++) {
                    if (grid[r][c] === 0) return;
                }
            }
            
            // Any adjacent equal values?
            for (let r = 0; r < gridSquares; r++) {
                for (let c = 0; c < gridSquares; c++) {
                    const val = grid[r][c];
                    if (r < gridSquares - 1 && val === grid[r+1][c]) return;
                    if (c < gridSquares - 1 && val === grid[r][c+1]) return;
                }
            }

            // Otherwise, GameOver
            gameOver = true;
            playSound(180, 'sawtooth', 0.4, !isMuted);
            if (typeof onGameOver === 'function') onGameOver(score);
        }

        // Keyboard triggers
        function handleKeyDown(e) {
            if (gameOver) {
                if (e.code === 'KeyR') resetGame();
                return;
            }

            if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
                e.preventDefault();
                move(0);
            } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
                e.preventDefault();
                move(1);
            } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
                e.preventDefault();
                move(2);
            } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
                e.preventDefault();
                move(3);
            } else if (e.code === 'KeyR') {
                resetGame();
            }
        }

        // Swipe touch controls for mobile
        let touchStartX = 0;
        let touchStartY = 0;
        
        function handleTouchStart(e) {
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
        }

        function handleTouchEnd(e) {
            if (!touchStartX || !touchStartY || gameOver) return;
            
            const diffX = e.changedTouches[0].clientX - touchStartX;
            const diffY = e.changedTouches[0].clientY - touchStartY;
            
            // Minimum swipe threshold
            const threshold = 40;
            
            if (Math.abs(diffX) > Math.abs(diffY)) {
                // Horizontal swipe
                if (Math.abs(diffX) > threshold) {
                    if (diffX > 0) move(2); // right
                    else move(0); // left
                }
            } else {
                // Vertical swipe
                if (Math.abs(diffY) > threshold) {
                    if (diffY > 0) move(3); // down
                    else move(1); // up
                }
            }
            touchStartX = 0;
            touchStartY = 0;
        }

        window.addEventListener('keydown', handleKeyDown);
        canvas.addEventListener('touchstart', handleTouchStart);
        canvas.addEventListener('touchend', handleTouchEnd);

        // Render Loop
        function loop() {
            animationFrameId = requestAnimationFrame(loop);

            // Draw Background board container
            ctx.fillStyle = '#12131e';
            ctx.fillRect(0, 0, width, height);

            // Draw Board Container
            ctx.fillStyle = '#1f2035';
            ctx.beginPath();
            ctx.roundRect(boardX, boardY, boardSize, boardSize, 12);
            ctx.fill();

            // Draw Tiles
            for (let r = 0; r < gridSquares; r++) {
                for (let c = 0; c < gridSquares; c++) {
                    const value = grid[r][c];
                    const x = boardX + padding + c * (cellSize + padding);
                    const y = boardY + padding + r * (cellSize + padding);

                    if (value === 0) {
                        ctx.fillStyle = 'rgba(255,255,255,0.04)';
                        ctx.beginPath();
                        ctx.roundRect(x, y, cellSize, cellSize, 8);
                        ctx.fill();
                    } else {
                        // Colored tile
                        const style = TILE_COLORS[value] || { bg: '#3c3a32', text: '#f9f6f2' };
                        
                        ctx.fillStyle = style.bg;
                        ctx.beginPath();
                        ctx.roundRect(x, y, cellSize, cellSize, 8);
                        ctx.fill();

                        // Draw value number
                        ctx.fillStyle = style.text;
                        
                        // Text sizes based on character count
                        let fontSize = cellSize * 0.45;
                        if (value >= 100 && value < 1000) fontSize = cellSize * 0.38;
                        else if (value >= 1000) fontSize = cellSize * 0.32;
                        
                        ctx.font = `800 ${fontSize}px Outfit, sans-serif`;
                        ctx.textAlign = 'center';
                        ctx.textBaseline = 'middle';
                        ctx.fillText(value, x + cellSize / 2, y + cellSize / 2 + 2);
                    }
                }
            }

            // Draw score HUD
            ctx.fillStyle = '#ffffff';
            ctx.font = '800 22px Outfit, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(`Score: ${score}`, width / 2, boardY - 30);

            if (gameOver) {
                ctx.fillStyle = 'rgba(18, 19, 30, 0.85)';
                ctx.fillRect(0, 0, width, height);

                ctx.fillStyle = '#ff0844';
                ctx.font = '800 36px Outfit, sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText('BOARD FULL', width / 2, height / 2 - 20);

                ctx.fillStyle = '#ffffff';
                ctx.font = '600 15px Plus Jakarta Sans, sans-serif';
                ctx.fillText('Press [R] or click inside to Restart', width / 2, height / 2 + 25);
            }
        }

        // Start
        resetGame();
        loop();

        return {
            destroy: () => {
                if (animationFrameId) cancelAnimationFrame(animationFrameId);
                window.removeEventListener('keydown', handleKeyDown);
                canvas.removeEventListener('touchstart', handleTouchStart);
                canvas.removeEventListener('touchend', handleTouchEnd);
            },
            setSound: (enabled) => {
                isMuted = !enabled;
            },
            resize: () => {
                width = canvas.offsetWidth;
                height = canvas.offsetHeight;
                canvas.width = width;
                canvas.height = height;
                
                boardSize = Math.min(width, height) * 0.85;
                if (boardSize > 400) boardSize = 400;
                boardX = (width - boardSize) / 2;
                boardY = (height - boardSize) / 2;
                padding = boardSize * 0.04;
                cellSize = (boardSize - (padding * (gridSquares + 1))) / gridSquares;
            }
        };
    };
})();
