import { requireElement } from './dom.js';
import {
    buildDetailsUrl,
    formatCategory,
    formatDate,
    formatPrice,
} from './format.js';
import { createHighlightedText } from './highlight.js';

// створення елемента картки каталогу за шаблоном без використання innerhtml
export function createCard(item, template, query = '') {
    const fragment = template.content.cloneNode(true);
    const card = requireElement('.card', fragment);
    const titleLink = requireElement('.card__link', card);
    const image = requireElement('.card__image', card);
    const specsText = requireElement('.card__specs-text', card);
    const desc = requireElement('.card__desc', card);
    const descText = requireElement('.card__desc-text', card);
    const category = requireElement('.card__category', card);
    const status = requireElement('.card__status', card);
    const priceValue = requireElement('.card__price-value', card);
    const date = requireElement('.card__date', card);
    const toggleDescBtn = requireElement('[data-action="toggle-description"]', card);
    const detailsLink = requireElement('.card__details-link', card);

    const detailsUrl = buildDetailsUrl(item.id);
    const descId = `description-${item.id}`;

    card.dataset.id = item.id;
    card.dataset.inStock = String(item.inStock);

    titleLink.href = detailsUrl;
    titleLink.replaceChildren(...createHighlightedText(item.title, query));

    image.src = item.image;
    image.srcset = `${item.image} 400w, ${item.imageLarge} 800w`;
    image.sizes = '(max-width: 600px) 100vw, 25vw';
    image.alt = item.imageAlt;

    specsText.textContent = item.specs;

    desc.id = descId;
    desc.hidden = true;
    descText.textContent = item.description;
    toggleDescBtn.setAttribute('aria-controls', descId);

    category.dataset.category = item.category;
    category.textContent = formatCategory(item.category);

    status.dataset.inStock = String(item.inStock);
    if (item.inStock) {
        status.textContent = 'В наявності';
    } else {
        status.textContent = 'Очікується';
    }

    priceValue.value = String(item.price);
    priceValue.textContent = formatPrice(item.price);

    date.dateTime = item.releaseDate;
    date.textContent = formatDate(item.releaseDate);

    detailsLink.href = detailsUrl;

    return fragment.firstElementChild;
}