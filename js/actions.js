import { requireElement } from './dom.js';
import { formatFavoritesCount } from './format.js';

// перемикання стану кнопки "у вибране" через aria-pressed
function toggleFavorite(button) {
    const isPressed = button.getAttribute('aria-pressed') === 'true';
    const nextState = !isPressed;

    button.setAttribute('aria-pressed', String(nextState));

    if (nextState) {
        button.textContent = 'У вибраному';
    } else {
        button.textContent = 'У вибране';
    }
}

// розгортання або згортання опису картки через hidden та aria-expanded
function toggleDescription(button, card) {
    const description = requireElement('.card__desc', card);
    const isExpanded = button.getAttribute('aria-expanded') === 'true';
    const nextState = !isExpanded;

    button.setAttribute('aria-expanded', String(nextState));
    description.hidden = !nextState;

    if (nextState) {
        button.textContent = 'Сховати опис';
    } else {
        button.textContent = 'Показати опис';
    }
}

// оновлення лічильника вибраних пристроїв у живій області шапки
export function updateFavoritesCounter(listElement, counterElement) {
    const count = listElement.querySelectorAll(
        '[data-action="favorite"][aria-pressed="true"]'
    ).length;

    counterElement.textContent = formatFavoritesCount(count);
}

// делегований обробник кліків для списку каталогу
export function handleCatalogClick(event, counterElement) {
    const button = event.target.closest('[data-action]');

    if (button === null || !event.currentTarget.contains(button)) {
        return;
    }

    const card = button.closest('.card');

    if (card === null) {
        return;
    }

    if (button.dataset.action === 'favorite') {
        toggleFavorite(button);
        updateFavoritesCounter(event.currentTarget, counterElement);
    } else if (button.dataset.action === 'toggle-description') {
        toggleDescription(button, card);
    }
}