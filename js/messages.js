// формування повідомлення для порожнього обов'язкового поля з урахуванням його типу
function getMissingMessage(field) {
    if (field.dataset.requiredMessage) {
        return field.dataset.requiredMessage;
    }

    if (field.type === 'radio') {
        if (field.name === 'rating') {
            return 'Оберіть оцінку';
        }
        return 'Оберіть один із варіантів';
    }

    if (field instanceof HTMLSelectElement) {
        return 'Оберіть значення зі списку';
    }

    if (field.type === 'email') {
        return 'Введіть електронну пошту';
    }

    return 'Заповніть це поле';
}

// повідомлення для нижньої межі (число, дата або час) з атрибута min
function getUnderflowMessage(field) {
    if (field.type === 'date') {
        return `Дата має бути не раніше ${field.min}`;
    }

    if (field.type === 'time') {
        return `Оберіть час не раніше ${field.min}`;
    }

    return `Значення має бути не менше ${field.min}`;
}

// повідомлення для верхньої межі (число, дата або час) з атрибута max
function getOverflowMessage(field) {
    if (field.type === 'date') {
        return `Дата має бути не пізніше ${field.max}`;
    }

    if (field.type === 'time') {
        return `Оберіть час не пізніше ${field.max}`;
    }

    return `Значення має бути не більше ${field.max}`;
}

// словник функцій формування повідомлень за властивостями об'єкта validity
const MESSAGES = {
    valueMissing: getMissingMessage,
    badInput: () => 'Введіть коректне число',
    typeMismatch: (field) => (
        field.type === 'email'
            ? 'Введіть адресу у форматі name@example.com'
            : 'Введіть значення у правильному форматі'
    ),
    patternMismatch: (field) => (
        field.dataset.patternMessage
        || 'Значення не відповідає очікуваному формату'
    ),
    tooShort: (field) => `Введіть щонайменше ${field.minLength} символів`,
    tooLong: (field) => `Введіть не більше ${field.maxLength} символів`,
    rangeUnderflow: getUnderflowMessage,
    rangeOverflow: getOverflowMessage,
    stepMismatch: (field) => `Значення має відповідати кроку ${field.step}`,
};

// повертає повідомлення про першу знайдену вбудовану помилку або порожній рядок
export function getNativeMessage(field) {
    const failedKey = Object.keys(MESSAGES).find((key) => field.validity[key]);

    if (failedKey === undefined) {
        return '';
    }

    return MESSAGES[failedKey](field);
}