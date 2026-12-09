import { ITEMS } from './data.js';
import { requireElement } from './dom.js';
import { renderCatalog } from './catalog.js';
import { handleCatalogClick, updateFavoritesCounter } from './actions.js';

// точка входу сторінки каталогу
const catalogList = requireElement('#catalog-items');
const cardTemplate = requireElement('#card-template');
const favoritesCounter = requireElement('[data-favorites-counter]');

renderCatalog(ITEMS, catalogList, cardTemplate);
updateFavoritesCounter(catalogList, favoritesCounter);

catalogList.addEventListener('click', (event) => {
    handleCatalogClick(event, favoritesCounter);
});