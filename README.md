# Лабораторна робота №10

**Дисципліна:** Клієнтські технології Web-програмування  
**Тема:** Валідація даних користувача засобами JavaScript  
**Предметна область:** Варіант 9 — Гаджети та техніка (каталог SmartSpace)  
**Виконав:** Нестеренко Олександр, група ІН-41/1

## Опис проєкту

У межах лабораторної роботи №10 форми додавання, редагування та відгуку каталогу «SmartSpace» доповнено клієнтською валідацією поверх вбудованих HTML-обмежень за принципом прогресивного покращення (`form.noValidate = true` встановлюється лише зі скрипта). Реалізовано роботу з Constraint Validation API (`validity`, `setCustomValidity()`), чисті правила перевірки з передаванням контексту, доступний показ помилок під полями (`aria-describedby`, `aria-invalid`) і зведення помилок із переведенням фокуса (`tabindex="-1"`), перевірку за принципом «пізно повідомити, швидко зняти», динамічне заповнення форми редагування за параметром `?id=`, перетворення `FormData` в об'єкт моделі та попередній перегляд карткою і в JSON.

## Нові та оновлені файли проєкту

- `docs/model.md` — оновлений словник полів моделі з вбудованими обмеженнями та власними правилами валідації для адмін-форм і форми відгуку;
- `css/main.css` — стилі станів помилок (`aria-invalid="true"`), текстів помилок `.form__error`, зведення `.error-summary`, статусу `.form__status` і блока попереднього перегляду `.preview`;
- `admin.html`, `admin-edit.html`, `details.html` — форми з елементами помилок `.form__error`, зв'язками `aria-describedby`, контейнерами зведення й попереднього перегляду (без атрибута `novalidate` у розмітці та без статичних `value` у формі редагування);
- `js/messages.js` — формування українських повідомлень для властивостей `ValidityState` на основі атрибутів поля (`min`, `max`, `minLength`, `maxLength`, `step`, `data-pattern-message`, `data-required-message`);
- `js/validators.js` — чисті функції валідації (`normalizeText`, `createTrimmedLengthRule`, `validateTitleUnique`, `validateNotInFuture`, `validateDiscountPrice`, `validatePhoneOptional`, `validateCallTime`) та словники правил і залежностей;
- `js/form-validation.js` — перевірка полів і груп (`validateField`, `validateForm`), керування `setCustomValidity()`, доступний показ/зняття помилок (`showFieldError`, `clearFieldError`) та зведення (`renderErrorSummary`);
- `js/form-data.js` — нормалізація й перетворення `FormData` в об'єкт моделі (`formDataToItem`, `formDataToReview`) та заповнення форми редагування (`fillForm`);
- `js/admin-page.js` — точка входу форми додавання з попереднім переглядом карткою (`createCard`) та JSON;
- `js/admin-edit-page.js` — точка входу форми редагування за `?id=`, стан «позицію не знайдено» і відновлення початкових даних на `reset`;
- `js/feedback.js` — точка входу форми відгуку відвідувача з повідомленням про успіх у живій області `aria-live="polite"`.