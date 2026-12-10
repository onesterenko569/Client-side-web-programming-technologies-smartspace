// засоби інтернаціоналізації для української локалі
const priceFormatter = new Intl.NumberFormat('uk-UA', {
    style: 'currency',
    currency: 'UAH',
});

const dateFormatter = new Intl.DateTimeFormat('uk-UA', {
    dateStyle: 'long',
    timeZone: 'UTC',
});

const pluralRules = new Intl.PluralRules('uk-UA');

// словник назв категорій для відображення в інтерфейсі
const CATEGORY_LABELS = {
    smartphone: 'Смартфон',
    laptop: 'Ноутбук',
    audio: 'Навушники',
    watch: 'Годинник',
    tablet: 'Планшет',
    ereader: 'Електронна книга',
};

// форми слова для лічильника вибраного (варіант 9)
export const DEVICE_FORMS = {
    one: 'пристрій',
    few: 'пристрої',
    many: 'пристроїв',
    other: 'пристрої',
};

// форматування ціни у гривнях
export function formatPrice(amount) {
    return priceFormatter.format(amount);
}

// форматування iso-дати (рррр-мм-дд) у часовому поясі utc
export function formatDate(isoDate) {
    return dateFormatter.format(new Date(isoDate));
}

// вибір правильної граматичної форми слова для числа
export function pluralize(count, forms) {
    return forms[pluralRules.select(count)];
}

// формування тексту лічильника вибраних пристроїв
export function formatFavoritesCount(count) {
    return `У вибраному ${count} ${pluralize(count, DEVICE_FORMS)}`;
}

// перетворення коду категорії на зрозумілу українську назву
export function formatCategory(category) {
    if (Object.hasOwn(CATEGORY_LABELS, category)) {
        return CATEGORY_LABELS[category];
    }

    return category;
}

// безпечна побудова посилання на сторінку деталей через url і searchparams
export function buildDetailsUrl(id, baseUrl = 'http://localhost/') {
    const url = new URL('details.html', baseUrl);
    url.searchParams.set('id', String(id));
    return `${url.pathname.split('/').pop()}${url.search}`;
}

// формування заголовка вкладки браузера у форматі проєкту
export function buildPageTitle(title) {
    return `${title} – SmartSpace`;
}

// чистий пошук пристрою в масиві за ідентифікатором
export function findItemById(items, id) {
    if (!id) {
        return null;
    }

    const found = items.find((item) => item.id === String(id));

    if (found === undefined) {
        return null;
    }

    return found;
}