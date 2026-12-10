// нормалізація тексту для регістронезалежного пошуку за правилами української локалі
export function normalize(text) {
    return String(text ?? '').trim().toLocaleLowerCase('uk-UA');
}

// внутрішня перевірка збігу за вже нормалізованим запитом (варіант 9: назва та характеристики)
function matchesNormalizedQuery(item, needle) {
    if (needle === '') {
        return true;
    }

    return (
        normalize(item.title).includes(needle)
        || normalize(item.specs).includes(needle)
    );
}

// перевірка відповідності позиції текстовому пошуковому запиту
export function matchesQuery(item, query) {
    return matchesNormalizedQuery(item, normalize(query));
}

// відбір позицій за текстовим запитом (повертає новий масив)
export function filterByQuery(items, query) {
    const needle = normalize(query);

    if (needle === '') {
        return items.slice();
    }

    return items.filter((item) => matchesNormalizedQuery(item, needle));
}

// відбір позицій за категорією з підтримкою значення "all" (повертає новий масив)
export function filterByCategory(items, category) {
    if (!category || category === 'all') {
        return items.slice();
    }

    return items.filter((item) => item.category === category);
}