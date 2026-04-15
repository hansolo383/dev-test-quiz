/**
 * Глобальный объект состояния (Single Source of Truth)
 * Обеспечивает предсказуемое поведение интерфейса.
 */
let state = {
    allData: {},        // Все тесты из API
    currentQuiz: [],    // Активный набор вопросов
    currentCat: "",     // Выбранная категория
    currentIdx: 0,      // Индекс текущего вопроса
    answers: [],        // Ответы пользователя
    userName: "",       // Имя из формы авторизации
    // Загрузка истории из памяти браузера или пустой массив
    history: JSON.parse(localStorage.getItem('dev_test_history')) || []
};

/**
 * Переключатель экранов
 * Сложность: O(S), где S — количество секций.
 */
function showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
    const target = document.getElementById(id);
    if (target) target.classList.remove('hidden');
}

// --- ИНИЦИАЛИЗАЦИЯ И АВТОРИЗАЦИЯ ---

document.getElementById('auth-form').onsubmit = async (e) => {
    e.preventDefault();
    state.userName = document.getElementById('user-name').value;

    try {
        // Запрос данных с FastAPI бэкенда
        const res = await fetch('/api/questions');
        state.allData = await res.json();
        goToSelection();
    } catch (err) {
        console.error("Критическая ошибка API:", err);
        alert("Не удалось загрузить тесты. Проверьте соединение с сервером.");
    }
};

/**
 * Переход в меню выбора (SPA-подход без перезагрузки)
 */
function goToSelection() {
    showScreen('screen-selection');
    renderCategories();
    renderHistory();
}

// --- РЕНДЕРИНГ ИНТЕРФЕЙСА ---

/**
 * Отрисовка карточек тестов
 * Сложность: O(K), где K — количество категорий.
 */
function renderCategories() {
    const list = document.getElementById('categories-list');
    list.innerHTML = '';

    Object.keys(state.allData).forEach(cat => {
        const div = document.createElement('div');
        div.className = 'cat-card';
        div.innerHTML = `
            <strong>${cat}</strong><br>
            <small>${state.allData[cat].length} вопросов</small>
        `;
        div.onclick = () => startTest(cat);
        list.appendChild(div);
    });
}

/**
 * Отрисовка истории прохождений
 */
function renderHistory() {
    const section = document.getElementById('history-section');
    const list = document.getElementById('history-list');

    if (state.history.length === 0) {
        section.classList.add('hidden');
        return;
    }

    section.classList.remove('hidden');
    // Показываем последние 5 результатов (LIFO)
    const recentHistory = state.history.slice(-5).reverse();

    list.innerHTML = recentHistory.map(item => `
        <div class="history-item">
            <span>${item.category}</span>
            <span class="history-tag ${item.percent >= 70 ? 'tag-success' : 'tag-neutral'}">
                ${item.score}/${item.total} (${item.percent}%)
            </span>
        </div>
    `).join('');
}

// --- ЛОГИКА ТЕСТИРОВАНИЯ ---

function startTest(cat) {
    state.currentCat = cat;
    state.currentQuiz = state.allData[cat];
    state.currentIdx = 0;
    state.answers = [];

    document.getElementById('total-q-num').innerText = state.currentQuiz.length;
    showScreen('screen-quiz');
    renderQuestion();
}

function renderQuestion() {
    const q = state.currentQuiz[state.currentIdx];

    document.getElementById('current-q-num').innerText = state.currentIdx + 1;
    document.getElementById('question-text').innerText = q.q;

    // Анимация прогресс-бара
    const progress = (state.currentIdx / state.currentQuiz.length) * 100;
    document.getElementById('progress-bar-fill').style.width = `${progress}%`;

    const container = document.getElementById('options-container');
    container.innerHTML = '';

    q.a.forEach((opt, i) => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.innerText = opt;
        btn.onclick = () => handleAnswer(i);
        container.appendChild(btn);
    });
}

function handleAnswer(idx) {
    state.answers.push(idx);
    if (state.currentIdx < state.currentQuiz.length - 1) {
        state.currentIdx++;
        renderQuestion();
    } else {
        // Визуальное завершение прогресса
        document.getElementById('progress-bar-fill').style.width = `100%`;
        setTimeout(finish, 300);
    }
}

// --- АНАЛИЗ И СОХРАНЕНИЕ ---

/**
 * Финализация теста и расчет результатов
 * Сложность: O(N), где N — количество вопросов в тесте.
 */
function finish() {
    showScreen('screen-result');
    const correct = state.answers.filter((a, i) => a === state.currentQuiz[i].correct).length;
    const total = state.currentQuiz.length;
    const percent = Math.round((correct / total) * 100);

    // Персистентное сохранение (Persistence)
    const resultEntry = {
        category: state.currentCat,
        score: correct,
        total: total,
        percent: percent,
        date: new Date().toLocaleDateString()
    };

    state.history.push(resultEntry);
    localStorage.setItem('dev_test_history', JSON.stringify(state.history));

    document.getElementById('result-score').innerText = `${correct} / ${total}`;

    // Детальный ревью-анализ для пользователя
    const report = state.currentQuiz.map((q, i) => {
        const isCorrect = state.answers[i] === q.correct;
        return `
            <div class="res-item ${isCorrect ? 'res-ok' : 'res-err'}">
                <strong>${q.q}</strong><br>
                <small>Ваш ответ: ${q.a[state.answers[i]]} ${isCorrect ? '✅' : '❌'}</small>
                ${!isCorrect ? `<br><small style="color: #4ade80">Правильный: ${q.a[q.correct]}</small>` : ''}
            </div>
        `;
    }).join('');

    document.getElementById('result-analysis').innerHTML = report;
}