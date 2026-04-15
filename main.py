from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
import json

app = FastAPI()

# 1. Эндпоинт для получения вопросов (O(1) - просто чтение файла/памяти)
@app.get("/api/questions")
async def get_questions():
    # В идеале читать из questions.json, но для скорости отдаем dict
    return {
        "python": [
            {"q": "Сложность поиска в dict?", "a": ["O(1)", "O(n)", "O(log n)", "O(n^2)"], "correct": 0},
            {"q": "Что такое GIL?", "a": ["Библиотека", "Блокировщик", "Тип данных", "Фреймворк"], "correct": 1}
        ],
        "sql": [
            {"q": "Какой join вернет только совпадения?", "a": ["Left", "Right", "Inner", "Full"], "correct": 2}
        ]
    }

# 2. Подключаем статику (HTML, CSS, JS)
# Важно: это должно быть ПОСЛЕ объявления API роутов
app.mount("/", StaticFiles(directory=".", html=True), name="static")

# Запуск: uvicorn main:app --reload