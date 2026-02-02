const app = document.getElementById('scene-container');
const bgContainer = document.getElementById('bg-container');
const bgBack = document.getElementById('bg-back');
const bgFront = document.getElementById('bg-front');
const transOverlay = document.getElementById('transition-overlay');

const state = {
  currentScene: 0,
  noCount: 0,
  lastRunAway: 0,
  mouse: { x: 0, y: 0 },
  revealedPolaroids: 0,
  isTransitioning: false
};

const beggingMessages = [
  "No? 🥺",
  "Are you sure? 💔",
  "Think again! 🧐",
  "Please? 🙏",
  "I beg youuuu! 😭",
  "Really? 🥺",
  "Don't do this! 🛑",
  "Have mercy! 👼",
  "Pretty please? 🍭",
  "I'll be so sad... 😿",
  "Wait! One more chance? ⏳",
  "My heart is breaking! 💔",
  "You're making me cry! 😭",
  "PLEASE PLEASE PLEASE! 😭",
  "Okay, now you're just being mean! 😂"
];

const polaroids = [
  { text: "SHARE MY FRIES 🍟", img: "1.jpeg" },
  { text: "FAVORITE LAUGH 🎵", img: "2.jpeg" },
  { text: "A LITERAL DREAM ✨", img: "3.jpeg" },
  { text: "PURE MAGIC 🪄", img: "4.jpeg" },
  { text: "STUPID JOKES 🃏", img: "5.jpeg" },
  { text: "WEIRD TOGETHER 🦄", img: "6.jpeg" }
];

const futurePoints = [
  { top: '80%', left: '10%', text: 'endless coffee dates ☕️' },
  { top: '30%', left: '50%', text: 'quiet rainy days ☔️' },
  { top: '60%', left: '90%', text: 'growing old together 👵👴' },
  { top: '20%', left: '20%', text: 'traveling the world ✈️' },
  { top: '70%', left: '70%', text: 'building a home 🏠' }
];

const scenes = [
  // Scene 0: Intro
  () => `
    <div class="scene active" id="scene-0">
      <h1 class="fade-in parallax" data-depth="0.2">hi… I made something for you.</h1>
      <button class="intro-btn fade-in parallax" data-depth="0.1" onclick="nextScene()">open</button>
    </div>
  `,
  // Scene 1: Polaroid Stack
  () => {
    state.revealedPolaroids = 0;
    return `
      <div class="scene active" id="scene-1">
        <h1 class="fade-in">things I love about us...</h1>
        <div class="polaroid-stack fade-in" id="polaroid-stack">
          ${polaroids.map((p, i) => `
            <div class="polaroid" 
                 style="z-index: ${polaroids.length - i}; transform: rotate(${(Math.random() - 0.5) * 15}deg); transition-delay: ${i * 0.05}s"
                 onclick="tossPolaroid(this)">
              <div class="img-container">
                <img src="${p.img}" alt="memory">
              </div>
              <div class="caption">${p.text}</div>
            </div>
          `).join('')}
        </div>
        <button class="fade-in" style="margin-top: 2rem; opacity: 0; pointer-events: none;" id="notes-next" onclick="nextScene()">continue</button>
      </div>
    `;
  },
  // Scene 2: Soft Future
  () => `
    <div class="scene active" id="scene-2">
      <h1 class="fade-in">where we're going...</h1>
      <div class="future-path fade-in">
        <svg class="curve-svg" viewBox="0 0 600 200">
          <path d="M 50 150 Q 300 0 550 150" fill="transparent" stroke="rgba(255,128,171,0.5)" stroke-width="2" stroke-dasharray="5,5" />
        </svg>
        ${futurePoints.map((pt, i) => `
          <div class="glowing-dot" style="top: ${pt.top}; left: ${pt.left};"></div>
          <div class="dot-label" style="top: calc(${pt.top} - 40px); left: ${pt.left};">${pt.text}</div>
        `).join('')}
      </div>
      <button class="fade-in" style="margin-top: 2rem;" onclick="nextScene()">next</button>
    </div>
  `,
  // Scene 3: Starry Night
  () => {
    state.starsConnected = 0;
    setTimeout(initStarryNight, 100);
    return `
      <div class="scene active" id="scene-3">
        <div class="starry-container" id="starry-anchor">
          <canvas id="constellation-canvas"></canvas>
          <h1 class="fade-in starry-h1" style="position: relative; z-index: 10; margin-bottom: 0.5rem;">You are my entire universe.</h1>
          <p class="fade-in" style="position: relative; z-index: 10; color: rgba(255,255,255,0.5); font-style: italic;">(move your mouse to connect the stars)</p>
          <button class="fade-in" style="position: relative; z-index: 10; margin-top: 3rem; background: rgba(255,255,255,0.1); color: white; border-color: rgba(255,255,255,0.2); opacity: 0; pointer-events: none;" id="starry-next" onclick="nextScene()">continue</button>
        </div>
      </div>
    `;
  },
  // Scene 4: Poetry
  () => {
    setTimeout(() => startPoetry(), 1000);
    return `
      <div class="scene active" id="scene-4">
        <div class="poetry-container" id="poetry-text"></div>
        <button class="fade-in" style="margin-top: 2rem; opacity: 0; pointer-events: none;" id="poetry-next" onclick="nextScene()">next</button>
      </div>
    `;
  },
  // Scene 5: Question
  () => `
    <div class="scene active" id="scene-5">
      <h1 class="fade-in">Will you be my Valentine?</h1>
      <div class="btn-group fade-in">
        <button onclick="sayYes()">Yes</button>
        <button class="no-btn" onmouseover="runAway(this)" ontouchstart="runAway(this)" onclick="runAway(this)">No</button>
      </div>
    </div>
  `,
  // Scene 6: Final Celebration
  () => `
    <div class="scene active" id="scene-6">
      <h1 class="fade-in">I’m really happy you’re here.</h1>
      <p class="fade-in">❤️</p>
      <button class="fade-in" style="margin-top: 2rem; animation-delay: 1s" onclick="nextScene()">read my letter</button>
    </div>
  `,
  // Scene 7: The Letter Card Pop-out
  () => `
    <div class="scene active" id="scene-7">
      <div class="envelope-wrapper fade-in" onclick="toggleEnvelope(this)">
        <div class="envelope-back"></div>
        <div class="letter-card">
          <div class="stamp">❤️</div>
          <div class="letter-text">
            To my Cutieeee Babaudii,<br><br>
            Thank you for saying yes(Though Already You're Mine). Every moment with you feels like a gift. 
            I promise more laughs, shared fries, and quiet rainy days. 
            You make my world so much brighter.<br><br>
            Always Yours.
          </div>
          <div class="letter-footer">GK</div>
        </div>
        <div class="envelope-front"></div>
        <div class="flap"></div>
      </div>
      <p class="fade-in" style="margin-top: 2rem; color: var(--text-secondary); opacity: 0.6;">(click the envelope to open)</p>
    </div>
  `
];

const backgrounds = [
  'radial-gradient(circle at center, var(--bg-pink) 0%, var(--bg-white) 100%)',
  'radial-gradient(circle at center, var(--bg-lavender) 0%, var(--bg-white) 100%)',
  'radial-gradient(circle at center, var(--bg-beige) 0%, var(--bg-white) 100%)',
  'var(--bg-midnight)', // Starry night
  'radial-gradient(circle at center, #ffffff 0%, var(--bg-pink) 100%)',
  'radial-gradient(circle at center, var(--bg-pink) 0%, var(--bg-white) 100%)',
  'radial-gradient(circle at center, #ff80ab 0%, var(--bg-pink) 100%)',
  'radial-gradient(circle at center, var(--bg-white) 0%, var(--bg-beige) 100%)'
];

function renderScene() {
  if (state.isTransitioning) return;
  state.isTransitioning = true;

  const current = document.querySelector('.scene');

  // Start flash
  transOverlay.classList.add('flash');

  if (current) {
    current.classList.remove('active');
    current.classList.add('exit');

    setTimeout(() => {
      // Cross-fade backgrounds
      bgBack.style.background = backgrounds[state.currentScene - 1] || backgrounds[0];
      bgBack.style.opacity = 1;

      bgFront.style.background = backgrounds[state.currentScene];
      bgFront.style.opacity = 0;

      // Trigger cross-fade
      setTimeout(() => {
        bgFront.style.opacity = 1;
      }, 50);

      app.innerHTML = scenes[state.currentScene]();

      // Stop flash
      setTimeout(() => {
        transOverlay.classList.remove('flash');
        state.isTransitioning = false;
      }, 400);

    }, 800);
  } else {
    // Initial load
    bgFront.style.background = backgrounds[state.currentScene];
    bgBack.style.background = backgrounds[state.currentScene];
    bgFront.style.opacity = 1;
    app.innerHTML = scenes[state.currentScene]();
    state.isTransitioning = false;
  }
}

window.nextScene = () => {
  if (state.currentScene < scenes.length - 1) {
    state.currentScene++;
    renderScene();
  }
};

window.tossPolaroid = (el) => {
  const x = (Math.random() - 0.5) * window.innerWidth * 1.5;
  const y = (Math.random() - 0.5) * window.innerHeight * 1.5;
  const rot = (Math.random() - 0.5) * 120;

  el.style.transform = `translate(${x}px, ${y}px) rotate(${rot}deg)`;
  el.style.opacity = '0';
  el.style.pointerEvents = 'none';

  state.revealedPolaroids++;
  if (state.revealedPolaroids >= 3) {
    const btn = document.getElementById('notes-next');
    if (btn) {
      btn.style.opacity = '1';
      btn.style.pointerEvents = 'auto';
    }
  }
};

window.runAway = (el) => {
  const now = Date.now();
  if (now - state.lastRunAway < 100) return;
  state.lastRunAway = now;

  if (el.style.position !== 'fixed') {
    document.body.appendChild(el);
    el.style.position = 'fixed';
  }

  state.noCount++;

  const paddingX = window.innerWidth * 0.2;
  const paddingY = window.innerHeight * 0.2;
  const x = paddingX + Math.random() * (window.innerWidth - paddingX * 2 - 100);
  const y = paddingY + Math.random() * (window.innerHeight - paddingY * 2 - 50);

  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  el.style.zIndex = '9999';

  const rotation = (Math.random() - 0.5) * 40;
  const scale = Math.max(0.8, 1 - state.noCount * 0.01);
  el.style.transform = `rotate(${rotation}deg) scale(${scale})`;

  if (state.noCount > 5) {
    const msgIndex = Math.min(state.noCount - 6, beggingMessages.length - 1);
    el.innerText = beggingMessages[msgIndex];
  }

  if (state.noCount > 25) {
    el.innerText = "Okay, fine... Yes? ❤️";
    el.style.background = "#ff80ab";
    el.style.color = "white";
    el.onclick = sayYes;
    el.onmouseover = null;
    el.style.left = '50%';
    el.style.top = '70%';
    el.style.transform = 'translate(-50%, -50%) scale(1.3)';
  }
};

window.sayYes = () => {
  const runawayBtn = document.querySelector('.no-btn');
  if (runawayBtn && runawayBtn.parentNode === document.body) {
    runawayBtn.remove();
  }

  createHearts();
  setTimeout(() => {
    nextScene();
  }, 2000);
};

function createHearts() {
  for (let i = 0; i < 150; i++) {
    setTimeout(() => {
      const heart = document.createElement('div');
      heart.className = 'heart';
      heart.innerHTML = ['❤️', '💖', '💝', '💕', '🌸'][Math.floor(Math.random() * 5)];
      heart.style.left = Math.random() * 100 + 'vw';
      heart.style.fontSize = (Math.random() * 1.5 + 1) + 'rem';
      heart.style.animationDuration = (Math.random() * 2 + 2) + 's';
      document.body.appendChild(heart);
      setTimeout(() => heart.remove(), 4000);
    }, i * 50);
  }
}

function createPetals() {
  setInterval(() => {
    if (state.currentScene === 3) return; // Hide during starry night for focus
    const petal = document.createElement('div');
    petal.className = 'petal';
    petal.innerHTML = ['🌸', '💖', '❤️', '💕', '💝', '✨'][Math.floor(Math.random() * 6)];
    petal.style.left = Math.random() * 100 + 'vw';
    petal.style.fontSize = (Math.random() * 1 + 0.5) + 'rem';
    petal.style.animationDuration = (Math.random() * 5 + 5) + 's';
    petal.style.opacity = Math.random() * 0.7 + 0.3;
    document.body.appendChild(petal);
    setTimeout(() => petal.remove(), 10000);
  }, 250);
}

// Interactivity: Cursor, Parallax, and Love Trail
function initInteractivity() {
  const cursor = document.createElement('div');
  cursor.className = 'cursor-heart';
  document.body.appendChild(cursor);

  const trailWords = ["Forever", "Always", "Mine", "Yours", "Everything", "Love", "Dream", "❤️", "💖", "✨"];
  let lastWordTime = 0;

  const handleUpdate = (x, y) => {
    state.mouse.x = x;
    state.mouse.y = y;

    if (cursor) {
      cursor.style.left = x + 'px';
      cursor.style.top = y + 'px';
    }

    const now = Date.now();
    if (now - lastWordTime > 150) {
      const word = document.createElement('div');
      word.className = 'trail-word';
      word.innerText = trailWords[Math.floor(Math.random() * trailWords.length)];
      word.style.left = x + 'px';
      word.style.top = y + 'px';
      document.body.appendChild(word);
      setTimeout(() => word.remove(), 2000);
      lastWordTime = now;
    }

    const parallaxElems = document.querySelectorAll('.parallax');
    parallaxElems.forEach(el => {
      const depth = el.getAttribute('data-depth') || 0.1;
      const moveX = (window.innerWidth / 2 - x) * depth;
      const moveY = (window.innerHeight / 2 - y) * depth;
      el.style.transform = `translate3d(${moveX}px, ${moveY}px, 0)`;
    });

    if (state.currentScene !== 3) {
      const glowX = (x / window.innerWidth) * 100;
      const glowY = (y / window.innerHeight) * 100;
      const bgStr = backgrounds[state.currentScene].replace('center', `${glowX}% ${glowY}%`);
      bgFront.style.background = bgStr;
    }
  };

  document.addEventListener('mousemove', (e) => handleUpdate(e.clientX, e.clientY));
  document.addEventListener('touchmove', (e) => {
    if (e.touches[0]) handleUpdate(e.touches[0].clientX, e.touches[0].clientY);
  });

  document.addEventListener('click', (e) => {
    spawnSparkles(e.pageX, e.pageY);
  });

  document.addEventListener('touchstart', (e) => {
    if (e.touches[0]) spawnSparkles(e.touches[0].pageX, e.touches[0].pageY);
  });
}

function spawnSparkles(x, y) {
  for (let i = 0; i < 8; i++) {
    const sparkle = document.createElement('div');
    sparkle.className = 'sparkle';
    sparkle.style.left = x + 'px';
    sparkle.style.top = y + 'px';
    const angle = (i / 8) * Math.PI * 2;
    const tx = Math.cos(angle) * 60;
    const ty = Math.sin(angle) * 60;
    sparkle.animate([
      { transform: 'translate(0, 0) scale(1)', opacity: 1 },
      { transform: `translate(${tx}px, ${ty}px) scale(0)`, opacity: 0 }
    ], {
      duration: 600 + Math.random() * 400,
      easing: 'cubic-bezier(0, 0, 0.2, 1)'
    });
    document.body.appendChild(sparkle);
    setTimeout(() => sparkle.remove(), 1000);
  }
}

function initStarryNight() {
  const canvas = document.getElementById('constellation-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const container = document.getElementById('starry-anchor');

  const resize = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };
  window.addEventListener('resize', resize);
  resize();

  container.addEventListener('touchmove', (e) => {
    if (e.touches[0]) {
      state.mouse.x = e.touches[0].clientX;
      state.mouse.y = e.touches[0].clientY;
    }
  }, { passive: true });

  const stars = [];
  const numStars = 100;

  for (let i = 0; i < numStars; i++) {
    stars.push({
      px: Math.random(), // Percentage width
      py: Math.random(), // Percentage height
      size: Math.random() * 2 + 1
    });
  }

  function draw() {
    if (state.currentScene !== 3) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = 'rgba(255, 215, 0, 0.3)'; /* Gold glow */
    ctx.lineWidth = 1.5;

    stars.forEach(star => {
      const sx = star.px * canvas.width;
      const sy = star.py * canvas.height;
      const dx = sx - state.mouse.x;
      const dy = sy - state.mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      // Draw star
      ctx.fillStyle = 'white';
      ctx.beginPath();
      ctx.arc(sx, sy, star.size / 2, 0, Math.PI * 2);
      ctx.fill();

      if (dist < 150) {
        if (!star.connected) {
          star.connected = true;
          state.starsConnected = (state.starsConnected || 0) + 1;
        }
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(state.mouse.x, state.mouse.y);
        ctx.stroke();
      }
    });

    if (state.starsConnected >= 30) {
      const nextBtn = document.getElementById('starry-next');
      if (nextBtn && nextBtn.style.opacity === '0') {
        nextBtn.style.opacity = '1';
        nextBtn.style.pointerEvents = 'auto';
        nextBtn.classList.add('pulse');
      }
    }
    requestAnimationFrame(draw);
  }
  draw();
}

function startPoetry() {
  const poetryText = [
    "In a sky full of stars,",
    "You're the one that shines the brightest.",
    "In a world full of noise,",
    "Your laugh is my favorite song.",
    "And in every small moment...",
    "I find my way back to you."
  ];
  const container = document.getElementById('poetry-text');
  if (!container) return;

  let lineIndex = 0;
  let charIndex = 0;

  function type() {
    if (lineIndex < poetryText.length) {
      if (charIndex < poetryText[lineIndex].length) {
        if (charIndex === 0) {
          const line = document.createElement('div');
          line.className = 'poetry-line';
          container.appendChild(line);
        }
        container.lastChild.innerHTML += poetryText[lineIndex].charAt(charIndex);
        charIndex++;
        setTimeout(type, 30); // Faster typing
      } else {
        container.appendChild(document.createElement('br'));
        lineIndex++;
        charIndex = 0;
        setTimeout(type, 800);
      }
    } else {
      const nextBtn = document.getElementById('poetry-next');
      if (nextBtn) {
        nextBtn.style.opacity = '1';
        nextBtn.style.pointerEvents = 'auto';
        nextBtn.classList.add('pulse'); // Make it obvious
      }
    }
  }
  type();
}

window.toggleEnvelope = (el) => {
  el.classList.toggle('open');
};

createPetals();
initInteractivity();
renderScene();
