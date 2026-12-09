import { createCard } from './card.js';

// створення елемента порожнього стану без класу картки, щоб не діяла підсітка
export function createEmptyState(message = 'У каталозі поки немає пристроїв.') {
    const emptyItem = document.createElement('li');
    emptyItem.className = 'catalog__empty';
    emptyItem.textContent = message;
    return emptyItem;
}

// рендер списку карток або порожнього стану одним викликом replacechildren
export function renderCatalog(items, listElement, template) {
    if (items.length === 0) {
        listElement.replaceChildren(createEmptyState());
        return 0;
    }

    const cards = items.map((item) => createCard(item, template));
    listElement.replaceChildren(...cards);
    return cards.length;
}