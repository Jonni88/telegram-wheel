// Telegram Web App init
const tg = window.Telegram.WebApp;
tg.expand();
tg.ready();

// Game State
let gameState = {
    spinsLeft: 3,
    totalWon: 0,
    points: 100,
    lastWin: null,
    history: []
};

// Load state from localStorage
function loadState() {
    const saved = localStorage.getItem('wheelGameState');
    if (saved) {
        gameState = JSON.parse(saved);
    }
    updateUI();
}

// Save state
function saveState() {
    localStorage.setItem('wheelGameState', JSON.stringify(gameState));
}

// Prizes configuration
const prizes = [
    { id: 1, name: '10 Stars', icon: '⭐', color: '#6c5ce7', probability: 25, value: 10 },
    { id: 2, name: '25 Stars', icon: '⭐', color: '#a29bfe', probability: 20, value: 25 },
    { id: 3, name: '50 Stars', icon: '⭐', color: '#fd79a8', probability: 15, value: 50 },
    { id: 4, name: '100 Stars', icon: '⭐', color: '#e84393', probability: 10, value: 100 },
    { id: 5, name: '500 Stars', icon: '⭐', color: '#00b894', probability: 5, value: 500 },
    { id: 6, name: '+1 Спин', icon: '🎰', color: '#fdcb6e', probability: 15, value: 0 },
    { id: 7, name: '+50 Очков', icon: '💎', color: '#00cec9', probability: 8, value: 0 },
    { id: 8, name: 'Jackpot!', icon: '💰', color: '#e17055', probability: 2, value: 1000 }
];

// Canvas setup
const canvas = document.getElementById('wheel');
const ctx = canvas.getContext('2d');
const centerX = canvas.width / 2;
const centerY = canvas.height / 2;
const radius = 150;

let currentAngle = 0;
let isSpinning = false;

// Draw wheel
function drawWheel() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    const segmentAngle = (2 * Math.PI) / prizes.length;
    
    prizes.forEach((prize, index) => {
        const startAngle = currentAngle + index * segmentAngle;
        const endAngle = startAngle + segmentAngle;
        
        // Draw segment
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, startAngle, endAngle);
        ctx.closePath();
        ctx.fillStyle = prize.color;
        ctx.fill();
        ctx.strokeStyle = '#0f0f1a';
        ctx.lineWidth = 4;
        ctx.stroke();
        
        // Draw text
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(startAngle + segmentAngle / 2);
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 14px Inter';
        ctx.fillText(prize.icon, 100, 5);
        ctx.font = '10px Inter';
        ctx.fillText(prize.name, 100, 20);
        ctx.restore();
    });
    
    // Draw outer ring
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
    ctx.strokeStyle = '#fdcb6e';
    ctx.lineWidth = 6;
    ctx.stroke();
    
    // Draw inner decorative circles
    for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * 2 * Math.PI;
        const x = centerX + Math.cos(angle) * (radius + 10);
        const y = centerY + Math.sin(angle) * (radius + 10);
        
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, 2 * Math.PI);
        ctx.fillStyle = '#fdcb6e';
        ctx.fill();
    }
}

// Get random prize based on probability
function getRandomPrize() {
    const totalProbability = prizes.reduce((sum, p) => sum + p.probability, 0);
    let random = Math.random() * totalProbability;
    
    for (const prize of prizes) {
        random -= prize.probability;
        if (random <= 0) {
            return prize;
        }
    }
    
    return prizes[0];
}

// Spin the wheel
function spin() {
    if (isSpinning) return;
    if (gameState.spinsLeft <= 0) {
        showNoSpinsModal();
        return;
    }
    
    isSpinning = true;
    gameState.spinsLeft--;
    saveState();
    updateUI();
    
    const spinBtn = document.getElementById('spinBtn');
    spinBtn.disabled = true;
    spinBtn.classList.add('spinning');
    
    // Get winning prize
    const winningPrize = getRandomPrize();
    const prizeIndex = prizes.indexOf(winningPrize);
    
    // Calculate target angle
    const segmentAngle = (2 * Math.PI) / prizes.length;
    const targetAngle = 2 * Math.PI - (prizeIndex * segmentAngle + segmentAngle / 2) - Math.PI / 2;
    
    // Animation parameters
    const spins = 5 + Math.random() * 3; // 5-8 full rotations
    const totalRotation = spins * 2 * Math.PI + targetAngle - currentAngle;
    const duration = 4000; // 4 seconds
    const startTime = Date.now();
    const startAngle = currentAngle;
    
    // Easing function (ease-out)
    function easeOut(t) {
        return 1 - Math.pow(1 - t, 3);
    }
    
    function animate() {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easedProgress = easeOut(progress);
        
        currentAngle = startAngle + totalRotation * easedProgress;
        drawWheel();
        
        if (progress < 1) {
            requestAnimationFrame(animate);
        } else {
            // Animation complete
            isSpinning = false;
            spinBtn.disabled = false;
            spinBtn.classList.remove('spinning');
            
            // Handle win
            handleWin(winningPrize);
        }
    }
    
    animate();
    
    // Haptic feedback
    if (tg.HapticFeedback) {
        tg.HapticFeedback.impactOccurred('medium');
    }
}

// Handle win
function handleWin(prize) {
    gameState.lastWin = prize;
    gameState.history.unshift({
        prize: prize.name,
        date: new Date().toLocaleString('ru-RU')
    });
    
    // Apply prize
    switch (prize.id) {
        case 1: case 2: case 3: case 4: case 5: case 8:
            gameState.totalWon += prize.value;
            break;
        case 6: // +1 Spin
            gameState.spinsLeft += 1;
            break;
        case 7: // +50 Points
            gameState.points += 50;
            break;
    }
    
    saveState();
    updateUI();
    
    // Show modal
    document.getElementById('modalPrizeValue').textContent = prize.name;
    document.getElementById('winModal').classList.add('active');
    
    // Haptic feedback
    if (tg.HapticFeedback) {
        tg.HapticFeedback.notificationOccurred('success');
    }
}

// Update UI
function updateUI() {
    document.getElementById('spinsLeft').textContent = gameState.spinsLeft;
    document.getElementById('totalWon').textContent = gameState.totalWon;
    document.getElementById('userPoints').textContent = gameState.points;
    
    // Update last win
    const lastWinEl = document.getElementById('lastWin');
    if (gameState.lastWin) {
        lastWinEl.style.display = 'block';
        document.getElementById('winPrize').textContent = gameState.lastWin.name;
    }
}

// Render prizes grid
function renderPrizes() {
    const grid = document.getElementById('prizesGrid');
    grid.innerHTML = prizes.map(prize => `
        <div class="prize-item">
            <div class="prize-icon">${prize.icon}</div>
            <div class="prize-name">${prize.name}</div>
        </div>
    `).join('');
}

// Render leaderboard
function renderLeaderboard() {
    const leaders = [
        { name: 'Александр', prize: '1000 Stars', score: 12500 },
        { name: 'Мария', prize: '500 Stars', score: 8900 },
        { name: 'Дмитрий', prize: '100 Stars', score: 5600 },
        { name: 'Анна', prize: '50 Stars', score: 3200 },
        { name: 'Игорь', prize: '25 Stars', score: 1800 }
    ];
    
    const list = document.getElementById('leadersList');
    list.innerHTML = leaders.map((leader, index) => {
        const rankClass = index === 0 ? 'gold' : index === 1 ? 'silver' : index === 2 ? 'bronze' : 'other';
        return `
            <div class="leader-item">
                <div class="leader-rank ${rankClass}">${index + 1}</div>
                <div class="leader-info">
                    <div class="leader-name">${leader.name}</div>
                    <div class="leader-prize">${leader.prize}</div>
                </div>
                <div class="leader-score">${leader.score.toLocaleString()}</div>
            </div>
        `;
    }).join('');
}

// Modal functions
function closeModal() {
    document.getElementById('winModal').classList.remove('active');
}

function showNoSpinsModal() {
    document.getElementById('noSpinsModal').classList.add('active');
}

function closeNoSpinsModal() {
    document.getElementById('noSpinsModal').classList.remove('active');
}

// Buy spins
function buySpins() {
    if (gameState.points >= 50) {
        gameState.points -= 50;
        gameState.spinsLeft += 1;
        saveState();
        updateUI();
        
        if (tg.HapticFeedback) {
            tg.HapticFeedback.notificationOccurred('success');
        }
        
        // Show notification
        showNotification('✅ Куплено +1 вращение!');
    } else {
        showNotification('❌ Недостаточно очков!');
        if (tg.HapticFeedback) {
            tg.HapticFeedback.notificationOccurred('error');
        }
    }
}

// Share app
function shareApp() {
    const text = '🎰 Крути Колесо Фортуны в Telegram! Выигрывай Stars и призы!';
    const url = 'https://t.me/YOUR_BOT_NAME'; // Replace with your bot
    
    if (tg.openTelegramLink) {
        tg.openTelegramLink(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`);
    }
    
    // Bonus for sharing
    setTimeout(() => {
        gameState.spinsLeft += 1;
        saveState();
        updateUI();
        showNotification('🎁 +1 вращение за приглашение!');
    }, 1000);
}

// Show notification
function showNotification(message) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: var(--surface);
        color: white;
        padding: 16px 24px;
        border-radius: 12px;
        border: 1px solid rgba(255,255,255,0.1);
        z-index: 10000;
        animation: slideDown 0.3s ease;
        font-weight: 600;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideUp 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 2000);
}

// Add animations CSS
const style = document.createElement('style');
style.textContent = `
    @keyframes slideDown {
        from { opacity: 0; transform: translateX(-50%) translateY(-20px); }
        to { opacity: 1; transform: translateX(-50%) translateY(0); }
    }
    @keyframes slideUp {
        from { opacity: 1; transform: translateX(-50%) translateY(0); }
        to { opacity: 0; transform: translateX(-50%) translateY(-20px); }
    }
`;
document.head.appendChild(style);

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadState();
    drawWheel();
    renderPrizes();
    renderLeaderboard();
    
    // Set Telegram theme
    if (tg.setHeaderColor) {
        tg.setHeaderColor('#0f0f1a');
    }
    if (tg.setBackgroundColor) {
        tg.setBackgroundColor('#0f0f1a');
    }
});

// Close modals on outside click
document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('active');
        }
    });
});
