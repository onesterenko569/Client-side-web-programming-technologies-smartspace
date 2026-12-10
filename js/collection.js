// колатор створюється один раз на рівні модуля для коректного сортування української абетки
const collator = new Intl.Collator('uk-UA');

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

// порівняння позицій за назвою з урахуванням правил української абетки
export function compareByTitle(a, b) {
    return collator.compare(a.title, b.title);
}

// порівняння позицій за ціною (від дешевих до дорогих)
export function compareByPriceAsc(a, b) {
    return a.price - b.price;
}

// порівняння позицій за ціною (від дорогих до дешевих)
export function compareByPriceDesc(a, b) {
    return compareByPriceAsc(b, a);
}

// порівняння позицій за датою випуску у форматі iso (від нових до старих)
export function compareByDateDesc(a, b) {
    return b.releaseDate.localeCompare(a.releaseDate);
}

// словник функцій порівняння за ключами зі списку сортування
const COMPARATORS = {
    'title-asc': compareByTitle,
    'price-asc': compareByPriceAsc,
    'price-desc': compareByPriceDesc,
    'date-desc': compareByDateDesc,
};

// допустимі значення параметра сортування (для перевірки стану та url)
export const SORT_KEYS = Object.keys(COMPARATORS);

// вибір функції порівняння за ключем із запасним варіантом за назвою
export function getComparator(sortKey) {
    if (Object.hasOwn(COMPARATORS, sortKey)) {
        return COMPARATORS[sortKey];
    }

    return compareByTitle;
}

// ланцюжок обробки: пошук -> фільтрація за категорією -> незмінне сортування
export function applyFilters(items, state) {
    return filterByCategory(
        filterByQuery(items, state.query),
        state.category
    ).toSorted(getComparator(state.sort));
}

// обчислення статистики відібраних позицій за один прохід reduce
export function calculateStats(items) {
    const initial = {
        count: 0,
        total: 0,
        min: Infinity,
        max: -Infinity,
        inStock: 0,
    };

    const acc = items.reduce((result, item) => ({
        count: result.count + 1,
        total: result.total + item.price,
        min: Math.min(result.min, item.price),
        max: Math.max(result.max, item.price),
        inStock: result.inStock + (item.inStock ? 1 : 0),
    }), initial);

    if (acc.count === 0) {
        return {
            count: 0,
            average: null,
            min: null,
            max: null,
            inStock: 0,
        };
    }

    return {
        count: acc.count,
        average: acc.total / acc.count,
        min: acc.min,
        max: acc.max,
        inStock: acc.inStock,
    };
}

// підрахунок кількості позицій у кожній категорії методом reduce
export function countByCategory(items) {
    return items.reduce((counts, item) => ({
        ...counts,
        [item.category]: (counts[item.category] ?? 0) + 1,
    }), {});
}