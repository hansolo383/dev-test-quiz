let questions = {}; // Изначально пусто

async function loadQuestions() {
    try {
        const response = await fetch('/api/questions');
        questions = await response.json();
    } catch (err) {
        console.error("Ошибка загрузки вопросов:", err);
    }
}

async function startQuiz(type) {
    await loadQuestions(); // Ждем загрузки перед стартом
    currentQuiz = questions[type];
    document.getElementById('screen-start').classList.add('hidden');
    document.getElementById('screen-quiz').classList.remove('hidden');
    renderQuestion();
}



let currentQuiz = [];
let currentIdx = 0;
let userAnswers = [];

function startQuiz(type) {
    currentQuiz = questions[type];
    document.getElementById('screen-start').classList.add('hidden');
    document.getElementById('screen-quiz').classList.remove('hidden');
    renderQuestion();
}

function renderQuestion() {
    const q = currentQuiz[currentIdx];
    document.getElementById('question-text').innerText = q.q;
    const container = document.getElementById('options-container');
    container.innerHTML = '';

    q.a.forEach((opt, i) => {
        const btn = document.createElement('button');
        btn.innerText = opt;
        btn.onclick = () => nextQuestion(i);
        container.appendChild(btn);
    });
}

function nextQuestion(answerIdx) {
    userAnswers.push(answerIdx);
    if (currentIdx < currentQuiz.length - 1) {
        currentIdx++;
        renderQuestion();
    } else {
        showResults();
    }
}

function showResults() {
    document.getElementById('screen-quiz').classList.add('hidden');
    const resultScreen = document.getElementById('screen-result');
    resultScreen.classList.remove('hidden');

    const score = userAnswers.filter((a, i) => a === currentQuiz[i].correct).length;
    document.getElementById('result-score').innerText = `${score} из ${currentQuiz.length}`;
}
function showResults() {
    document.getElementById('screen-quiz').classList.add('hidden');
    const resultScreen = document.getElementById('screen-result');
    resultScreen.classList.remove('hidden');

    let correctCount = 0;
    let htmlReport = '<h3>Анализ ответов:</h3>';

    currentQuiz.forEach((q, i) => {
        const isCorrect = userAnswers[i] === q.correct;
        if (isCorrect) correctCount++;

        // Формируем блок анализа для каждого вопроса
        htmlReport += `
            <div class="result-item ${isCorrect ? 'correct' : 'wrong'}">
                <p><strong>Вопрос:</strong> ${q.q}</p>
                <p>Ваш ответ: ${q.a[userAnswers[i]]}</p>
                ${!isCorrect ? `<p style="color: green">Правильный: ${q.a[q.correct]}</p>` : ''}
            </div>
            <hr>`;
    });

    document.getElementById('result-score').innerText = `Результат: ${correctCount} из ${currentQuiz.length}`;
    document.getElementById('result-details').innerHTML = htmlReport;
}
const state = {
    user: null,
    questions: [],
    currentIdx: 0,
    answers: []
};

// Переключатель экранов
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
    document.getElementById(screenId).classList.remove('hidden');
}

// 1. Обработка авторизации
document.getElementById('auth-form').onsubmit = (e) => {
    e.preventDefault();
    state.user = {
        name: document.getElementById('user-name').value,
        email: document.getElementById('user-email').value
    };
    loadCategories();
};

// 2. Загрузка категорий из API (из main.py)
async function loadCategories() {
    const res = await fetch('/api/questions');
    const data = await res.json();
    const container = document.getElementById('categories-list');

    Object.keys(data).forEach(key => {
        const btn = document.createElement('button');
        btn.innerText = key.toUpperCase();
        btn.onclick = () => startQuiz(data[key]);
        container.appendChild(btn);
    });
    showScreen('screen-selection');
}

// 3. Запуск теста
function startQuiz(questions) {
    state.questions = questions;
    state.currentIdx = 0;
    state.answers = [];
    showScreen('screen-quiz');
    renderQuestion();
}

function renderQuestion() {
    const q = state.questions[state.currentIdx];
    document.getElementById('current-q-num').innerText = state.currentIdx + 1;
    document.getElementById('question-text').innerText = q.q;

    const container = document.getElementById('options-container');
    container.innerHTML = '';
    q.a.forEach((opt, i) => {
        const btn = document.createElement('button');
        btn.innerText = opt;
        btn.onclick = () => handleAnswer(i);
        container.appendChild(btn);
    });
}

function handleAnswer(idx) {
    state.answers.push(idx);
    if (state.currentIdx < state.questions.length - 1) {
        state.currentIdx++;
        renderQuestion();
    } else {
        showResults();
    }
}

// 4. Результаты с анализом
function showResults() {
    showScreen('screen-result');
    const score = state.answers.filter((a, i) => a === state.questions[i].correct).length;
    document.getElementById('result-score').innerText = `Счет: ${score} / ${state.questions.length}`;

    const analysis = state.questions.map((q, i) => `
        <div class="${state.answers[i] === q.correct ? 'res-ok' : 'res-err'}">
            <p>Q: ${q.q}<br>
            A: ${q.a[state.answers[i]]} ${state.answers[i] === q.correct ? '✅' : '❌'}</p>
        </div>
    `).join('');
    document.getElementById('result-analysis').innerHTML = analysis;
}