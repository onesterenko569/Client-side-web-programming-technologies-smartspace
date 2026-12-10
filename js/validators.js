import { normalize } from './collection.js';

const PHONE_PATTERN = /^\+380\d{9}$/;
const WORK_HOURS_START = '09:00';
const WORK_HOURS_END = '18:00';

// нормалізація текстового значення: обрізання країв і заміна повторів пробілів одним
export function normalizeText(text) {
    return String(text ?? '').trim().replace(/\s+/g, ' ');
}

// фабрика чистого правила перевірки довжини рядка після trim()
export function createTrimmedLengthRule(min, max, options = {}) {
    const { optional = false } = options;

    return function validateTrimmedLength(value) {
        const trimmed = normalizeText(value);

        if (trimmed === '') {
            if (optional) {
                return '';
            }
            return `Введіть щонайменше ${min} символів (без урахування пробілів на краях)`;
        }

        if (trimmed.length < min) {
            return `Введіть щонайменше ${min} символів (без урахування пробілів на краях)`;
        }

        if (trimmed.length > max) {
            return `Введіть не більше ${max} символів`;
        }

        return '';
    };
}

// перевірка унікальності назви пристрою з урахуванням нормалізації та id поточної позиції
export function validateTitleUnique(value, context = {}) {
    const needle = normalize(value);

    if (needle === '') {
        return '';
    }

    const items = context.items ?? [];
    const currentId = context.currentId ?? null;

    const hasDuplicate = items.some(
        (item) => item.id !== currentId && normalize(item.title) === needle
    );

    if (hasDuplicate) {
        return 'Пристрій із такою назвою вже є в каталозі';
    }

    return '';
}

// перевірка, що дата випуску не пізніша за поточну дату, передану в контексті
export function validateNotInFuture(value, context = {}) {
    const dateValue = String(value ?? '').trim();

    if (dateValue === '' || !context.today) {
        return '';
    }

    if (dateValue > context.today) {
        return 'Дата випуску не може бути в майбутньому';
    }

    return '';
}

// правило залежності для адмін-форми: акційна ціна має бути строго меншою за базову
export function validateDiscountPrice(value, context = {}) {
    const rawDiscount = String(value ?? '').trim();

    if (rawDiscount === '') {
        return '';
    }

    const discountPrice = Number(rawDiscount);
    const basePrice = Number(context.values?.price);

    if (!Number.isFinite(discountPrice) || !Number.isFinite(basePrice) || basePrice <= 0) {
        return '';
    }

    if (discountPrice >= basePrice) {
        return 'Акційна ціна має бути меншою за базову ціну';
    }

    return '';
}

// перевірка необов'язкового номера телефону у форматі +380XXXXXXXXX (варіант 9)
export function validatePhoneOptional(value) {
    const trimmed = String(value ?? '').trim();

    if (trimmed === '') {
        return '';
    }

    if (!PHONE_PATTERN.test(trimmed)) {
        return 'Введіть номер у форматі +380XXXXXXXXX (наприклад, +380501234567)';
    }

    return '';
}

// правило залежності для форми відгуку: час дзвінка в робочі години й лише за наявності телефону
export function validateCallTime(value, context = {}) {
    const timeValue = String(value ?? '').trim();

    if (timeValue === '') {
        return '';
    }

    const phoneValue = String(context.values?.phone ?? '').trim();

    if (phoneValue === '') {
        return 'Щоб вказати зручний час дзвінка, спочатку введіть номер телефону';
    }

    if (timeValue < WORK_HOURS_START || timeValue > WORK_HOURS_END) {
        return `Оберіть час у робочі години з ${WORK_HOURS_START} до ${WORK_HOURS_END}`;
    }

    return '';
}

// набір власних правил для форм адміністратора (ключі збігаються з атрибутами name)
export const ADMIN_RULES = {
    title: [
        createTrimmedLengthRule(3, 100),
        validateTitleUnique,
    ],
    brand: [
        createTrimmedLengthRule(2, 40),
    ],
    releaseDate: [
        validateNotInFuture,
    ],
    discountPrice: [
        validateDiscountPrice,
    ],
    specs: [
        createTrimmedLengthRule(10, 250),
    ],
    description: [
        createTrimmedLengthRule(15, 500),
    ],
};

// карта залежностей полів для форм адміністратора
export const ADMIN_DEPENDENCIES = {
    price: ['discountPrice'],
};

// набір власних правил для форми відгуку відвідувача
export const REVIEW_RULES = {
    authorName: [
        createTrimmedLengthRule(2, 80),
    ],
    phone: [
        validatePhoneOptional,
    ],
    callTime: [
        validateCallTime,
    ],
    comment: [
        createTrimmedLengthRule(10, 500),
    ],
};

// карта залежностей полів для форми відгуку
export const REVIEW_DEPENDENCIES = {
    phone: ['callTime'],
};