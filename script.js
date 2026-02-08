// GSAP Animations and Study Logic
document.addEventListener('DOMContentLoaded', () => {

    // --- State Management ---
    const state = {
        totalDays: 0,
        dailyHours: 0,
        subjectCount: 0,
        subjects: [],
        plan: null,
        quotes: [
            { text: "Success is the sum of small efforts, repeated day in and day out.", author: "Robert Collier" },
            { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
            { text: "Don't watch the clock; do what it does. Keep going.", author: "Sam Levenson" },
            { text: "Start where you are. Use what you have. Do what you can.", author: "Arthur Ashe" },
            { text: "Future depends on what you do today.", author: "Mahatma Gandhi" },
            { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" }
        ]
    };

    // --- DOM Elements ---
    const btnStep1 = document.getElementById('btnStep1');
    const btnBack1 = document.getElementById('btnBack1');
    const btnGenerate = document.getElementById('btnGenerate');
    const btnReset = document.getElementById('btnReset');

    const step1 = document.getElementById('step1');
    const step2 = document.getElementById('step2');
    const loadingState = document.getElementById('loadingState');
    const resultsSection = document.getElementById('resultsSection');
    const plannerForm = document.getElementById('plannerForm');

    const steps = document.querySelectorAll('.step');
    const subjectsContainer = document.getElementById('subjectsContainer');

    // --- Initial Animations ---
    gsap.from('.app-card', { duration: 1, y: 50, opacity: 0, ease: 'power3.out' });
    gsap.from('.logo', { duration: 1, x: -20, opacity: 0, delay: 0.3, ease: 'power2.out' });

    // --- Event Listeners ---

    // Step 1: Validate and Next
    btnStep1.addEventListener('click', () => {
        if (validateStep1()) {
            generateSubjectInputs();
            transitionStep(step1, step2, 2);
        }
    });

    // Back to Step 1
    btnBack1.addEventListener('click', () => {
        transitionStep(step2, step1, 1);
    });

    // Generate Plan
    btnGenerate.addEventListener('click', () => {
        if (collectSubjects()) {
            showLoadingAndGenerate();
        }
    });

    // Reset
    btnReset.addEventListener('click', () => {
        // Simple reload for clean state, or we could reset fields manually
        location.reload();
    });

    // --- Validation Logic ---

    function validateStep1() {
        const daysInput = document.getElementById('totalDays');
        const hoursInput = document.getElementById('dailyHours');
        const countInput = document.getElementById('subjectCount');

        let isValid = true;

        if (parseInt(daysInput.value) <= 0 || !daysInput.value) {
            setInputError(daysInput, true);
            isValid = false;
        } else {
            setInputError(daysInput, false);
            state.totalDays = parseInt(daysInput.value);
        }

        if (parseFloat(hoursInput.value) <= 0 || !hoursInput.value) {
            setInputError(hoursInput, true);
            isValid = false;
        } else {
            setInputError(hoursInput, false);
            state.dailyHours = parseFloat(hoursInput.value);
        }

        if (parseInt(countInput.value) <= 0 || !countInput.value) {
            setInputError(countInput, true);
            isValid = false;
        } else {
            setInputError(countInput, false);
            state.subjectCount = parseInt(countInput.value);
        }

        return isValid;
    }

    function setInputError(input, isError) {
        const group = input.parentElement;
        if (isError) {
            group.classList.add('error');
        } else {
            group.classList.remove('error');
        }
    }

    // --- Dynamic Inputs ---

    function generateSubjectInputs() {
        subjectsContainer.innerHTML = '';
        const count = state.subjectCount;

        for (let i = 0; i < count; i++) {
            const div = document.createElement('div');
            div.className = 'subject-item';
            div.innerHTML = `
                <input type="text" placeholder="Subject Name ${i + 1}" class="sub-name" required>
                <select class="sub-diff">
                    <option value="High">High</option>
                    <option value="Medium" selected>Medium</option>
                    <option value="Low">Low</option>
                </select>
            `;
            subjectsContainer.appendChild(div);
        }
    }

    function collectSubjects() {
        const nameInputs = document.querySelectorAll('.sub-name');
        const diffInputs = document.querySelectorAll('.sub-diff');
        const subjects = [];

        let isValid = true;

        nameInputs.forEach((input, index) => {
            const name = input.value.trim();
            if (!name) {
                input.style.borderColor = 'var(--error)';
                isValid = false;
            } else {
                input.style.borderColor = 'var(--glass-border)';
                subjects.push({
                    name: name,
                    difficulty: diffInputs[index].value,
                    weight: getDifficultyWeight(diffInputs[index].value)
                });
            }
        });

        if (isValid) {
            state.subjects = subjects;
        }
        return isValid;
    }

    function getDifficultyWeight(diff) {
        if (diff === 'High') return 3;
        if (diff === 'Medium') return 2;
        if (diff === 'Low') return 1;
        return 2;
    }

    // --- Transitions ---

    function transitionStep(current, next, stepNum) {
        gsap.to(current, {
            opacity: 0,
            x: -20,
            duration: 0.3,
            onComplete: () => {
                current.classList.remove('active');
                next.classList.add('active');
                gsap.fromTo(next, { opacity: 0, x: 20 }, { opacity: 1, x: 0, duration: 0.3 });
                updateStepper(stepNum);

                // Animate lists if entering step 2
                if (stepNum === 2) {
                    gsap.from('.subject-item', { y: 20, opacity: 0, stagger: 0.1, duration: 0.4, delay: 0.1 });
                }
            }
        });
    }

    function updateStepper(num) {
        steps.forEach(s => {
            const sNum = parseInt(s.dataset.step);
            if (sNum <= num) s.classList.add('active');
            else s.classList.remove('active');
        });
    }

    // --- Core Logic & Generation ---

    function showLoadingAndGenerate() {
        // Hide form, show loading
        step2.classList.remove('active');
        loadingState.classList.remove('hidden');
        updateStepper(3);

        // Simulate calculation delay
        setTimeout(() => {
            calculatePlan();

            loadingState.classList.add('hidden');
            resultsSection.classList.remove('hidden');

            // Animate Results
            gsap.from('.stat-card', { scale: 0.8, opacity: 0, stagger: 0.1, duration: 0.5, ease: 'back.out(1.7)' });
            gsap.from('.section-block', { y: 30, opacity: 0, stagger: 0.2, duration: 0.5, delay: 0.3 });

            // Confetti!
            confetti({
                particleCount: 100,
                spread: 70,
                origin: { y: 0.6 }
            });

        }, 1500);
    }

    function calculatePlan() {
        // 1. Revision Logic
        const revisionDays = state.totalDays > 5 ? 2 : 1;
        const studyDays = state.totalDays - revisionDays;

        // 2. Weight Sorting
        state.subjects.sort((a, b) => b.weight - a.weight);

        // 3. Allocating Hours
        const totalStudyHours = studyDays * state.dailyHours;
        const totalWeight = state.subjects.reduce((sum, s) => sum + s.weight, 0);

        let allocatedSum = 0;
        state.subjects.forEach(s => {
            const rawShare = (s.weight / totalWeight) * totalStudyHours;
            // Round to nearest integer for "Approximate" display
            s.hoursAssigned = Math.round(rawShare);
            s.hoursRemaining = s.hoursAssigned;
            allocatedSum += s.hoursAssigned;
        });

        // Fix rounding diff (integer math)
        const diff = Math.round(totalStudyHours - allocatedSum);
        if (diff !== 0) {
            state.subjects[0].hoursAssigned += diff;
            state.subjects[0].hoursRemaining += diff;
        }

        renderOutput(studyDays, revisionDays, totalStudyHours);
    }

    function renderOutput(studyDays, revisionDays, totalStudyHours) {
        // Stats
        document.getElementById('resStudyDays').textContent = studyDays;
        document.getElementById('resTotalHours').textContent = Math.round(totalStudyHours) + 'h';
        document.getElementById('resRevisionDays').textContent = revisionDays;

        // Hours List
        const hoursList = document.getElementById('hoursList');
        hoursList.innerHTML = '';
        state.subjects.forEach(s => {
            const badge = document.createElement('div');
            badge.className = 'hours-badge';
            badge.textContent = `${s.name}: ${s.hoursAssigned}h`;
            hoursList.appendChild(badge);
        });

        // Day Wise Plan Generatlon
        const scheduleList = document.getElementById('scheduleList');
        scheduleList.innerHTML = '';

        let currentSubIdx = 0;

        for (let day = 1; day <= studyDays; day++) {
            const dayCard = document.createElement('div');
            dayCard.className = 'day-card';

            let hoursFilled = 0;
            let dayHtml = `<div class="day-header"><span>Day ${day}</span>`;
            let itemsHtml = `<ul class="schedule-items">`;
            let focusSubject = "";
            let maxHoursInDay = 0;

            while (hoursFilled < state.dailyHours) {
                if (currentSubIdx >= state.subjects.length) {
                    itemsHtml += `<li>Revision / Practice (Syllabus Completed!)</li>`;
                    break;
                }

                const sub = state.subjects[currentSubIdx];
                if (sub.hoursRemaining <= 0.05) {
                    currentSubIdx++;
                    continue; // Check next subject
                }

                const space = state.dailyHours - hoursFilled;
                const slot = Math.min(sub.hoursRemaining, space);

                sub.hoursRemaining -= slot;
                hoursFilled += slot;

                itemsHtml += `<li>Study <strong>${sub.name}</strong> (${slot.toFixed(1)}h)</li>`;

                // Track focus subject (max time spent)
                if (slot > maxHoursInDay) {
                    maxHoursInDay = slot;
                    focusSubject = sub.name;
                }

                if (sub.hoursRemaining <= 0.05) {
                    currentSubIdx++;
                }
            }

            // Free time
            if (state.dailyHours - hoursFilled > 0.1) {
                itemsHtml += `<li>Free Time / Revision (${(state.dailyHours - hoursFilled).toFixed(1)}h)</li>`;
            }

            itemsHtml += `</ul>`;

            // Close header
            if (focusSubject) {
                dayHtml += `<span class="badge-focus">Focus: ${focusSubject}</span>`;
            }
            dayHtml += `</div>` + itemsHtml;

            dayCard.innerHTML = dayHtml;
            scheduleList.appendChild(dayCard);
        }

        // Revision Phase
        const revContainer = document.getElementById('revisionContent');
        revContainer.innerHTML = '';

        const highPriority = state.subjects.filter(s => s.difficulty === 'High').map(s => s.name).join(', ');

        for (let i = 1; i <= revisionDays; i++) {
            const dayCard = document.createElement('div');
            dayCard.className = 'day-card';
            dayCard.innerHTML = `
                <div class="day-header">
                    <span>Revision Day ${i}</span>
                    <span class="badge-focus" style="background:var(--success)">Final Prep</span>
                </div>
                <ul class="schedule-items">
                    <li>Focus on High Priority: <strong>${highPriority || 'All Subjects'}</strong></li>
                    <li>Solve Mock Tests & Previous Year Questions</li>
                </ul>
             `;
            revContainer.appendChild(dayCard);
        }

        // Summary Table
        const tbody = document.getElementById('summaryTableBody');
        tbody.innerHTML = '';
        state.subjects.forEach(s => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${s.name}</td>
                <td>${s.difficulty}</td>
                <td>${s.hoursAssigned}h</td>
            `;
            tbody.appendChild(row);
        });
    }
});

    function showRandomQuote() {
        const randomIndex = Math.floor(Math.random() * state.quotes.length);
        const quote = state.quotes[randomIndex];
        document.getElementById('quoteText').textContent = '"' + quote.text + '"';
        document.getElementById('quoteAuthor').textContent =  '- ' + quote.author;
    }
