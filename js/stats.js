import { formatCategoryGroup, formatPrice } from './format.js';

const EMPTY_VALUE = '—';

// створення одного показника статистики всередині списку визначень <dl>
function createStatItem(labelText, valueText, isNumeric = false) {
    const wrapper = document.createElement('div');
    wrapper.className = 'stats__item';

    const term = document.createElement('dt');
    term.className = 'stats__label';
    term.textContent = labelText;

    const value = document.createElement('dd');
    value.className = 'stats__value';
    if (isNumeric) {
        value.classList.add('stats__value--num');
    }
    value.textContent = valueText;

    wrapper.append(term, value);
    return wrapper;
}

// безпечне форматування цінового показника з прочерком для порожньої вибірки
function formatOptionalPrice(amount) {
    if (amount === null) {
        return EMPTY_VALUE;
    }

    return formatPrice(amount);
}

// оновлення панелі статистики <dl> за обчисленими показниками
export function renderStats(stats, categoryCounts, container) {
    const items = [
        createStatItem('Кількість', String(stats.count), true),
        createStatItem('Середня ціна', formatOptionalPrice(stats.average), true),
        createStatItem('Найнижча ціна', formatOptionalPrice(stats.min), true),
        createStatItem('Найвища ціна', formatOptionalPrice(stats.max), true),
        createStatItem('У наявності', String(stats.inStock), true),
    ];

    for (const [category, count] of Object.entries(categoryCounts)) {
        items.push(
            createStatItem(formatCategoryGroup(category), String(count), true)
        );
    }

    container.replaceChildren(...items);
}