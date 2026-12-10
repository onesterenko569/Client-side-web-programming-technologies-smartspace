import { SORT_KEYS } from './collection.js';
import { CATEGORY_GROUP_LABELS } from './format.js';

// початковий стан фільтрів (збігається зі значеннями полів у розмітці)
export const DEFAULT_STATE = Object.freeze({
    query: '',
    category: 'all',
    sort: 'title-asc',
});

// допустимі коди категорій для перевірки параметрів url
const VALID_CATEGORIES = Object.keys(CATEGORY_GROUP_LABELS);

// перевірка та нормалізація об'єкта стану (захист від некоректних значень)
function sanitizeState(rawState) {
    const query = String(rawState.query ?? DEFAULT_STATE.query);

    let category = DEFAULT_STATE.category;
    if (VALID_CATEGORIES.includes(rawState.category)) {
        category = rawState.category;
    }

    let sort = DEFAULT_STATE.sort;
    if (SORT_KEYS.includes(rawState.sort)) {
        sort = rawState.sort;
    }

    return { query, category, sort };
}

// зчитування поточного стану фільтрів із форми через formdata
export function readFilterState(form) {
    const data = new FormData(form);

    return sanitizeState({
        query: data.get('query') ?? DEFAULT_STATE.query,
        category: data.get('category') ?? DEFAULT_STATE.category,
        sort: data.get('sort') ?? DEFAULT_STATE.sort,
    });
}

// відновлення стану фільтрів із параметрів адресного рядка з валідацією значень
export function readStateFromUrl(search = window.location.search) {
    const params = new URLSearchParams(search);
    const query = params.get('query') ?? params.get('q') ?? DEFAULT_STATE.query;

    return sanitizeState({
        query,
        category: params.get('category') ?? DEFAULT_STATE.category,
        sort: params.get('sort') ?? DEFAULT_STATE.sort,
    });
}

// синхронізація значень полів форми з об'єктом стану (після читання url)
export function applyStateToForm(form, state) {
    const queryInput = form.elements.namedItem('query');
    if (queryInput instanceof HTMLInputElement) {
        queryInput.value = state.query;
    }

    const sortSelect = form.elements.namedItem('sort');
    if (sortSelect instanceof HTMLSelectElement) {
        sortSelect.value = state.sort;
    }

    const categoryInputs = form.querySelectorAll('input[name="category"]');
    for (const input of categoryInputs) {
        if (input instanceof HTMLInputElement) {
            input.checked = input.value === state.category;
        }
    }
}

// запис активних фільтрів у параметри url без перезавантаження сторінки
export function syncStateToUrl(state) {
    const url = new URL(window.location.href);

    url.searchParams.delete('q');
    url.searchParams.delete('query');
    url.searchParams.delete('category');
    url.searchParams.delete('sort');

    if (state.query.trim() !== '') {
        url.searchParams.set('query', state.query);
    }

    if (state.category !== DEFAULT_STATE.category) {
        url.searchParams.set('category', state.category);
    }

    if (state.sort !== DEFAULT_STATE.sort) {
        url.searchParams.set('sort', state.sort);
    }

    window.history.replaceState(null, '', url);
}