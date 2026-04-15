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