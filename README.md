# 🎰 Колесо Фортуны — Telegram Mini App

Интерактивное приложение "Колесо Фортуны" для Telegram с возможностью выигрыша Stars и других призов.

## ✨ Функции

- 🎰 **Анимированное колесо** с 8 призами
- ⭐ **Выигрыш Stars** (10, 25, 50, 100, 500, 1000)
- 🎁 **Бонусные спины** и очки
- 📊 **Топ игроков** (лидерборд)
- 💾 **Сохранение прогресса** в localStorage
- 📱 **Адаптивный дизайн** для мобильных
- 🔥 **Telegram Web App API** интеграция

## 🚀 Быстрый старт

### 1. Загрузка на хостинг

```bash
# Загрузите файлы на любой статический хостинг:
# - GitHub Pages
# - Vercel
# - Netlify
# - Firebase Hosting
# - Любой другой с HTTPS
```

### 2. Создание бота

1. Напишите [@BotFather](https://t.me/BotFather)
2. Создайте нового бота: `/newbot`
3. Получите токен
4. Настройте Mini App:
   ```
   /mybots → Выберите бота → Bot Settings → Menu Button → Configure menu button
   ```
5. Укажите URL вашего Mini App

### 3. Тестирование

Откройте бота в Telegram и нажмите кнопку меню для запуска Mini App.

## 🎨 Кастомизация

### Изменение призов

Отредактируйте массив `prizes` в `js/app.js`:

```javascript
const prizes = [
    { id: 1, name: '10 Stars', icon: '⭐', color: '#6c5ce7', probability: 25, value: 10 },
    { id: 2, name: '25 Stars', icon: '⭐', color: '#a29bfe', probability: 20, value: 25 },
    // ...добавьте свои призы
];
```

### Изменение цен

В `js/app.js` найдите:
- `buySpins()` — цена покупки спина
- `gameState.points` — начальные очки
- `gameState.spinsLeft` — начальные вращения

## 💰 Монетизация

### Telegram Stars
Подключите официальные платежи через Telegram API:

```javascript
tg.openInvoice({
    url: 'https://your-payment-url',
    callback: (status) => {
        if (status === 'paid') {
            // Начислить спины/призы
        }
    }
});
```

### Реклама
Интегрируйте рекламные сети или нативную рекламу.

## 📁 Структура

```
telegram-wheel/
├── index.html          # Главная страница
├── css/
│   └── style.css       # Стили
├── js/
│   └── app.js          # Логика приложения
└── README.md           # Этот файл
```

## 🔧 Технологии

- HTML5 Canvas — анимация колеса
- CSS3 — стилизация, анимации
- Vanilla JavaScript — логика
- Telegram Web App API — интеграция

## 📄 Лицензия

MIT License — свободное использование.

---

Создано с ❤️ для Telegram Mini Apps
