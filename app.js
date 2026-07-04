document.addEventListener("DOMContentLoaded", () => {
    initCanvas();
    initTyping();
    initAgent();
    initFilters();
    initScroll();
});

// --- Neural Network Canvas Background ---
function initCanvas() {
    const canvas = document.getElementById('neural-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    let width, height;
    let particles = [];
    
    const mouse = { x: null, y: null, radius: 150 };

    window.addEventListener('mousemove', (e) => {
        mouse.x = e.x;
        mouse.y = e.y;
    });

    function resize() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    }
    
    window.addEventListener('resize', resize);
    resize();

    class Particle {
        constructor() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            this.size = Math.random() * 2 + 1;
            this.baseX = this.x;
            this.baseY = this.y;
            this.density = (Math.random() * 20) + 1;
            this.vx = (Math.random() - 0.5) * 0.5;
            this.vy = (Math.random() - 0.5) * 0.5;
        }

        draw() {
            ctx.fillStyle = 'rgba(0, 240, 255, 0.8)';
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.closePath();
            ctx.fill();
        }

        update() {
            // Movement
            this.x += this.vx;
            this.y += this.vy;

            // Bounce off edges
            if (this.x < 0 || this.x > width) this.vx = -this.vx;
            if (this.y < 0 || this.y > height) this.vy = -this.vy;

            // Mouse interaction
            let dx = mouse.x - this.x;
            let dy = mouse.y - this.y;
            let distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < mouse.radius) {
                const forceDirectionX = dx / distance;
                const forceDirectionY = dy / distance;
                const force = (mouse.radius - distance) / mouse.radius;
                const directionX = forceDirectionX * force * this.density;
                const directionY = forceDirectionY * force * this.density;
                this.x -= directionX;
                this.y -= directionY;
            } else {
                if (this.x !== this.baseX) {
                    let dx = this.x - this.baseX;
                    this.x -= dx / 50;
                }
                if (this.y !== this.baseY) {
                    let dy = this.y - this.baseY;
                    this.y -= dy / 50;
                }
            }
        }
    }

    function initParticles() {
        particles = [];
        const numParticles = (width * height) / 15000; // Adjust density based on screen size
        for (let i = 0; i < numParticles; i++) {
            particles.push(new Particle());
        }
    }

    function connect() {
        let opacityValue = 1;
        for (let a = 0; a < particles.length; a++) {
            for (let b = a; b < particles.length; b++) {
                let dx = particles[a].x - particles[b].x;
                let dy = particles[a].y - particles[b].y;
                let distance = dx * dx + dy * dy;
                
                if (distance < (canvas.width / 10) * (canvas.height / 10)) {
                    opacityValue = 1 - (distance / 20000);
                    ctx.strokeStyle = `rgba(0, 123, 255, ${opacityValue})`;
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(particles[a].x, particles[a].y);
                    ctx.lineTo(particles[b].x, particles[b].y);
                    ctx.stroke();
                }
            }
        }
    }

    function animate() {
        ctx.clearRect(0, 0, width, height);
        for (let i = 0; i < particles.length; i++) {
            particles[i].update();
            particles[i].draw();
        }
        connect();
        requestAnimationFrame(animate);
    }

    initParticles();
    animate();
}

// --- Dynamic Role Typing ---
function initTyping() {
    const textElement = document.querySelector('.typing-text');
    if (!textElement) return;

    const phrases = ["Agentic Systems", "LLMs & RAG", "Backend Development", "MLOps"];
    let phraseIndex = 0;
    let letterIndex = 0;
    let isDeleting = false;

    function type() {
        const currentPhrase = phrases[phraseIndex];
        
        if (isDeleting) {
            textElement.textContent = currentPhrase.substring(0, letterIndex - 1);
            letterIndex--;
        } else {
            textElement.textContent = currentPhrase.substring(0, letterIndex + 1);
            letterIndex++;
        }

        let typingSpeed = isDeleting ? 50 : 100;

        if (!isDeleting && letterIndex === currentPhrase.length) {
            typingSpeed = 2000; // Pause at the end
            isDeleting = true;
        } else if (isDeleting && letterIndex === 0) {
            isDeleting = false;
            phraseIndex = (phraseIndex + 1) % phrases.length;
            typingSpeed = 500; // Pause before starting next word
        }

        setTimeout(type, typingSpeed);
    }

    setTimeout(type, 1000);
}

// --- Interactive AI Chat Agent ---
const agentResponses = {
    "experience": "Wassim is an AI Engineer at BVIRAL (US) where he built an LLM-powered licensing chatbot and a contract risk analysis agent. Previously, he engineered a RAG-powered video research agent for INSTACODIN, and a customer support chatbot for Kachabiti.",
    "projects": "Key projects include: \n1. Contract Risk Analysis Agent (LangChain, OpenAI)\n2. Video Research Agent (FastAPI, Qdrant, RAG)\n3. Customer Support AI Agent (Cohere, LangSmith). You can check the Projects section below for architecture details.",
    "skills": "Wassim's core skills are in AI/GenAI (LLMs, RAG, Agentic AI, NLP) using frameworks like LangChain and LangGraph. He also has strong Backend experience with Python, FastAPI, and data stores like Qdrant and PostgreSQL.",
    "contact": "You can reach Wassim at Kraiemwassim1@gmail.com or call +216 54 989 097. His LinkedIn is linked in the contact section below.",
    "default": "I'm not exactly sure how to answer that. Try asking about Wassim's 'experience', 'projects', 'skills', or 'contact'."
};

function initAgent() {
    const chatInput = document.getElementById('chat-input');
    const sendBtn = document.getElementById('send-btn');

    if (!chatInput || !sendBtn) return;

    sendBtn.addEventListener('click', handleChatSubmit);
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleChatSubmit();
    });
}

window.sendSuggestion = function(text) {
    const chatInput = document.getElementById('chat-input');
    chatInput.value = text;
    handleChatSubmit();
}

function handleChatSubmit() {
    const chatInput = document.getElementById('chat-input');
    const chatWindow = document.getElementById('chat-window');
    const query = chatInput.value.trim();

    if (!query) return;

    // Add user message
    const userMsg = document.createElement('div');
    userMsg.className = 'message user';
    userMsg.innerHTML = `<p>${query}</p>`;
    chatWindow.appendChild(userMsg);
    
    chatInput.value = '';
    chatWindow.scrollTop = chatWindow.scrollHeight;

    // Determine response
    const qLower = query.toLowerCase();
    let responseText = agentResponses["default"];
    
    if (qLower.includes('experience') || qLower.includes('work') || qLower.includes('job')) {
        responseText = agentResponses["experience"];
    } else if (qLower.includes('project')) {
        responseText = agentResponses["projects"];
    } else if (qLower.includes('skill') || qLower.includes('tech') || qLower.includes('stack')) {
        responseText = agentResponses["skills"];
    } else if (qLower.includes('contact') || qLower.includes('email') || qLower.includes('reach')) {
        responseText = agentResponses["contact"];
    }

    // Simulate typing
    setTimeout(() => {
        const sysMsg = document.createElement('div');
        sysMsg.className = 'message system';
        sysMsg.innerHTML = `<i class="ph ph-robot"></i><p></p>`;
        chatWindow.appendChild(sysMsg);
        
        let p = sysMsg.querySelector('p');
        let i = 0;
        
        function typeResponse() {
            if (i < responseText.length) {
                p.innerHTML += responseText.charAt(i);
                i++;
                chatWindow.scrollTop = chatWindow.scrollHeight;
                setTimeout(typeResponse, 20); // typing speed
            }
        }
        typeResponse();
    }, 500);
}

// --- Project Filtering ---
function initFilters() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from all
            filterBtns.forEach(b => b.classList.remove('active'));
            // Add active to clicked
            btn.classList.add('active');
            
            const filterValue = btn.getAttribute('data-filter');
            
            projectCards.forEach(card => {
                if (filterValue === 'all' || card.getAttribute('data-category').includes(filterValue)) {
                    card.style.display = 'flex';
                    setTimeout(() => card.style.opacity = '1', 50);
                } else {
                    card.style.opacity = '0';
                    setTimeout(() => card.style.display = 'none', 300);
                }
            });
        });
    });
}

// --- Scroll & Navbar ---
function initScroll() {
    const navbar = document.getElementById('navbar');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
}

// --- Copy Utility ---
window.copyToClipboard = function(text) {
    navigator.clipboard.writeText(text).then(() => {
        const toast = document.getElementById('toast');
        toast.classList.add('show');
        setTimeout(() => {
            toast.classList.remove('show');
        } , 3000);
    });
}
