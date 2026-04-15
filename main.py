from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

app = FastAPI()

# База вопросов в памяти. Сложность доступа по ключу: O(1)
QUESTIONS_DATA = {
    "Python Developer": [
        {"q": "Что делает GIL в CPython?", "a": ["Ускоряет вычисления", "Ограничивает выполнение 1 потока на ядро", "Управляет памятью GPU", "Это библиотека для UI"], "correct": 1},
        {"q": "Сложность вставки в конец list?", "a": ["O(n)", "O(log n)", "O(1) amortized", "O(n^2)"], "correct": 2}
    ],
    "Oracle SQL Expert": [
        {"q": "Для чего нужен ROWNUM?", "a": ["Сортировка", "Ограничение кол-ва строк", "Группировка", "Агрегация"], "correct": 1},
        {"q": "Разница между TRUNCATE и DELETE?", "a": ["Нет разницы", "DELETE нельзя откатить", "TRUNCATE быстрее и сбрасывает счетчики", "TRUNCATE удаляет только индексы"], "correct": 2}
    ],
    "Data Engineer": [
        {"q": "Основное преимущество формата Parquet?", "a": ["Текстовый вид", "Колоночное хранение", "Не поддерживает сжатие", "Только для Oracle"], "correct": 1},
        {"q": "Что такое Idempotency в ETL?", "a": ["Скорость обработки", "Возможность повторного запуска без дублей", "Шифрование данных", "Тип JOIN"], "correct": 1}
    ],
    "General IT / CS": [
        {"q": "Каков протокол передачи данных в Web?", "a": ["FTP", "SMTP", "HTTP", "SSH"], "correct": 2},
        {"q": "Сложность бинарного поиска?", "a": ["O(n)", "O(log n)", "O(1)", "O(n log n)"], "correct": 1}
    ]
}

@app.get("/api/questions")
async def get_questions():
    """Отдает весь JSON с вопросами. Сложность: O(N) при сериализации."""
    return QUESTIONS_DATA

# Статика должна монтироваться ПОСЛЕДНЕЙ, чтобы не перехватывать API-запросы
app.mount("/", StaticFiles(directory=".", html=True), name="static")

# Для запуска используй в терминале: uvicorn main:app --reload