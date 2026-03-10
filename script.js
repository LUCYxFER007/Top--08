const distractorWords = [
    "Empty", "Miss", "Nope", "Nothing Here", "Try Again", "Keep Going",
    "Dust", "Shadow", "Void", "Blank", "Zero", "Null", "Error 404", "Far Off",
    "Not It", "False", "Illusion", "Mirage"
];

const password = "The Sweep Help";

let startTime;
let timerInterval;
let currentLevel = 1;

document.addEventListener('DOMContentLoaded', () => {
    // Determine level from URL or body info
    const path = window.location.pathname;
    if (path.includes('page2')) currentLevel = 2;
    else if (path.includes('page3')) currentLevel = 3;
    else if (path.includes('page4')) currentLevel = 4;
    else if (path.includes('page5')) currentLevel = 5;
    else currentLevel = 1;

    // Reset times if starting from level 1
    if (currentLevel === 1) {
        sessionStorage.setItem('roundTimes', JSON.stringify([]));
    }

    startTime = Date.now();
    const timerDisplay = document.getElementById('timerDisplay');
    
    // Start timer
    timerInterval = setInterval(() => {
        const elapsedSec = Math.floor((Date.now() - startTime) / 1000);
        if (timerDisplay) timerDisplay.textContent = formatTime(elapsedSec);
    }, 1000);
    const grid = document.querySelector('.grid');
    const nextPageUrl = document.body.dataset.nextPage;
    
    // Calculate total blocks: Level 1 starts with 30, adds 10 per level
    const totalBlocks = 30 + ((currentLevel - 1) * 10);

    // Update grid CSS to roughly square
    const cols = Math.ceil(Math.sqrt(totalBlocks));
    grid.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    
    // Choose random index for the password
    const passwordIndex = Math.floor(Math.random() * totalBlocks);
    
    // Create blocks
    for (let i = 0; i < totalBlocks; i++) {
        const block = document.createElement('div');
        block.classList.add('block');
        
        if (i === passwordIndex) {
            block.dataset.type = 'password';
            block.dataset.content = password;
        } else {
            block.dataset.type = 'distractor';
            const randomWord = distractorWords[Math.floor(Math.random() * distractorWords.length)];
            block.dataset.content = randomWord;
        }
        
        block.addEventListener('click', handleBlockClick);
        grid.appendChild(block);
    }
});

function handleBlockClick(event) {
    const block = event.target;
    
    // Ignore if already revealed
    if (block.classList.contains('revealed')) return;
    
    // Reveal block
    block.classList.add('revealed');
    block.textContent = block.dataset.content;
    
    if (block.dataset.type === 'password') {
        block.classList.add('password');
        clearInterval(timerInterval);
        showModal(true);
    } else {
        block.classList.add('distractor');
        // Disable other blocks optionally, or just let them keep playing
    }
}

function showModal(isWin) {
    const modal = document.getElementById('resultModal');
    const modalTitle = document.getElementById('modalTitle');
    const modalText = document.getElementById('modalText');
    const modalTime = document.getElementById('modalTime');
    const nextBtn = document.getElementById('nextBtn');
    
    const nextPageUrl = document.body.dataset.nextPage;

    if (isWin) {
        const roundTimeSec = Math.floor((Date.now() - startTime) / 1000);
        
        // Retrieve and update round times array
        let roundTimes = JSON.parse(sessionStorage.getItem('roundTimes') || '[]');
        roundTimes.push(roundTimeSec);
        sessionStorage.setItem('roundTimes', JSON.stringify(roundTimes));

        modalTitle.textContent = "Access Granted";
        
        if (nextPageUrl) {
            modalText.textContent = `You found the password: "${password}". Proceed to the next level.`;
            if (modalTime) modalTime.innerHTML = `<strong>Round ${currentLevel} Time:</strong> ${formatTime(roundTimeSec)}`;
            nextBtn.textContent = "Next Level";
            nextBtn.href = nextPageUrl;
            nextBtn.style.display = 'inline-block';
        } else {
            // Final page logic
            modalTitle.textContent = "Congratulations!";
            modalText.textContent = `You found the final password: "${password}". You have conquered the Minisweeper!`;
            
            if (modalTime) {
                let htmlContent = `<div style="text-align: left; display: inline-block;">`;
                let totalSec = 0;
                roundTimes.forEach((time, index) => {
                    htmlContent += `<strong>Round ${index + 1} Time:</strong> ${formatTime(time)}<br>`;
                    totalSec += time;
                });
                htmlContent += `<hr style="border-color: rgba(255,255,255,0.1); margin: 8px 0;">`;
                htmlContent += `<strong>Total Game Time:</strong> ${formatTime(totalSec)}</div>`;
                modalTime.innerHTML = htmlContent;
            }
            nextBtn.style.display = 'none'; // No next page
        }
    }
    
    modal.classList.add('active');
}

function formatTime(seconds) {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
}
