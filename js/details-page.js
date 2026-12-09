import { ITEMS } from './data.js';
import { requireElement } from './dom.js';
import {
    findItemById,
    renderItemDetails,
    renderNotFound,
} from './details.js';

// точка входу сторінки деталей пристрою
const detailsContent = requireElement('#details-content');
const breadcrumbCurrent = requireElement('#breadcrumb-current');
const reviewSection = requireElement('#review');
const reviewIntro = requireElement('#review-intro');
const backLink = requireElement('#details-back-link');

const params = new URLSearchParams(window.location.search);
const itemId = params.get('id');
const item = findItemById(ITEMS, itemId);

if (item === null) {
    renderNotFound(detailsContent, itemId);
    document.title = 'Позицію не знайдено – SmartSpace';
    breadcrumbCurrent.textContent = 'Позицію не знайдено';
    reviewSection.hidden = true;
    backLink.hidden = true;
} else {
    renderItemDetails(item, detailsContent);
    document.title = `${item.title} – SmartSpace`;
    breadcrumbCurrent.textContent = item.title;
    reviewIntro.textContent = `Поділіться враженнями про ${item.title} або залиште контакти для консультації щодо пристрою. Форма надсилається методом GET, тож передані дані відображаються в адресному рядку.`;
    reviewSection.hidden = false;
    backLink.hidden = false;
}