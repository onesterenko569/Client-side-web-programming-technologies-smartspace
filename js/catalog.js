import { createCard } from './card.js';
import { formatCategoryGroup } from './format.js';

// формування тексту контекстного порожнього стану за поточними фільтрами
function buildEmptyFilterMessage(query, category) {
    const trimmedQuery = String(query ?? '').trim();
    const categoryLabel = formatCategoryGroup(category);

    if (trimmedQuery !== '') {
        return `За запитом «${trimmedQuery}» у категорії «${categoryLabel}» нічого не знайдено.`;
    }

    if (category && category !== 'all') {
        return `У категорії «${categoryLabel}» нічого не знайдено.`;
    }

    return 'За заданими умовами нічого не знайдено.';
}

// створення елемента порожнього стану без класу картки, щоб не діяла підсітка
export function createEmptyState(options = {}) {
    const {
        totalCount = 0,
        query = '',
        category = 'all',
        onReset = null,
    } = options;

    const emptyItem = document.createElement('li');
    emptyItem.className = 'catalog__empty';

    const message = document.createElement('p');
    message.className = 'catalog__empty-text';

    if (totalCount === 0) {
        message.textContent = 'У каталозі поки немає пристроїв.';
        emptyItem.append(message);
        return emptyItem;
    }

    message.textContent = buildEmptyFilterMessage(query, category);
    emptyItem.append(message);

    if (typeof onReset === 'function') {
        const resetButton = document.createElement('button');
        resetButton.type = 'button';
        resetButton.className = 'button button--secondary catalog__empty-reset';
        resetButton.textContent = 'Скинути фільтри';
        resetButton.addEventListener('click', onReset);
        emptyItem.append(resetButton);
    }

    return emptyItem;
}

// рендер списку карток або порожнього стану одним викликом replacechildren
export function renderCatalog(items, listElement, template, options = {}) {
    if (items.length === 0) {
        listElement.replaceChildren(createEmptyState(options));
        return 0;
    }

    const query = options.query ?? '';
    const cards = items.map((item) => createCard(item, template, query));
    listElement.replaceChildren(...cards);
    return cards.length;
}