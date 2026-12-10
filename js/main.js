import { ITEMS } from './data.js';
import { requireElement } from './dom.js';
import { renderCatalog } from './catalog.js';
import { handleCatalogClick, updateFavoritesCounter } from './actions.js';
import {
    applyFilters,
    calculateStats,
    countByCategory,
} from './collection.js';
import {
    DEFAULT_STATE,
    applyStateToForm,
    readFilterState,
    readStateFromUrl,
    syncStateToUrl,
} from './filters.js';
import { debounce } from './debounce.js';
import { renderStats } from './stats.js';
import { formatResultsCount } from './format.js';

const SEARCH_DEBOUNCE_MS = 250;

// точка входу сторінки каталогу
const catalogList = requireElement('#catalog-items');
const cardTemplate = requireElement('#card-template');
const favoritesCounter = requireElement('[data-favorites-counter]');
const filtersForm = requireElement('#filters-form');
const statsList = requireElement('#stats-list');
const resultsCount = requireElement('#results-count');

// єдине джерело стану інтерфейсу, відновлене з адресного рядка
let state = readStateFromUrl(window.location.search);
applyStateToForm(filtersForm, state);

// єдина функція оновлення сторінки зі стану
function updatePage() {
    const filteredItems = applyFilters(ITEMS, state);

    renderCatalog(filteredItems, catalogList, cardTemplate, {
        query: state.query,
        category: state.category,
        totalCount: ITEMS.length,
        onReset: () => filtersForm.reset(),
    });

    renderStats(
        calculateStats(filteredItems),
        countByCategory(filteredItems),
        statsList
    );

    resultsCount.textContent = formatResultsCount(filteredItems.length);
    updateFavoritesCounter(catalogList, favoritesCounter);
    syncStateToUrl(state);
}

// відкладена обробка введення в полі пошуку (250 мс)
const handleDebouncedSearch = debounce(() => {
    state = readFilterState(filtersForm);
    updatePage();
}, SEARCH_DEBOUNCE_MS);

// делеговані обробники подій на формі фільтрів
filtersForm.addEventListener('input', (event) => {
    if (event.target instanceof HTMLInputElement && event.target.name === 'query') {
        handleDebouncedSearch();
    }
});

filtersForm.addEventListener('change', (event) => {
    if (event.target instanceof HTMLInputElement && event.target.name === 'query') {
        return;
    }

    handleDebouncedSearch.cancel();
    state = readFilterState(filtersForm);
    updatePage();
});

filtersForm.addEventListener('submit', (event) => {
    event.preventDefault();
    handleDebouncedSearch.cancel();
    state = readFilterState(filtersForm);
    updatePage();
});

filtersForm.addEventListener('reset', () => {
    handleDebouncedSearch.cancel();
    state = { ...DEFAULT_STATE };
    updatePage();
});

catalogList.addEventListener('click', (event) => {
    handleCatalogClick(event, favoritesCounter);
});

// первинний рендер сторінки за поточним станом
updatePage();