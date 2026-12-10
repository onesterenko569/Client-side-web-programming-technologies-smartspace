import { ITEMS } from './data.js';
import { requireElement } from './dom.js';
import { createCard } from './card.js';
import { ADMIN_DEPENDENCIES, ADMIN_RULES } from './validators.js';
import { formDataToItem, getTodayIsoDate } from './form-data.js';
import {
    clearErrorSummary,
    clearFormErrors,
    isFieldErrorShown,
    isValidatableField,
    readFormValues,
    renderErrorSummary,
    revalidateDependents,
    validateAndDisplayField,
    validateForm,
} from './form-validation.js';

// точка входу сторінки додавання нового пристрою (admin.html)
const form = requireElement('#item-form');
const errorSummary = requireElement('#form-errors');
const previewSection = requireElement('#item-preview');
const previewStatus = requireElement('#item-preview-status');
const previewCardList = requireElement('#preview-card');
const previewJson = requireElement('#preview-json');
const cardTemplate = requireElement('#card-template');

// вимикаємо вбудовані спливні підказки браузера лише за наявності js
form.noValidate = true;

function isChoiceControl(element) {
    return (
        element instanceof HTMLSelectElement
        || (element instanceof HTMLInputElement
            && (element.type === 'radio' || element.type === 'checkbox' || element.type === 'file'))
    );
}

function buildContext() {
    return {
        items: ITEMS,
        currentId: null,
        today: getTodayIsoDate(),
        values: readFormValues(form),
    };
}

// принцип «пізно повідомити, швидко зняти» через делегування на формі
form.addEventListener('focusout', (event) => {
    const field = event.target;
    if (!isValidatableField(field) || isChoiceControl(field)) {
        return;
    }

    const context = buildContext();
    validateAndDisplayField(field, ADMIN_RULES, context);
    revalidateDependents(form, field.name, ADMIN_DEPENDENCIES, ADMIN_RULES, context);
});

form.addEventListener('input', (event) => {
    const field = event.target;
    if (!isValidatableField(field) || isChoiceControl(field)) {
        return;
    }

    const context = buildContext();
    if (isFieldErrorShown(field)) {
        validateAndDisplayField(field, ADMIN_RULES, context);
    }
    revalidateDependents(form, field.name, ADMIN_DEPENDENCIES, ADMIN_RULES, context);
});

form.addEventListener('change', (event) => {
    const field = event.target;
    if (!isValidatableField(field)) {
        return;
    }

    const context = buildContext();
    if (isChoiceControl(field) || isFieldErrorShown(field)) {
        validateAndDisplayField(field, ADMIN_RULES, context);
    }
    revalidateDependents(form, field.name, ADMIN_DEPENDENCIES, ADMIN_RULES, context);
});

form.addEventListener('submit', (event) => {
    event.preventDefault();

    const errors = validateForm(form, ADMIN_RULES, buildContext());
    if (errors.length > 0) {
        previewSection.hidden = true;
        previewStatus.textContent = '';
        renderErrorSummary(errorSummary, errors);
        return;
    }

    clearErrorSummary(errorSummary);

    const newItem = formDataToItem(new FormData(form));
    previewCardList.replaceChildren(createCard(newItem, cardTemplate));
    previewJson.textContent = JSON.stringify(newItem, null, 2);
    previewStatus.textContent = `Позицію «${newItem.title}» перевірено та сформовано для попереднього перегляду.`;
    previewSection.hidden = false;
});

form.addEventListener('reset', () => {
    clearFormErrors(form, errorSummary);
    previewSection.hidden = true;
    previewStatus.textContent = '';
    previewCardList.replaceChildren();
    previewJson.textContent = '';
});