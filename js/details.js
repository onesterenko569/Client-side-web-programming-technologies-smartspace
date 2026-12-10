import {
    buildPageTitle,
    formatCategory,
    formatDate,
    formatPrice,
} from './format.js';

// створення одного рядка списку характеристик <dl>
function createSpecRow(termText, valueContent) {
    const row = document.createElement('div');
    row.className = 'specs-list__row';

    const dt = document.createElement('dt');
    dt.className = 'specs-list__term';
    dt.textContent = termText;

    const dd = document.createElement('dd');
    dd.className = 'specs-list__value';

    if (valueContent instanceof Node) {
        dd.append(valueContent);
    } else {
        dd.textContent = String(valueContent);
    }

    row.append(dt, dd);
    return row;
}

// побудова внутрішньої навігації по сторінці деталей
function createPageToc() {
    const nav = document.createElement('nav');
    nav.className = 'page-toc';
    nav.setAttribute('aria-label', 'Навігація по сторінці');

    const titleP = document.createElement('p');
    titleP.className = 'page-toc__title';

    const strong = document.createElement('strong');
    strong.textContent = 'На цій сторінці:';
    titleP.append(strong);

    const list = document.createElement('ul');
    list.className = 'page-toc__list';

    const links = [
        { href: '#gallery', text: 'Зовнішній вигляд' },
        { href: '#specs', text: 'Основні характеристики' },
        { href: '#description', text: 'Детальний опис' },
        { href: '#modifications', text: 'Порівняння модифікацій' },
        { href: '#review', text: 'Відгук та консультація' },
    ];

    for (const entry of links) {
        const li = document.createElement('li');
        const link = document.createElement('a');
        link.href = entry.href;
        link.textContent = entry.text;
        li.append(link);
        list.append(li);
    }

    nav.append(titleP, list);
    return nav;
}

// побудова блока зображення пристрою з webp та fallback у jpg
function createGallerySection(item) {
    const section = document.createElement('section');
    section.id = 'gallery';
    section.className = 'content-section product-overview__media';
    section.setAttribute('aria-labelledby', 'gallery-title');

    const heading = document.createElement('h2');
    heading.id = 'gallery-title';
    heading.textContent = 'Зовнішній вигляд';

    const figure = document.createElement('figure');
    figure.className = 'product-figure';

    const picture = document.createElement('picture');

    const webpSmall = item.image.replace(/\.jpg$/i, '.webp');
    const webpLarge = item.imageLarge.replace(/\.jpg$/i, '.webp');

    const source = document.createElement('source');
    source.type = 'image/webp';
    source.srcset = `${webpSmall} 400w, ${webpLarge} 800w`;
    source.sizes = '(max-width: 600px) 100vw, 40vw';

    const img = document.createElement('img');
    img.className = 'product-figure__image';
    img.src = item.imageLarge;
    img.srcset = `${item.image} 400w, ${item.imageLarge} 800w`;
    img.sizes = '(max-width: 600px) 100vw, 40vw';
    img.alt = item.imageAlt;
    img.width = 400;
    img.height = 400;

    picture.append(source, img);

    const caption = document.createElement('figcaption');
    caption.className = 'product-figure__caption';
    caption.textContent = `${item.title} (${item.model})`;

    figure.append(picture, caption);
    section.append(heading, figure);
    return section;
}

// побудова секції характеристик у списку визначень <dl>
function createSpecsSection(item) {
    const section = document.createElement('section');
    section.id = 'specs';
    section.className = 'content-section product-overview__specs';
    section.setAttribute('aria-labelledby', 'specs-title');

    const heading = document.createElement('h2');
    heading.id = 'specs-title';
    heading.textContent = 'Основні характеристики';

    const dl = document.createElement('dl');
    dl.className = 'specs-list';

    const priceData = document.createElement('data');
    priceData.className = 'specs-list__price';
    priceData.value = String(item.price);
    priceData.textContent = formatPrice(item.price);

    const releaseTime = document.createElement('time');
    releaseTime.dateTime = item.releaseDate;
    releaseTime.textContent = formatDate(item.releaseDate);

    let stockText = 'Очікується';
    if (item.inStock) {
        stockText = 'В наявності';
    }

    dl.append(
        createSpecRow('Категорія:', formatCategory(item.category)),
        createSpecRow('Торгова марка:', item.brand),
        createSpecRow('Код моделі:', item.model),
        createSpecRow('Ціна:', priceData),
        createSpecRow('Дата випуску:', releaseTime),
        createSpecRow('Наявність:', stockText),
        createSpecRow('Ключові характеристики:', item.specs)
    );

    section.append(heading, dl);
    return section;
}

// побудова таблиці модифікацій пристрою (варіант 9) із th scope="row"
function createVariantsSection(item) {
    const section = document.createElement('section');
    section.id = 'modifications';
    section.className = 'content-section';
    section.setAttribute('aria-labelledby', 'mod-title');

    const heading = document.createElement('h2');
    heading.id = 'mod-title';
    heading.textContent = 'Порівняння модифікацій';

    const scrollWrapper = document.createElement('div');
    scrollWrapper.className = 'table-scroll';

    const table = document.createElement('table');
    table.className = 'data-table';

    const caption = document.createElement('caption');
    caption.className = 'data-table__caption';
    caption.textContent = `Доступні модифікації ${item.title} та їх ключові відмінності`;

    const thead = document.createElement('thead');
    const headRow = document.createElement('tr');

    const columns = [
        { label: 'Модифікація', isNum: false },
        { label: 'Ключова характеристика', isNum: false },
        { label: 'Ціна', isNum: true },
    ];

    for (const column of columns) {
        const th = document.createElement('th');
        th.scope = 'col';
        th.textContent = column.label;

        if (column.isNum) {
            th.className = 'data-table__cell--num';
        }

        headRow.append(th);
    }

    thead.append(headRow);

    const tbody = document.createElement('tbody');

    for (const variant of item.variants) {
        const tr = document.createElement('tr');

        const nameCell = document.createElement('th');
        nameCell.scope = 'row';
        nameCell.textContent = variant.name;

        const specCell = document.createElement('td');
        specCell.textContent = variant.spec;

        const priceCell = document.createElement('td');
        priceCell.className = 'data-table__cell--num';

        const priceEl = document.createElement('data');
        priceEl.value = String(variant.price);
        priceEl.textContent = formatPrice(variant.price);

        priceCell.append(priceEl);
        tr.append(nameCell, specCell, priceCell);
        tbody.append(tr);
    }

    table.append(caption, thead, tbody);
    scrollWrapper.append(table);
    section.append(heading, scrollWrapper);
    return section;
}

// рендер повної сторінки деталей для знайденої позиції
export function renderItemDetails(item, container) {
    const title = document.createElement('h1');
    title.className = 'page-title';
    title.textContent = item.title;

    const toc = createPageToc();

    const overview = document.createElement('div');
    overview.className = 'product-overview';
    overview.append(createGallerySection(item), createSpecsSection(item));

    const descSection = document.createElement('section');
    descSection.id = 'description';
    descSection.className = 'content-section content-section--prose';
    descSection.setAttribute('aria-labelledby', 'desc-title');

    const descHeading = document.createElement('h2');
    descHeading.id = 'desc-title';
    descHeading.textContent = 'Детальний опис';

    const descParagraph = document.createElement('p');
    descParagraph.textContent = item.description;

    descSection.append(descHeading, descParagraph);

    const variantsSection = createVariantsSection(item);

    container.replaceChildren(
        title,
        toc,
        overview,
        descSection,
        variantsSection
    );
}

// рендер стану "позицію не знайдено" з безпечним виведенням параметра через textcontent
export function renderNotFound(container, requestedId) {
    const section = document.createElement('section');
    section.className = 'content-section content-section--prose';
    section.setAttribute('aria-labelledby', 'not-found-title');

    const title = document.createElement('h1');
    title.id = 'not-found-title';
    title.className = 'page-title';
    title.textContent = 'Позицію не знайдено';

    const message = document.createElement('p');
    if (requestedId) {
        message.textContent = `Пристрій із ідентифікатором «${requestedId}» не знайдено. Перевірте адресу або поверніться до каталогу.`;
    } else {
        message.textContent = 'Ідентифікатор пристрою не вказано в адресі сторінки. Перевірте адресу або поверніться до каталогу.';
    }

    const backParagraph = document.createElement('p');
    const backLink = document.createElement('a');
    backLink.href = 'index.html';
    backLink.textContent = '← Повернутися до каталогу';
    backParagraph.append(backLink);

    section.append(title, message, backParagraph);
    container.replaceChildren(section);
}

// оновлення заголовка, хлібних крихт і стану форми для знайденої позиції
export function applyItemMeta(item, elements, doc = document) {
    doc.title = buildPageTitle(item.title);
    elements.breadcrumbCurrent.textContent = item.title;
    elements.reviewIntro.textContent = `Поділіться враженнями про ${item.title} або залиште контакти для консультації щодо пристрою. Форма надсилається методом GET, тож передані дані відображаються в адресному рядку.`;
    elements.reviewItemId.value = item.id;
    elements.reviewSection.hidden = false;
    elements.backLink.hidden = false;
}

// оновлення заголовка, хлібних крихт і приховування форми для стану "не знайдено"
export function applyNotFoundMeta(elements, doc = document) {
    doc.title = buildPageTitle('Позицію не знайдено');
    elements.breadcrumbCurrent.textContent = 'Позицію не знайдено';
    elements.reviewItemId.value = '';
    elements.reviewSection.hidden = true;
    elements.backLink.hidden = true;
}