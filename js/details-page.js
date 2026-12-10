import { ITEMS } from './data.js';
import { requireElement } from './dom.js';
import { findItemById } from './format.js';
import {
    applyItemMeta,
    applyNotFoundMeta,
    renderItemDetails,
    renderNotFound,
} from './details.js';

// точка входу сторінки деталей пристрою
const detailsContent = requireElement('#details-content');
const metaElements = {
    breadcrumbCurrent: requireElement('#breadcrumb-current'),
    reviewSection: requireElement('#review'),
    reviewIntro: requireElement('#review-intro'),
    reviewItemId: requireElement('#review-item-id'),
    backLink: requireElement('#details-back-link'),
};

const params = new URLSearchParams(window.location.search);
const itemId = params.get('id');
const item = findItemById(ITEMS, itemId);

if (item === null) {
    renderNotFound(detailsContent, itemId);
    applyNotFoundMeta(metaElements);
} else {
    renderItemDetails(item, detailsContent);
    applyItemMeta(item, metaElements);
}