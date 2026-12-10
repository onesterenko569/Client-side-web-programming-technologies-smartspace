import { normalizeText } from './validators.js';

const DEFAULT_IMAGE = 'images/logo.jpg';

// отримання локальної поточної дати у форматі iso (рррр-мм-дд) для передавання у контекст
export function getTodayIsoDate(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

// перетворення необов'язкового числового значення: порожній рядок стає null, а не 0
export function parseOptionalNumber(rawValue) {
    const trimmed = String(rawValue ?? '').trim();

    if (trimmed === '') {
        return null;
    }

    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? parsed : null;
}

// перетворення необов'язкового текстового поля на нормалізований рядок або null
export function parseOptionalText(rawValue) {
    const normalized = normalizeText(rawValue);
    return normalized === '' ? null : normalized;
}

// перетворення даних форми адміністратора на об'єкт за словником моделі
export function formDataToItem(formData, options = {}) {
    const {
        existingItem = null,
        generateId = () => crypto.randomUUID(),
    } = options;

    const rawId = normalizeText(formData.get('id'));
    const id = existingItem?.id ?? (rawId !== '' ? rawId : generateId());

    const title = normalizeText(formData.get('title'));
    const brand = normalizeText(formData.get('brand'));
    const model = normalizeText(formData.get('model'));
    const category = String(formData.get('category') ?? '').trim();
    const price = Number(formData.get('price'));
    const discountPrice = parseOptionalNumber(formData.get('discountPrice'));
    const releaseDate = String(formData.get('releaseDate') ?? '').trim();
    const specs = normalizeText(formData.get('specs'));
    const description = normalizeText(formData.get('description'));
    const inStock = formData.has('inStock');

    const imageEntry = formData.get('image');
    const hasUploadedFile = typeof File !== 'undefined'
        && imageEntry instanceof File
        && imageEntry.name !== '';

    const image = hasUploadedFile
        ? `images/${imageEntry.name}`
        : (existingItem?.image ?? DEFAULT_IMAGE);

    const imageLarge = hasUploadedFile
        ? `images/${imageEntry.name}`
        : (existingItem?.imageLarge ?? image);

    const imageAlt = existingItem?.imageAlt ?? title;
    const variants = existingItem ? existingItem.variants.slice() : [];

    return {
        id,
        title,
        brand,
        model,
        category,
        price,
        discountPrice,
        releaseDate,
        image,
        imageLarge,
        imageAlt,
        specs,
        description,
        inStock,
        variants,
    };
}

// перетворення даних форми відгуку відвідувача на нормалізований об'єкт
export function formDataToReview(formData) {
    return {
        id: String(formData.get('id') ?? '').trim(),
        authorName: normalizeText(formData.get('authorName')),
        email: String(formData.get('email') ?? '').trim(),
        phone: parseOptionalText(formData.get('phone')),
        callTime: parseOptionalText(formData.get('callTime')),
        rating: Number(formData.get('rating')),
        comment: normalizeText(formData.get('comment')),
        consent: formData.has('consent'),
    };
}

// заповнення полів форми редагування даними обраної позиції через властивості dom
export function fillForm(form, item) {
    const fieldNames = [
        'id',
        'title',
        'brand',
        'model',
        'category',
        'price',
        'discountPrice',
        'releaseDate',
        'specs',
        'description',
        'inStock',
    ];

    for (const name of fieldNames) {
        const control = form.elements.namedItem(name);
        if (control === null) {
            continue;
        }

        const value = item[name];

        if (control instanceof HTMLInputElement && control.type === 'checkbox') {
            control.checked = Boolean(value);
        } else if (control instanceof RadioNodeList) {
            control.value = value === null || value === undefined ? '' : String(value);
        } else if ('value' in control) {
            control.value = value === null || value === undefined ? '' : String(value);
        }
    }

    const fileInput = form.elements.namedItem('image');
    if (fileInput instanceof HTMLInputElement && fileInput.type === 'file') {
        fileInput.value = '';
    }
}