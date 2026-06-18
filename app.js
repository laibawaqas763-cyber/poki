// Pokie Main Application Engine
// Handles state, rendering, routing, comments, profile and game bootstrapping

// SVG Avatar Generator
function generateAvatarSVG(settings) {
    const color = settings.color || '#ff0844';
    const eyes = settings.eyes || 'cute';
    const mouth = settings.mouth || 'smile';
    const hat = settings.hat || 'none';
    
    let eyesSvg = '';
    let mouthSvg = '';
    let hatSvg = '';
    
    // Eyes styling
    if (eyes === 'cute') {
        eyesSvg = `
            <circle cx="45" cy="55" r="7" fill="#111" />
            <circle cx="43" cy="53" r="2.5" fill="#fff" />
            <circle cx="75" cy="55" r="7" fill="#111" />
            <circle cx="73" cy="53" r="2.5" fill="#fff" />
        `;
    } else if (eyes === 'cool') {
        eyesSvg = `
            <polygon points="32,54 55,54 50,62 36,62" fill="#111" />
            <polygon points="65,54 88,54 84,62 70,62" fill="#111" />
            <line x1="30" y1="54" x2="90" y2="54" stroke="#111" stroke-width="3" stroke-linecap="round"/>
            <path d="M38,56 L44,59" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>
            <path d="M71,56 L77,59" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>
        `;
    } else if (eyes === 'angry') {
        eyesSvg = `
            <path d="M34,46 L53,52" stroke="#111" stroke-width="4" stroke-linecap="round"/>
            <path d="M86,46 L67,52" stroke="#111" stroke-width="4" stroke-linecap="round"/>
            <circle cx="45" cy="58" r="5.5" fill="#111" />
            <circle cx="75" cy="58" r="5.5" fill="#111" />
        `;
    } else if (eyes === 'dizzy') {
        eyesSvg = `
            <path d="M40,50 L50,60 M50,50 L40,60" stroke="#111" stroke-width="3.5" stroke-linecap="round"/>
            <path d="M70,50 L80,60 M80,50 L70,60" stroke="#111" stroke-width="3.5" stroke-linecap="round"/>
        `;
    } else if (eyes === 'pirate') {
        eyesSvg = `
            <circle cx="75" cy="55" r="7" fill="#111" />
            <circle cx="73" cy="53" r="2.5" fill="#fff" />
            <path d="M35,55 L55,55 L45,65 Z" fill="#111"/>
            <path d="M26,45 L85,63" stroke="#111" stroke-width="3" stroke-linecap="round"/>
        `;
    } else if (eyes === 'happy') {
        eyesSvg = `
            <path d="M36,58 Q45,46 54,58" fill="none" stroke="#111" stroke-width="4" stroke-linecap="round"/>
            <path d="M66,58 Q75,46 84,58" fill="none" stroke="#111" stroke-width="4" stroke-linecap="round"/>
        `;
    }
    
    // Mouth styling
    if (mouth === 'smile') {
        mouthSvg = `
            <path d="M48,74 Q60,86 72,74" fill="none" stroke="#111" stroke-width="4" stroke-linecap="round"/>
        `;
    } else if (mouth === 'surprised') {
        mouthSvg = `
            <circle cx="60" cy="78" r="6" fill="#111" />
        `;
    } else if (mouth === 'flat') {
        mouthSvg = `
            <line x1="48" y1="78" x2="72" y2="78" stroke="#111" stroke-width="4" stroke-linecap="round"/>
        `;
    } else if (mouth === 'laugh') {
        mouthSvg = `
            <path d="M48,74 Q60,94 72,74 Z" fill="#111"/>
            <path d="M53,80 Q60,84 67,80" stroke="#ff8b94" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        `;
    } else if (mouth === 'tongue') {
        mouthSvg = `
            <path d="M48,74 Q60,83 72,74" fill="none" stroke="#111" stroke-width="4" stroke-linecap="round"/>
            <path d="M54,77 C54,86 66,86 66,77 Z" fill="#ff4d6d" stroke="#111" stroke-width="1.5"/>
            <line x1="60" y1="77" x2="60" y2="83" stroke="#111" stroke-width="1"/>
        `;
    } else if (mouth === 'sad') {
        mouthSvg = `
            <path d="M48,83 Q60,72 72,83" fill="none" stroke="#111" stroke-width="4" stroke-linecap="round"/>
        `;
    }
    
    // Hat styling
    if (hat === 'hat') {
        hatSvg = `
            <path d="M30,32 Q60,8 90,32 Z" fill="#3b82f6" stroke="#111" stroke-width="2"/>
            <path d="M84,30 L110,24 Q116,23 110,31 L90,36 Z" fill="#1d4ed8" stroke="#111" stroke-width="2"/>
            <circle cx="60" cy="18" r="4.5" fill="#ffeb3b"/>
        `;
    } else if (hat === 'crown') {
        hatSvg = `
            <polygon points="35,32 40,12 60,24 80,12 85,32" fill="#feca57" stroke="#111" stroke-width="2" stroke-linejoin="round"/>
            <circle cx="40" cy="10" r="3.5" fill="#ff0844"/>
            <circle cx="60" cy="22" r="3.5" fill="#00f2fe"/>
            <circle cx="80" cy="10" r="3.5" fill="#ff0844"/>
        `;
    } else if (hat === 'horns') {
        hatSvg = `
            <path d="M38,34 Q22,10 26,14 Q34,22 44,30" fill="#ff0844" stroke="#111" stroke-width="2.5" stroke-linejoin="round"/>
            <path d="M82,34 Q98,10 94,14 Q86,22 76,30" fill="#ff0844" stroke="#111" stroke-width="2.5" stroke-linejoin="round"/>
        `;
    } else if (hat === 'headband') {
        hatSvg = `
            <rect x="25" y="32" width="70" height="10" rx="3" fill="#333" stroke="#111" stroke-width="1.5"/>
            <rect x="45" y="33" width="30" height="8" rx="1" fill="#bbb"/>
            <path d="M26,37 Q20,44 14,40 M26,37 Q18,48 10,46" stroke="#333" stroke-width="3.5" stroke-linecap="round"/>
        `;
    } else if (hat === 'headphones') {
        hatSvg = `
            <path d="M25,62 C25,25 95,25 95,62" fill="none" stroke="#a18cd1" stroke-width="6.5" stroke-linecap="round"/>
            <rect x="18" y="48" width="13" height="24" rx="5" fill="#333" stroke="#111" stroke-width="2"/>
            <rect x="89" y="48" width="13" height="24" rx="5" fill="#333" stroke="#111" stroke-width="2"/>
            <path d="M22,66 Q18,80 14,76" stroke="#111" stroke-width="2.5" fill="none"/>
            <circle cx="14" cy="76" r="3" fill="#a18cd1"/>
        `;
    }
    
    return `
        <svg viewBox="0 0 120 120" class="avatar-character-svg" xmlns="http://www.w3.org/2000/svg">
            <circle cx="60" cy="65" r="42" fill="${color}" stroke="#111" stroke-width="3.5" />
            <path d="M25,75 A40,40 0 0,0 95,75 A42,42 0 0,1 25,75 Z" fill="rgba(0,0,0,0.15)"/>
            ${eyesSvg}
            ${mouthSvg}
            ${hatSvg}
        </svg>
    `;
}

// Master Games Configuration List
const GAMES = [
    {
        id: 'flappy-poki',
        title: 'Flappy Poki',
        category: 'action',
        subCategory: 'Skill',
        spanClass: 'span-2x2', // Large Bento grid slot
        bgClass: 'bg-gradient-pink',
        emoji: '🐦',
        description: 'Take flight with our adorable Poki blue mascot in this challenging side-scroller! Avoid pipe obstacles, grab star points, and test your reaction speeds. Score consecutive points to trigger crazy power combos and register your highscore!',
        controls: ['[Space] or [Click] to jump/flap', '[P] to pause'],
        init: (canvas, sound, onGameOver, onScore) => window.initFlappyPoki(canvas, sound, onGameOver, onScore)
    },
    {
        id: 'neon-snake',
        title: 'Neon Snake',
        category: 'arcade',
        subCategory: 'Classic',
        spanClass: 'span-2x1', // Wide Bento grid slot
        bgClass: 'bg-gradient-green',
        emoji: '🐍',
        description: 'A glowing arcade experience! Guide your neon snake, eat glowing bio-particles, and grow larger. Grab shields, speed boosts, and multiplier foods. Includes a local 2-Player mode to battle your friend on the same keyboard!',
        controls: ['Player 1: [Arrow Keys]', 'Player 2 (2P mode): [W,A,S,D]', '[P] to pause'],
        init: (canvas, sound, onGameOver, onScore) => window.initNeonSnake(canvas, sound, onGameOver, onScore)
    },
    {
        id: 'game-2048',
        title: '2048 Pokie Edition',
        category: 'puzzle',
        subCategory: 'Brain',
        spanClass: 'span-1x2', // Tall Bento grid slot
        bgClass: 'bg-gradient-yellow',
        emoji: '🧩',
        description: 'Merge tiles with identical numbers to reach the legendary 2048 block! Slide tiles smoothly in four directions, compute your moves, and watch tiles merge with spectacular visual explosions. Simple, highly addictive brain-trainer.',
        controls: ['[Arrow Keys] or [Swipe] to slide tiles', '[R] to restart'],
        init: (canvas, sound, onGameOver, onScore) => window.initGame2048(canvas, sound, onGameOver, onScore)
    },
    {
        id: 'brick-breaker',
        title: 'Breakout Master',
        category: 'arcade',
        subCategory: 'Action',
        spanClass: 'span-2x2', // Large Bento grid slot
        bgClass: 'bg-gradient-blue',
        emoji: '🧱',
        description: 'Destroy columns of multi-colored bricks! Control the sliding paddle, bounce the energy ball, and collect awesome drops: laser blasters, wide paddles, extra balls, and sticky bases. Progress through multiple levels!',
        controls: ['[Mouse Movement] or [Left/Right Arrows] to slide', '[Space] to release ball', '[P] pause'],
        init: (canvas, sound, onGameOver, onScore) => window.initBrickBreaker(canvas, sound, onGameOver, onScore)
    },
    {
        id: 'tictactoe-ai',
        title: 'Tic-Tac-Toe AI',
        category: 'casual',
        subCategory: 'Brain',
        spanClass: 'span-1x1', // Normal Bento grid slot
        bgClass: 'bg-gradient-purple',
        emoji: '❌',
        description: 'Engage in a quick match of Tic-Tac-Toe! Challenge the super-smart Minimax AI on three difficulty modes (Easy, Medium, and Impossible). Fully glassmorphic design with crisp glowing graphics.',
        controls: ['[Click] grid cells to play'],
        init: (canvas, sound, onGameOver, onScore) => window.initTicTacToe(canvas, sound, onGameOver, onScore)
    }
];

// List of category landing pages mixed in Bento Grid
const CATEGORY_TILES = [
    { type: 'category', id: 'cat-action', category: 'action', title: 'Action Games', bg: 'linear-gradient(135deg, #ff0844, #ffb199)', emoji: '🔥', spanClass: 'span-1x1' },
    { type: 'category', id: 'cat-puzzle', category: 'puzzle', title: 'Puzzle Games', bg: 'linear-gradient(135deg, #a18cd1, #fbc2eb)', emoji: '🧠', spanClass: 'span-1x1' },
    { type: 'category', id: 'cat-arcade', category: 'arcade', title: 'Arcade Games', bg: 'linear-gradient(135deg, #11998e, #38ef7d)', emoji: '👾', spanClass: 'span-1x1' },
    { type: 'category', id: 'cat-casual', category: 'casual', title: 'Casual Games', bg: 'linear-gradient(135deg, #feca57, #ff9f43)', emoji: '🎈', spanClass: 'span-1x1' }
];

// Profile Avatar customizer colors
const AVATAR_COLORS = [
    '#ff0844', '#00f2fe', '#a18cd1', '#10b981', '#feca57', 
    '#ff7675', '#0984e3', '#6c5ce7', '#00b894', '#fdcb6e',
    '#e17055', '#2d3436', '#ff9ff3', '#48dbfb', '#1dd1a1'
];

// App State Model
const state = {
    activeGame: null,
    soundEnabled: true,
    theme: 'dark',
    filterCategory: 'all',
    searchQuery: '',
    username: 'Gamer',
    avatar: {
        color: '#ff0844',
        eyes: 'cute',
        mouth: 'smile',
        hat: 'none'
    },
    plays: {},
    highscores: {},
    likes: {}, // gameId -> 'like' | 'dislike' | null
    totalPlayTime: 0, // in seconds
    activeGameInstance: null
};

// Main Initialization
document.addEventListener('DOMContentLoaded', () => {
    loadStateFromStorage();
    initTheme();
    initSound();
    initAvatarBuilder();
    renderHeaderProfile();
    renderGrid();
    setupEventListeners();
    
    // Playtime tracker timer
    setInterval(() => {
        state.totalPlayTime += 10;
        localStorage.setItem('pokie_playtime', state.totalPlayTime);
        updateStatsDashboard();
    }, 10000);
});

// Load variables from LocalStorage
function loadStateFromStorage() {
    state.username = localStorage.getItem('pokie_username') || 'Gamer';
    state.theme = localStorage.getItem('pokie_theme') || 'dark';
    state.soundEnabled = (localStorage.getItem('pokie_sound') !== 'false');
    state.totalPlayTime = parseInt(localStorage.getItem('pokie_playtime') || '0', 10);
    
    try {
        state.avatar = JSON.parse(localStorage.getItem('pokie_avatar')) || {
            color: '#ff0844',
            eyes: 'cute',
            mouth: 'smile',
            hat: 'none'
        };
        state.plays = JSON.parse(localStorage.getItem('pokie_plays')) || {};
        state.highscores = JSON.parse(localStorage.getItem('pokie_highscores')) || {};
        state.likes = JSON.parse(localStorage.getItem('pokie_likes')) || {};
    } catch (e) {
        console.error("Storage corrupted, rebuilding state defaults.");
    }
}

// Setup design themes
function initTheme() {
    document.documentElement.setAttribute('data-theme', state.theme);
    const themeBtn = document.getElementById('theme-toggle');
    updateThemeIcon(themeBtn);
}

function updateThemeIcon(btn) {
    if (state.theme === 'light') {
        btn.innerHTML = `
            <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="5"></circle>
                <line x1="12" y1="1" x2="12" y2="3"></line>
                <line x1="12" y1="21" x2="12" y2="23"></line>
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
                <line x1="1" y1="12" x2="3" y2="12"></line>
                <line x1="21" y1="12" x2="23" y2="12"></line>
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
            </svg>
        `;
    } else {
        btn.innerHTML = `
            <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
            </svg>
        `;
    }
}

// Sound state controller
function initSound() {
    updateSoundIcon(document.getElementById('sound-toggle'));
}

function updateSoundIcon(btn) {
    if (state.soundEnabled) {
        btn.innerHTML = `
            <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path>
            </svg>
        `;
    } else {
        btn.innerHTML = `
            <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                <line x1="23" y1="9" x2="17" y2="15"></line>
                <line x1="17" y1="9" x2="23" y2="15"></line>
            </svg>
        `;
    }
}

// Render dynamic Bento Grid
function renderGrid() {
    const grid = document.getElementById('games-grid');
    grid.innerHTML = '';
    
    // Filter games
    let filteredGames = GAMES.filter(game => {
        const matchesCategory = (state.filterCategory === 'all' || game.category === state.filterCategory || (state.filterCategory === 'multiplayer' && game.id === 'neon-snake'));
        const matchesSearch = game.title.toLowerCase().includes(state.searchQuery.toLowerCase()) || 
                              game.description.toLowerCase().includes(state.searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    // Create cards list. If category is all and search query is empty, mix category tiles in the grid.
    let itemsToRender = [];
    if (state.filterCategory === 'all' && !state.searchQuery) {
        // Interlace games and category promotional tiles
        // Let's place: Game 1, Cat 1, Game 2, Cat 2, Game 3, Cat 3, Game 4, Cat 4, Game 5
        let gameIdx = 0;
        let catIdx = 0;
        for (let i = 0; i < GAMES.length + CATEGORY_TILES.length; i++) {
            if (i % 2 === 0 && gameIdx < GAMES.length) {
                itemsToRender.push(GAMES[gameIdx++]);
            } else if (catIdx < CATEGORY_TILES.length) {
                itemsToRender.push(CATEGORY_TILES[catIdx++]);
            } else if (gameIdx < GAMES.length) {
                itemsToRender.push(GAMES[gameIdx++]);
            }
        }
    } else {
        itemsToRender = filteredGames;
    }

    if (itemsToRender.length === 0) {
        grid.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 3rem; color: var(--text-muted);">
                <span style="font-size: 3rem;">🔍</span>
                <h3 style="margin-top: 1rem; color: var(--text-main);">No games found for "${state.searchQuery}"</h3>
                <p>Try searching for something else or browse categories.</p>
            </div>
        `;
        return;
    }

    itemsToRender.forEach((item, index) => {
        const card = document.createElement('div');
        card.style.animation = `fadeIn 0.3s ease-out ${index * 0.05}s both`;
        
        if (item.type === 'category') {
            // Category promo card styling
            card.className = `game-card ${item.spanClass}`;
            card.innerHTML = `
                <div class="game-card-bg" style="background: ${item.bg}"></div>
                <div class="game-card-overlay">
                    <span style="font-size: 1.8rem; margin-bottom: auto; filter: drop-shadow(0 2px 5px rgba(0,0,0,0.3));">${item.emoji}</span>
                    <span class="game-card-title">${item.title}</span>
                    <span class="game-card-category">Explore Category</span>
                </div>
            `;
            card.addEventListener('click', () => {
                setCategory(item.category);
            });
        } else {
            // Standard Game card
            card.className = `game-card ${item.spanClass || 'span-1x1'}`;
            card.innerHTML = `
                <div class="game-card-bg ${item.bgClass || 'bg-gradient-purple'}">
                    <div style="width:100%; height:100%; display:flex; align-items:center; justify-content:center; font-size:3rem; filter:drop-shadow(0 4px 10px rgba(0,0,0,0.25))">
                        ${item.emoji}
                    </div>
                </div>
                <div class="game-card-overlay">
                    <span class="game-card-title">${item.title}</span>
                    <span class="game-card-category">${item.subCategory}</span>
                </div>
                <div class="game-card-play-btn">
                    <svg width="24" height="24" fill="currentColor" viewBox="0 0 24 24">
                        <polygon points="5 3 19 12 5 21 5 3"></polygon>
                    </svg>
                </div>
            `;
            card.addEventListener('click', () => {
                launchGame(item.id);
            });
        }
        grid.appendChild(card);
    });
}

// Launch Cinema view for a selected game
function launchGame(gameId) {
    const game = GAMES.find(g => g.id === gameId);
    if (!game) return;
    
    // Stop active game if any
    stopActiveGame();
    
    state.activeGame = gameId;
    
    // Increment plays
    state.plays[gameId] = (state.plays[gameId] || 0) + 1;
    localStorage.setItem('pokie_plays', JSON.stringify(state.plays));
    
    // Update DOM details
    document.getElementById('game-title').innerText = game.title;
    document.getElementById('info-game-title').innerText = game.title;
    document.getElementById('game-description').innerText = game.description;
    
    const iconDiv = document.getElementById('game-start-icon');
    iconDiv.innerText = game.emoji;
    iconDiv.className = `game-start-thumb ${game.bgClass}`;
    
    document.getElementById('game-start-title').innerText = game.title;
    document.getElementById('game-highscore-val').innerText = state.highscores[gameId] || 0;
    document.getElementById('game-plays-val').innerText = state.plays[gameId];
    
    // Inject controls list
    const controlsList = document.getElementById('game-controls-list');
    controlsList.innerHTML = '';
    game.controls.forEach(control => {
        const badge = document.createElement('span');
        badge.className = 'control-key';
        badge.innerText = control;
        controlsList.appendChild(badge);
    });
    
    // Setup Likes status
    const likeBtn = document.getElementById('like-btn');
    const dislikeBtn = document.getElementById('dislike-btn');
    likeBtn.className = 'btn-game-action';
    dislikeBtn.className = 'btn-game-action dislike';
    
    if (state.likes[gameId] === 'like') {
        likeBtn.classList.add('active');
    } else if (state.likes[gameId] === 'dislike') {
        dislikeBtn.classList.add('active');
    }
    
    // Inject comments
    renderComments();
    
    // Load related games in sidebar
    renderRelatedGames(gameId);
    
    // Show cinema screen overlay
    document.getElementById('games-grid').style.display = 'none';
    document.getElementById('categories-container').style.display = 'none';
    document.querySelector('.app-sidebar').style.display = 'none';
    
    const arena = document.getElementById('game-arena');
    arena.classList.add('active');
    
    // Reveal play screen start overlay
    document.getElementById('game-start-overlay').style.display = 'flex';
    
    // Scroll to top
    window.scrollTo(0,0);
}

// Stop current active canvas loop and clean up keyboard bindings
function stopActiveGame() {
    if (state.activeGameInstance && typeof state.activeGameInstance.destroy === 'function') {
        state.activeGameInstance.destroy();
    }
    state.activeGameInstance = null;
    state.activeGame = null;
}

// Return back to Bento Grid
function exitGame() {
    stopActiveGame();
    
    document.getElementById('game-arena').classList.remove('active');
    
    document.getElementById('games-grid').style.display = 'grid';
    document.getElementById('categories-container').style.display = 'flex';
    
    // Restore sidebar if on desktop screen
    if (window.innerWidth > 900) {
        document.querySelector('.app-sidebar').style.display = 'flex';
    } else {
        document.querySelector('.app-sidebar').style.display = 'none';
    }
    
    renderGrid();
}

// Initialize and start game in canvas
function startGame() {
    document.getElementById('game-start-overlay').style.display = 'none';
    const canvas = document.getElementById('game-canvas');
    
    const game = GAMES.find(g => g.id === state.activeGame);
    if (!game) return;
    
    // Launch the specific game engine loop
    if (typeof game.init === 'function') {
        state.activeGameInstance = game.init(
            canvas,
            state.soundEnabled,
            // GameOver Callback
            (score) => {
                checkAndSaveHighscore(state.activeGame, score);
            },
            // Score Update Callback
            (score) => {
                // optional live score handler
            }
        );
    }
}

// Check and save Highscore
function checkAndSaveHighscore(gameId, score) {
    const currentHigh = state.highscores[gameId] || 0;
    if (score > currentHigh) {
        state.highscores[gameId] = score;
        localStorage.setItem('pokie_highscores', JSON.stringify(state.highscores));
        document.getElementById('game-highscore-val').innerText = score;
        showToast(`🏆 New Highscore: ${score}!`);
        updateStatsDashboard();
    }
}

// Load side suggestions panel
function renderRelatedGames(activeId) {
    const list = document.getElementById('related-games-list');
    list.innerHTML = '';
    
    const related = GAMES.filter(g => g.id !== activeId);
    related.forEach(game => {
        const item = document.createElement('div');
        item.className = 'related-item';
        item.innerHTML = `
            <div class="related-thumb ${game.bgClass}">${game.emoji}</div>
            <div class="related-info">
                <div class="related-title">${game.title}</div>
                <div class="related-category">${game.subCategory}</div>
            </div>
        `;
        item.addEventListener('click', () => {
            launchGame(game.id);
        });
        list.appendChild(item);
    });
}

// Setup Categories switcher
function setCategory(catId) {
    state.filterCategory = catId;
    
    // Update pills active styling
    const pills = document.querySelectorAll('.category-pill');
    pills.forEach(p => {
        if (p.getAttribute('data-category') === catId) {
            p.classList.add('active');
        } else {
            p.classList.remove('active');
        }
    });

    // Update sidebar nav item styling
    const navItems = document.querySelectorAll('.sidebar-nav-item');
    navItems.forEach(n => {
        if (n.getAttribute('data-category') === catId) {
            n.classList.add('active');
        } else {
            n.classList.remove('active');
        }
    });
    
    if (state.activeGame) {
        exitGame();
    }
    
    renderGrid();
}

// Setup Event Listeners
function setupEventListeners() {
    // Logo returns to home
    document.getElementById('logo-btn').addEventListener('click', () => {
        setCategory('all');
        state.searchQuery = '';
        const searchInput = document.getElementById('search-bar');
        searchInput.value = '';
        document.getElementById('search-clear').classList.remove('active');
        exitGame();
    });

    // Back to grid button
    document.getElementById('back-to-grid').addEventListener('click', exitGame);
    
    // Play button on overlay
    document.getElementById('btn-play-now').addEventListener('click', startGame);

    // Search input
    const searchBar = document.getElementById('search-bar');
    const searchClear = document.getElementById('search-clear');
    
    searchBar.addEventListener('input', (e) => {
        state.searchQuery = e.target.value;
        if (state.searchQuery) {
            searchClear.classList.add('active');
        } else {
            searchClear.classList.remove('active');
        }
        
        if (state.activeGame) {
            exitGame();
        }
        renderGrid();
    });

    searchClear.addEventListener('click', () => {
        searchBar.value = '';
        state.searchQuery = '';
        searchClear.classList.remove('active');
        renderGrid();
    });

    // Category pills click
    const pills = document.querySelectorAll('.category-pill');
    pills.forEach(p => {
        if (p.id !== 'surprise-btn') {
            p.addEventListener('click', () => {
                setCategory(p.getAttribute('data-category'));
            });
        }
    });

    // Sidebar navigation click
    const navItems = document.querySelectorAll('.sidebar-nav-item');
    navItems.forEach(n => {
        n.addEventListener('click', () => {
            setCategory(n.getAttribute('data-category'));
        });
    });

    // Surprise Me Button - plays a random game!
    document.getElementById('surprise-btn').addEventListener('click', () => {
        const randIndex = Math.floor(Math.random() * GAMES.length);
        const randomGame = GAMES[randIndex];
        launchGame(randomGame.id);
    });

    // Sound toggle button
    document.getElementById('sound-toggle').addEventListener('click', () => {
        state.soundEnabled = !state.soundEnabled;
        localStorage.setItem('pokie_sound', state.soundEnabled);
        updateSoundIcon(document.getElementById('sound-toggle'));
        if (state.activeGameInstance && typeof state.activeGameInstance.setSound === 'function') {
            state.activeGameInstance.setSound(state.soundEnabled);
        }
    });

    // Theme toggle button
    document.getElementById('theme-toggle').addEventListener('click', () => {
        state.theme = (state.theme === 'dark') ? 'light' : 'dark';
        localStorage.setItem('pokie_theme', state.theme);
        initTheme();
    });

    // Profile Trigger
    document.getElementById('profile-btn').addEventListener('click', openProfileDrawer);
    document.getElementById('drawer-close').addEventListener('click', closeProfileDrawer);
    document.getElementById('drawer-backdrop').addEventListener('click', closeProfileDrawer);

    // Profile Username input change
    document.getElementById('username-input').addEventListener('change', (e) => {
        let name = e.target.value.trim();
        if (name.length === 0) name = 'Gamer';
        state.username = name;
        localStorage.setItem('pokie_username', name);
        document.getElementById('header-username').innerText = name;
        showToast("Profile name updated!");
    });

    // Likes/Dislikes handler
    const likeBtn = document.getElementById('like-btn');
    const dislikeBtn = document.getElementById('dislike-btn');
    
    likeBtn.addEventListener('click', () => {
        const gId = state.activeGame;
        if (!gId) return;
        
        if (state.likes[gId] === 'like') {
            state.likes[gId] = null;
            likeBtn.classList.remove('active');
        } else {
            state.likes[gId] = 'like';
            likeBtn.classList.add('active');
            dislikeBtn.classList.remove('active');
            showToast("Liked this game!");
        }
        localStorage.setItem('pokie_likes', JSON.stringify(state.likes));
    });

    dislikeBtn.addEventListener('click', () => {
        const gId = state.activeGame;
        if (!gId) return;
        
        if (state.likes[gId] === 'dislike') {
            state.likes[gId] = null;
            dislikeBtn.classList.remove('active');
        } else {
            state.likes[gId] = 'dislike';
            dislikeBtn.classList.add('active');
            likeBtn.classList.remove('active');
            showToast("Disliked this game.");
        }
        localStorage.setItem('pokie_likes', JSON.stringify(state.likes));
    });

    // Fullscreen toggler
    document.getElementById('fullscreen-btn').addEventListener('click', () => {
        const viewport = document.getElementById('game-viewport-container');
        if (!document.fullscreenElement) {
            viewport.requestFullscreen().catch(err => {
                // fallback: toggle class if requestFullscreen is blocked
                viewport.classList.toggle('fullscreen');
            });
        } else {
            document.exitFullscreen();
        }
    });

    document.addEventListener('fullscreenchange', () => {
        const viewport = document.getElementById('game-viewport-container');
        if (document.fullscreenElement) {
            viewport.classList.add('fullscreen');
        } else {
            viewport.classList.remove('fullscreen');
        }
        // Resize canvas elements inside game
        if (state.activeGameInstance && typeof state.activeGameInstance.resize === 'function') {
            setTimeout(() => {
                state.activeGameInstance.resize();
            }, 100);
        }
    });

    // Comment Submittal
    document.getElementById('comment-submit').addEventListener('click', submitComment);
    document.getElementById('comment-text').addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            submitComment();
        }
    });
}

// Avatar Builder logic
function initAvatarBuilder() {
    // Generate color picker options
    const colorsGrid = document.getElementById('avatar-colors');
    colorsGrid.innerHTML = '';
    AVATAR_COLORS.forEach(color => {
        const dot = document.createElement('div');
        dot.className = 'color-dot';
        dot.style.backgroundColor = color;
        if (state.avatar.color === color) dot.classList.add('active');
        
        dot.addEventListener('click', () => {
            document.querySelectorAll('.color-dot').forEach(d => d.classList.remove('active'));
            dot.classList.add('active');
            state.avatar.color = color;
            saveAvatar();
        });
        colorsGrid.appendChild(dot);
    });

    // Bind eye, mouth, hat button selectors
    bindBuilderSelector('avatar-eyes', 'eyes');
    bindBuilderSelector('avatar-mouth', 'mouth');
    bindBuilderSelector('avatar-hat', 'hat');

    renderBuilderAvatar();
}

function bindBuilderSelector(containerId, property) {
    const container = document.getElementById(containerId);
    const btns = container.querySelectorAll('.select-btn');
    
    btns.forEach(btn => {
        const value = btn.getAttribute(`data-${property}`);
        if (state.avatar[property] === value) {
            btns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        }
        
        btn.addEventListener('click', () => {
            container.querySelectorAll('.select-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            state.avatar[property] = value;
            saveAvatar();
        });
    });
}

function saveAvatar() {
    localStorage.setItem('pokie_avatar', JSON.stringify(state.avatar));
    renderBuilderAvatar();
    renderHeaderProfile();
}

function renderBuilderAvatar() {
    const frame = document.getElementById('builder-avatar-frame');
    frame.innerHTML = generateAvatarSVG(state.avatar);
}

function renderHeaderProfile() {
    const headAvatar = document.getElementById('header-avatar-container');
    headAvatar.innerHTML = generateAvatarSVG(state.avatar);
    
    document.getElementById('header-username').innerText = state.username;
    document.getElementById('username-input').value = state.username;
}

// Open/Close slide-out Profile panel
function openProfileDrawer() {
    document.getElementById('profile-drawer').classList.add('open');
    document.getElementById('drawer-backdrop').classList.add('active');
    updateStatsDashboard();
}

function closeProfileDrawer() {
    document.getElementById('profile-drawer').classList.remove('open');
    document.getElementById('drawer-backdrop').classList.remove('active');
}

// Update Stats inside profile panel
function updateStatsDashboard() {
    let totalPlays = 0;
    for (const key in state.plays) {
        totalPlays += state.plays[key];
    }
    document.getElementById('stats-played-count').innerText = totalPlays;
    
    const minutes = Math.floor(state.totalPlayTime / 60);
    document.getElementById('stats-playtime').innerText = `${minutes}m`;
    
    // Highscores listing
    const scoreList = document.getElementById('stats-highscores');
    scoreList.innerHTML = '';
    
    GAMES.forEach(game => {
        const best = state.highscores[game.id] || 0;
        const scoreRow = document.createElement('div');
        scoreRow.className = 'highscore-item';
        scoreRow.innerHTML = `
            <span class="highscore-game">${game.title}</span>
            <span class="highscore-val">${best} pts</span>
        `;
        scoreList.appendChild(scoreRow);
    });
}

// Comments controller
function renderComments() {
    const list = document.getElementById('comments-list');
    list.innerHTML = '';
    
    const gameId = state.activeGame;
    if (!gameId) return;
    
    const comments = JSON.parse(localStorage.getItem(`pokie_comments_${gameId}`)) || [];
    
    if (comments.length === 0) {
        list.innerHTML = `
            <div style="text-align: center; color: var(--text-muted); font-size: 0.85rem; padding: 1.5rem 0;">
                No messages yet. Be the first to share your score!
            </div>
        `;
        return;
    }

    // Sort by timestamp desc
    comments.slice().reverse().forEach(cmt => {
        const item = document.createElement('div');
        item.className = 'comment-item';
        
        const avatarStr = generateAvatarSVG(cmt.avatar || { color: '#bbb', eyes: 'cute', mouth: 'smile', hat: 'none' });
        
        item.innerHTML = `
            <div class="comment-meta">
                <div style="display:flex; align-items:center; gap:0.4rem;">
                    <div style="width:20px; height:20px; border-radius:50%; overflow:hidden;">${avatarStr}</div>
                    <span class="comment-author">${cmt.username}</span>
                </div>
                <span>${cmt.time}</span>
            </div>
            <div class="comment-text">${cmt.text}</div>
        `;
        list.appendChild(item);
    });
}

function submitComment() {
    const textArea = document.getElementById('comment-text');
    const text = textArea.value.trim();
    if (!text || !state.activeGame) return;
    
    const gameId = state.activeGame;
    const comments = JSON.parse(localStorage.getItem(`pokie_comments_${gameId}`)) || [];
    
    const date = new Date();
    const formattedDate = date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    const newComment = {
        username: state.username,
        avatar: Object.assign({}, state.avatar),
        text: text,
        time: formattedDate
    };
    
    comments.push(newComment);
    localStorage.setItem(`pokie_comments_${gameId}`, JSON.stringify(comments));
    
    textArea.value = '';
    renderComments();
    showToast("Comment posted!");
}

// Display modern toast overlay
function showToast(msg) {
    const toast = document.getElementById('toast');
    toast.innerText = msg;
    toast.classList.add('active');
    
    // clear active after timeout
    setTimeout(() => {
        toast.classList.remove('active');
    }, 2500);
}
