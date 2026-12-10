import { normalize } from './collection.js';

// безпечна побудова масиву вузлів із виділенням знайденого фрагмента елементом <mark>
export function createHighlightedText(text, query) {
    const sourceText = String(text ?? '');
    const needle = normalize(query);

    if (needle === '') {
        return [sourceText];
    }

    const index = sourceText.toLocaleLowerCase('uk-UA').indexOf(needle);

    if (index === -1) {
        return [sourceText];
    }

    const mark = document.createElement('mark');
    mark.className = 'card__highlight';
    mark.textContent = sourceText.slice(index, index + needle.length);

    return [
        sourceText.slice(0, index),
        mark,
        sourceText.slice(index + needle.length),
    ];
}