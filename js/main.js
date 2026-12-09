import { ITEMS } from './data.js';
import { requireElement } from './dom.js';
import { renderCatalog } from './catalog.js';

// точка входу сторінки каталогу
const catalogList = requireElement('#catalog-items');
const cardTemplate = requireElement('#card-template');

renderCatalog(ITEMS, catalogList, cardTemplate);