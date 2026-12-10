# Словник полів моделі елемента каталогу SmartSpace

Предметна область: **варіант 9 — гаджети та техніка**.  
Усі поля об’єктів у модулі `js/data.js` узгоджені з атрибутами `name` HTML-форм (`admin.html`, `admin-edit.html`, `index.html`).

## Основні поля моделі

| Поле (`name`) | Призначення | Тип даних | Елемент керування / джерело | Обмеження та примітки |
| :--- | :--- | :--- | :--- | :--- |
| `id` | Ідентифікатор товару | `string` | `<input type="hidden">` / URL `?id=` | Унікальний рядок (`"1"`–`"12"`) |
| `title` | Назва пристрою | `string` | `<input type="text">` | `required`, `minlength="3"`, `maxlength="100"`; використовується в пошуку та сортуванні (`Intl.Collator`) |
| `model` | Код моделі (артикул) | `string` | `<input type="text">` | `required`, `pattern="[A-Z]{2,3}-[A-Z0-9]{3,6}"` |
| `brand` *(нове в ЛР №8)* | Торгова марка (виробник) | `string` | Характеристики на `details.html` | Наприклад: `"Apple"`, `"Poco"`, `"Garmin"`, `"PocketBook"` |
| `category` | Категорія пристрою | `string` | `<select>` / `<input type="radio">` | `smartphone`, `laptop`, `audio`, `watch`, `tablet`, `ereader`, `camera` *(порожня категорія в ЛР №9)* |
| `price` | Базова ціна, ₴ | `number` | `<input type="number">` | `required`, `min="1"`, `max="500000"`, `step="0.01"`; використовується в сортуванні та статистиці |
| `releaseDate` | Дата випуску | `string` (ISO) | `<input type="date">` | Формат `РРРР-ММ-ДД` (`2020-01-01` – `2027-12-31`); використовується в сортуванні (від нових до старих) |
| `image` | Шлях до малого зображення (400w) | `string` (у формі — `File`) | `<input type="file">` | Відносний шлях у `images/` (`*_small.jpg`) |
| `imageLarge` *(нове в ЛР №8)* | Шлях до великого зображення (800w) | `string` | Атрибут `srcset` / `<picture>` | Відносний шлях у `images/` (`*_large.jpg`) |
| `imageAlt` *(нове в ЛР №8)* | Альтернативний текст зображення | `string` | Атрибут `alt` тегу `<img>` | Описує зміст зображення, не дублює механічно назву |
| `specs` | Ключові характеристики | `string` | `<input type="text">` | `required`, `minlength="10"`, `maxlength="250"`; використовується в текстовому пошуку |
| `description` | Опис пристрою | `string` | `<textarea>` | `required`, `minlength="15"`, `maxlength="500"` |
| `inStock` | Наявність на складі | `boolean` | `<input type="checkbox">` | `true` — «В наявності», `false` — «Очікується»; підраховується в статистиці |
| `variants` *(нове в ЛР №8)* | Модифікації пристрою (варіант 9) | `Array<Variant>` | Таблиця порівняння на `details.html` | Вкладений масив доступних конфігурацій або кольорів |

## Структура елемента вкладеного масиву `variants`

| Поле | Призначення | Тип даних | Приклад |
| :--- | :--- | :--- | :--- |
| `name` | Назва модифікації | `string` | `"256 GB"`, `"32 GB Era Color Stormy Sea"` |
| `spec` | Ключова характеристика або призначення | `string` | `"Кольоровий екран E-Ink Kaleido 3, SMARTlight, 32 ГБ, захист IPX8"` |
| `price` | Ціна модифікації, ₴ | `number` | `13199` (форматується через `formatPrice`) |