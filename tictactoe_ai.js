// Game 5: Tic-Tac-Toe AI (Minimax AI)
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

    window.initTicTacToe = function(canvas, soundEnabled, onGameOver, onScore) {
        const ctx = canvas.getContext('2d');
        let animationFrameId = null;
        let isMuted = !soundEnabled;

        let width = canvas.offsetWidth;
        let height = canvas.offsetHeight;
        canvas.width = width;
        canvas.height = height;

        // Board layout sizing
        let boardSize = Math.min(width, height) * 0.7;
        if (boardSize > 320) boardSize = 320;
        let boardX = (width - boardSize) / 2;
        let boardY = (height - boardSize) / 2 + 10;
        let cellSize = boardSize / 3;

        // Game State Variables
        let board = Array(9).fill(''); // '', 'X', 'O'
        let playerTurn = true; // true = X, false = O (AI)
        let winner = ''; // 'X', 'O', 'draw', ''
        let winningLine = null; // array of 3 indices
        let difficulty = 'impossible'; // 'easy', 'medium', 'impossible'
        
        let p1Wins = 0;
        let aiWins = 0;
        let draws = 0;

        // Winning lines configurations
        const WIN_COMBOS = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
            [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
            [0, 4, 8], [2, 4, 6]             // diagonals
        ];

        function resetGame() {
            board = Array(9).fill('');
            playerTurn = true;
            winner = '';
            winningLine = null;
            playSound(520, 'sine', 0.2, !isMuted);
        }

        // Minimax Algorithm for unbeatable AI
        function minimax(tempBoard, depth, isMaximizing) {
            const result = checkBoardState(tempBoard);
            if (result === 'O') return 10 - depth;
            if (result === 'X') return depth - 10;
            if (result === 'draw') return 0;

            if (isMaximizing) {
                let bestScore = -Infinity;
                for (let i = 0; i < 9; i++) {
                    if (tempBoard[i] === '') {
                        tempBoard[i] = 'O';
                        let score = minimax(tempBoard, depth + 1, false);
                        tempBoard[i] = '';
                        bestScore = Math.max(score, bestScore);
                    }
                }
                return bestScore;
            } else {
                let bestScore = Infinity;
                for (let i = 0; i < 9; i++) {
                    if (tempBoard[i] === '') {
                        tempBoard[i] = 'X';
                        let score = minimax(tempBoard, depth + 1, true);
                        tempBoard[i] = '';
                        bestScore = Math.min(score, bestScore);
                    }
                }
                return bestScore;
            }
        }

        function getAIMove() {
            // Difficulty mode logic
            
            // Easy Mode: Random moves 80% of the time
            if (difficulty === 'easy' && Math.random() < 0.8) {
                return getRandomAvailableMove();
            }

            // Medium Mode: Random moves 40% of the time
            if (difficulty === 'medium' && Math.random() < 0.4) {
                return getRandomAvailableMove();
            }

            // Impossible Mode / Smart Fallback: compute Minimax
            let bestScore = -Infinity;
            let bestMove = -1;
            
            for (let i = 0; i < 9; i++) {
                if (board[i] === '') {
                    board[i] = 'O';
                    let score = minimax(board, 0, false);
                    board[i] = '';
                    if (score > bestScore) {
                        bestScore = score;
                        bestMove = i;
                    }
                }
            }
            return bestMove;
        }

        function getRandomAvailableMove() {
            let available = [];
            board.forEach((val, idx) => { if (val === '') available.push(idx); });
            if (available.length > 0) {
                return available[Math.floor(Math.random() * available.length)];
            }
            return -1;
        }

        function checkBoardState(b) {
            for (let combo of WIN_COMBOS) {
                if (b[combo[0]] !== '' && b[combo[0]] === b[combo[1]] && b[combo[0]] === b[combo[2]]) {
                    return b[combo[0]]; // returns winner ('X' or 'O')
                }
            }
            if (b.every(cell => cell !== '')) return 'draw';
            return '';
        }

        function makeMove(idx, player) {
            board[idx] = player;
            playSound(player === 'X' ? 660 : 440, 'sine', 0.08, !isMuted);
            
            // Check win
            const stateResult = checkBoardState(board);
            if (stateResult !== '') {
                winner = stateResult;
                
                // Identify winning line combo
                for (let combo of WIN_COMBOS) {
                    if (board[combo[0]] !== '' && board[combo[0]] === board[combo[1]] && board[combo[0]] === board[combo[2]]) {
                        winningLine = combo;
                        break;
                    }
                }

                if (winner === 'X') {
                    p1Wins++;
                    playSound(880, 'sine', 0.25, !isMuted);
                    if (typeof onGameOver === 'function') onGameOver(1); // triggers +1 in score
                } else if (winner === 'O') {
                    aiWins++;
                    playSound(220, 'sawtooth', 0.35, !isMuted);
                } else {
                    draws++;
                    playSound(350, 'triangle', 0.15, !isMuted);
                }
            } else {
                playerTurn = !playerTurn;
            }
        }

        function makeAIMove() {
            if (winner !== '' || playerTurn) return;
            const moveIdx = getAIMove();
            if (moveIdx !== -1) {
                makeMove(moveIdx, 'O');
            }
        }

        // Canvas click handler
        function handleCanvasClick(e) {
            const rect = canvas.getBoundingClientRect();
            const clickX = e.clientX - rect.left;
            const clickY = e.clientY - rect.top;

            // Check difficulty selector click
            const topBarY = boardY - 65;
            const btnWidth = 90;
            const btnHeight = 28;
            const gap = 15;
            const startX = width / 2 - (btnWidth * 3 + gap * 2) / 2;

            for (let i = 0; i < 3; i++) {
                const bx = startX + i * (btnWidth + gap);
                if (clickX >= bx && clickX <= bx + btnWidth && clickY >= topBarY && clickY <= topBarY + btnHeight) {
                    const diffs = ['easy', 'medium', 'impossible'];
                    difficulty = diffs[i];
                    playSound(300, 'sine', 0.06, !isMuted);
                    resetGame();
                    return;
                }
            }

            if (winner !== '') {
                resetGame();
                return;
            }

            if (!playerTurn) return; // wait for AI turn

            // Calculate grid click location
            if (clickX >= boardX && clickX <= boardX + boardSize && clickY >= boardY && clickY <= boardY + boardSize) {
                const c = Math.floor((clickX - boardX) / cellSize);
                const r = Math.floor((clickY - boardY) / cellSize);
                const idx = r * 3 + c;

                if (board[idx] === '') {
                    makeMove(idx, 'X');
                    
                    // Trigger AI turn after brief delay
                    if (winner === '') {
                        setTimeout(makeAIMove, 450);
                    }
                }
            }
        }

        canvas.addEventListener('mousedown', handleCanvasClick);

        // Game Loop Drawing
        function draw() {
            animationFrameId = requestAnimationFrame(draw);

            ctx.fillStyle = '#12131e';
            ctx.fillRect(0, 0, width, height);

            // Draw HUD Difficulty Buttons
            const btnWidth = 90;
            const btnHeight = 28;
            const gap = 15;
            const startX = width / 2 - (btnWidth * 3 + gap * 2) / 2;
            const topBarY = boardY - 55;
            const diffs = ['easy', 'medium', 'impossible'];

            diffs.forEach((diff, i) => {
                const bx = startX + i * (btnWidth + gap);
                const isSelected = difficulty === diff;

                ctx.strokeStyle = isSelected ? '#00f2fe' : 'rgba(255,255,255,0.1)';
                ctx.fillStyle = isSelected ? 'rgba(0, 242, 254, 0.1)' : 'rgba(255,255,255,0.02)';
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.roundRect(bx, topBarY, btnWidth, btnHeight, 6);
                ctx.stroke();
                ctx.fill();

                ctx.fillStyle = isSelected ? '#ffffff' : 'rgba(255,255,255,0.5)';
                ctx.font = '800 11px Outfit, sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(diff.toUpperCase(), bx + btnWidth / 2, topBarY + btnHeight / 2 + 1);
            });

            // Draw Board Grid
            ctx.strokeStyle = 'rgba(255,255,255,0.08)';
            ctx.lineWidth = 4;
            ctx.lineCap = 'round';
            
            // Vertical lines
            ctx.beginPath();
            ctx.moveTo(boardX + cellSize, boardY + 10);
            ctx.lineTo(boardX + cellSize, boardY + boardSize - 10);
            ctx.moveTo(boardX + cellSize * 2, boardY + 10);
            ctx.lineTo(boardX + cellSize * 2, boardY + boardSize - 10);
            
            // Horizontal lines
            ctx.moveTo(boardX + 10, boardY + cellSize);
            ctx.lineTo(boardX + boardSize - 10, boardY + cellSize);
            ctx.moveTo(boardX + 10, boardY + cellSize * 2);
            ctx.lineTo(boardX + boardSize - 10, boardY + cellSize * 2);
            ctx.stroke();

            // Draw Symbols
            for (let i = 0; i < 9; i++) {
                const r = Math.floor(i / 3);
                const c = i % 3;
                const cx = boardX + c * cellSize + cellSize / 2;
                const cy = boardY + r * cellSize + cellSize / 2;
                const sym = board[i];

                if (sym === 'X') {
                    // Draw neon X
                    ctx.shadowBlur = 10;
                    ctx.shadowColor = '#00f2fe';
                    ctx.strokeStyle = '#00f2fe';
                    ctx.lineWidth = 5.5;
                    ctx.beginPath();
                    const size = cellSize * 0.25;
                    ctx.moveTo(cx - size, cy - size);
                    ctx.lineTo(cx + size, cy + size);
                    ctx.moveTo(cx + size, cy - size);
                    ctx.lineTo(cx - size, cy + size);
                    ctx.stroke();
                    ctx.shadowBlur = 0;
                } else if (sym === 'O') {
                    // Draw neon O
                    ctx.shadowBlur = 10;
                    ctx.shadowColor = '#ff0844';
                    ctx.strokeStyle = '#ff0844';
                    ctx.lineWidth = 5.5;
                    ctx.beginPath();
                    ctx.arc(cx, cy, cellSize * 0.25, 0, Math.PI * 2);
                    ctx.stroke();
                    ctx.shadowBlur = 0;
                }
            }

            // Draw winning line
            if (winningLine) {
                const startIdx = winningLine[0];
                const endIdx = winningLine[2];
                
                const r1 = Math.floor(startIdx / 3);
                const c1 = startIdx % 3;
                const r2 = Math.floor(endIdx / 3);
                const c2 = endIdx % 3;

                const sx = boardX + c1 * cellSize + cellSize / 2;
                const sy = boardY + r1 * cellSize + cellSize / 2;
                const ex = boardX + c2 * cellSize + cellSize / 2;
                const ey = boardY + r2 * cellSize + cellSize / 2;

                ctx.shadowBlur = 15;
                ctx.shadowColor = winner === 'X' ? '#00f2fe' : '#ff0844';
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 6;
                ctx.beginPath();
                ctx.moveTo(sx, sy);
                ctx.lineTo(ex, ey);
                ctx.stroke();
                ctx.shadowBlur = 0;
            }

            // Draw Stats / Message Overlay at the bottom
            ctx.fillStyle = '#ffffff';
            ctx.font = '800 13px Outfit, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(`Player (X): ${p1Wins}   -   Draws: ${draws}   -   AI (O): ${aiWins}`, width / 2, boardY + boardSize + 25);

            if (winner !== '') {
                ctx.fillStyle = 'rgba(18, 19, 30, 0.75)';
                ctx.fillRect(boardX, boardY, boardSize, boardSize);

                ctx.textAlign = 'center';
                ctx.font = '800 24px Outfit, sans-serif';
                ctx.fillStyle = winner === 'X' ? '#00f2fe' : winner === 'O' ? '#ff0844' : '#ffffff';
                const msg = winner === 'X' ? 'YOU WIN!' : winner === 'O' ? 'AI WINS!' : 'DRAW!';
                ctx.fillText(msg, width / 2, boardY + boardSize / 2 - 5);
                
                ctx.font = '600 12px Plus Jakarta Sans, sans-serif';
                ctx.fillStyle = 'rgba(255,255,255,0.6)';
                ctx.fillText('Click inside board to restart', width / 2, boardY + boardSize / 2 + 20);
            }
        }

        resetGame();
        draw();

        return {
            destroy: () => {
                if (animationFrameId) cancelAnimationFrame(animationFrameId);
                canvas.removeEventListener('mousedown', handleCanvasClick);
            },
            setSound: (enabled) => {
                isMuted = !enabled;
            },
            resize: () => {
                width = canvas.offsetWidth;
                height = canvas.offsetHeight;
                canvas.width = width;
                canvas.height = height;

                boardSize = Math.min(width, height) * 0.7;
                if (boardSize > 320) boardSize = 320;
                boardX = (width - boardSize) / 2;
                boardY = (height - boardSize) / 2 + 10;
                cellSize = boardSize / 3;
            }
        };
    };
})();
