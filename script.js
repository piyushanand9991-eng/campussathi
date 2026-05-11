document.addEventListener('DOMContentLoaded', () => {
    // Scroll Reveal Animation
    const revealElements = document.querySelectorAll('.reveal');

    const revealCallback = (entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    };

    const revealOptions = {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    };

    const revealObserver = new IntersectionObserver(revealCallback, revealOptions);

    revealElements.forEach(el => {
        revealObserver.observe(el);
    });

    // Navbar Scroll Effect
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                const headerOffset = 80;
                const elementPosition = targetElement.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
  
                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    // Parallax effect for glowing background elements
    document.addEventListener('mousemove', (e) => {
        const x = e.clientX / window.innerWidth;
        const y = e.clientY / window.innerHeight;
        
        const glow1 = document.querySelector('.glow-1');
        const glow2 = document.querySelector('.glow-2');
        
        if(glow1 && glow2) {
            glow1.style.transform = `translate(${x * 30}px, ${y * 30}px) scale(1)`;
            glow2.style.transform = `translate(-${x * 30}px, -${y * 30}px) scale(1)`;
        }
    });

    // Form Submission Handling
    const form = document.getElementById('enrollment-form');
    const formMessage = document.getElementById('form-message');

    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const formData = {
                name: document.getElementById('name').value,
                city: document.getElementById('city').value,
                college: document.getElementById('college').value,
                course: document.getElementById('course').value,
                percentage: document.getElementById('percentage').value
            };

            const submitBtn = form.querySelector('.form-submit-btn');
            submitBtn.textContent = 'Submitting...';
            submitBtn.disabled = true;

            try {
                const response = await fetch('http://localhost:8080/api/enroll', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(formData)
                });

                const result = await response.json();

                if (response.ok) {
                    formMessage.textContent = 'Application submitted successfully! We will contact you soon.';
                    formMessage.className = 'form-message success';
                    form.reset();
                    // trigger an immediate fetch to show their own enrollment
                    fetchRecentEnrollments();
                } else {
                    formMessage.textContent = result.error || 'An error occurred. Please try again.';
                    formMessage.className = 'form-message error';
                }
            } catch (err) {
                formMessage.textContent = 'Network error. Make sure the server is running.';
                formMessage.className = 'form-message error';
            } finally {
                submitBtn.textContent = 'Submit Application';
                submitBtn.disabled = false;
            }
        });
    }

    // Live Ticker Logic
    const ticker = document.getElementById('live-ticker');
    const tickerText = document.getElementById('ticker-text');
    let recentEnrollments = [];
    let currentTickerIndex = 0;

    async function fetchRecentEnrollments() {
        try {
            const res = await fetch('http://localhost:8080/api/recent-enrollments');
            if (res.ok) {
                const data = await res.json();
                recentEnrollments = data.data || [];
            }
        } catch (e) {
            console.error('Error fetching enrollments:', e);
        }
    }

    function showNextTicker() {
        if (recentEnrollments.length === 0) return;

        const enrollment = recentEnrollments[currentTickerIndex];
        tickerText.textContent = `${enrollment.name} from ${enrollment.city} just joined ${enrollment.college} for ${enrollment.course}!`;
        
        // Show ticker
        ticker.classList.remove('hidden');

        // Hide ticker after 5 seconds
        setTimeout(() => {
            ticker.classList.add('hidden');
        }, 5000);

        currentTickerIndex = (currentTickerIndex + 1) % recentEnrollments.length;
    }

    // Initialize Ticker
    fetchRecentEnrollments().then(() => {
        if(recentEnrollments.length > 0) {
            // Wait 3 seconds before showing the first one
            setTimeout(() => {
                showNextTicker();
                // Then show a new one every 12 seconds
                setInterval(() => {
                    fetchRecentEnrollments(); // keep data fresh
                    showNextTicker();
                }, 12000);
            }, 3000);
        }
    });
    // Stream Tabs Logic
    const tabBtns = document.querySelectorAll('.tab-btn');
    const streamPanes = document.querySelectorAll('.stream-pane');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from all
            tabBtns.forEach(b => b.classList.remove('active'));
            streamPanes.forEach(p => p.classList.remove('active'));

            // Add active class to clicked
            btn.classList.add('active');
            const stream = btn.getAttribute('data-stream');
            document.getElementById(`pane-${stream}`).classList.add('active');
        });
    });

    // Location Search Logic
    const locationData = {
        indore: {
            colleges: [
                { name: "Indore Institute of Tech", desc: "Top engineering college with excellent placement records.", tags: ["B.Tech", "MBA"] },
                { name: "Prestige College", desc: "Renowned for management and commerce studies.", tags: ["BBA", "B.Com"] },
                { name: "SGSITS", desc: "Premier autonomous institute in MP.", tags: ["B.Tech", "M.Tech"] }
            ],
            hostels: [
                { name: "Student Square Hostel", price: "₹6,000/mo", desc: "Premium boys hostel near AB Road.", amenities: ["WiFi", "AC", "Meals"] },
                { name: "Saraswati Girls PG", price: "₹5,500/mo", desc: "Safe and secure PG with strict security.", amenities: ["WiFi", "Laundry", "Meals"] }
            ]
        },
        bhopal: {
            colleges: [
                { name: "Bhopal Excellence College", desc: "Leading college for business and IT.", tags: ["BBA", "BCA"] },
                { name: "LNCT", desc: "Top ranked private engineering college in central India.", tags: ["B.Tech", "MCA"] }
            ],
            hostels: [
                { name: "Campus View PG", price: "₹5,000/mo", desc: "Affordable stay with walking distance to campus.", amenities: ["WiFi", "Meals"] },
                { name: "Elite Boys Hostel", price: "₹6,500/mo", desc: "Luxury hostel with gym and library.", amenities: ["AC", "Gym", "Meals"] }
            ]
        },
        gwalior: {
            colleges: [
                { name: "Gwalior Global University", desc: "Comprehensive university with diverse courses.", tags: ["B.Com", "B.Sc"] },
                { name: "ITM Gwalior", desc: "Excellent infrastructure and industry tie-ups.", tags: ["B.Tech", "MBA"] }
            ],
            hostels: [
                { name: "Gwalior Stayz", price: "₹4,500/mo", desc: "Comfortable and budget-friendly PG.", amenities: ["WiFi", "Water Cooler"] }
            ]
        },
        jabalpur: {
            colleges: [
                { name: "Jabalpur Engineering College", desc: "Historic and prestigious institution.", tags: ["B.E.", "M.E."] },
                { name: "Global Nature Care Group", desc: "Known for pharmacy and management.", tags: ["B.Pharm", "MBA"] }
            ],
            hostels: [
                { name: "Narmada Hostel", price: "₹4,000/mo", desc: "Peaceful environment for studies.", amenities: ["Meals", "Library"] }
            ]
        },
        satna: {
            colleges: [
                { name: "Vindhya Institute of Technology", desc: "Prominent technical institute in the Vindhya region.", tags: ["B.Tech", "Diploma"] },
                { name: "Rajiv Gandhi College", desc: "Arts and commerce college.", tags: ["B.A.", "B.Com"] }
            ],
            hostels: [
                { name: "Satna Student Home", price: "₹3,500/mo", desc: "Basic and affordable accommodation.", amenities: ["Meals"] }
            ]
        }
    };

    const locBtns = document.querySelectorAll('.loc-btn');
    const dynamicColleges = document.getElementById('dynamic-colleges');
    const dynamicHostels = document.getElementById('dynamic-hostels');
    const selectedCityText = document.getElementById('selected-city-text');
    const selectedCityHostelText = document.getElementById('selected-city-hostel-text');

    function renderLocationData(city) {
        const data = locationData[city.toLowerCase()];
        if (!data || !dynamicColleges) return;

        // Update headers
        selectedCityText.textContent = city;
        selectedCityHostelText.textContent = city;

        // Render Colleges
        dynamicColleges.innerHTML = data.colleges.map((c, i) => `
            <div class="glass-card college-card" style="animation: fadeIn 0.5s ease ${i * 0.1}s both;">
                <div class="college-image placeholder-img-1" style="background: linear-gradient(45deg, var(--bg-dark), var(--primary));"></div>
                <div class="college-info">
                    <h3>${c.name}</h3>
                    <p>${c.desc}</p>
                    <div class="tags">
                        ${c.tags.map(t => `<span class="tag">${t}</span>`).join('')}
                    </div>
                </div>
            </div>
        `).join('');

        // Render Hostels
        dynamicHostels.innerHTML = data.hostels.map((h, i) => `
            <div class="glass-card hostel-card" style="animation: fadeIn 0.5s ease ${i * 0.1}s both;">
                <div class="price-tag">${h.price}</div>
                <h3>${h.name}</h3>
                <p>${h.desc}</p>
                <div class="hostel-amenities">
                    ${h.amenities.map(a => `<span class="amenity-tag">${a}</span>`).join('')}
                </div>
            </div>
        `).join('');
    }

    if (locBtns.length > 0) {
        // Initial render
        renderLocationData('Indore');

        locBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                locBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                renderLocationData(btn.getAttribute('data-city'));
            });
        });
    }

    // AI Chat Widget Logic
    const chatToggle = document.getElementById('chat-toggle');
    const chatClose = document.getElementById('chat-close');
    const chatWindow = document.getElementById('chat-window');
    const chatInput = document.getElementById('chat-input');
    const chatSend = document.getElementById('chat-send');
    const chatBody = document.getElementById('chat-body');

    if (chatToggle && chatWindow) {
        chatToggle.addEventListener('click', () => {
            chatWindow.classList.remove('hidden');
        });

        chatClose.addEventListener('click', () => {
            chatWindow.classList.add('hidden');
        });

        const appendMessage = (text, type) => {
            const msgDiv = document.createElement('div');
            msgDiv.className = `message ${type}`;
            msgDiv.innerHTML = `<p>${text}</p>`;
            chatBody.appendChild(msgDiv);
            chatBody.scrollTop = chatBody.scrollHeight;
        };

        const handleChatSend = async () => {
            const text = chatInput.value.trim();
            if (!text) return;

            // Append user message
            appendMessage(text, 'user-message');
            chatInput.value = '';

            // Simulate typing indicator
            const typingMsg = document.createElement('div');
            typingMsg.className = 'message ai-message typing';
            typingMsg.innerHTML = '<p>...</p>';
            chatBody.appendChild(typingMsg);
            chatBody.scrollTop = chatBody.scrollHeight;

            try {
                const response = await fetch('http://localhost:8080/api/chat', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ message: text })
                });

                chatBody.removeChild(typingMsg);

                if (response.ok) {
                    const data = await response.json();
                    appendMessage(data.reply, 'ai-message');
                } else {
                    appendMessage("Sorry, I'm having trouble connecting right now.", 'ai-message');
                }
            } catch (e) {
                chatBody.removeChild(typingMsg);
                appendMessage("Network error. Please try again later.", 'ai-message');
            }
        };

        chatSend.addEventListener('click', handleChatSend);
        chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                handleChatSend();
            }
        });
    }
});
