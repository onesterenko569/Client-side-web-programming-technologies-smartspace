import { requireElement } from './dom.js';
import { REVIEW_DEPENDENCIES, REVIEW_RULES } from './validators.js';
import { formDataToReview } from './form-data.js';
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

// точка входу форми відгуку відвідувача на сторінці деталей (details.html)
const form = requireElement('#review-form');
const errorSummary = requireElement('#review-errors');
const statusMessage = requireElement('#review-status');
const itemIdInput = requireElement('#review-item-id');

form.noValidate = true;

function isChoiceControl(element) {
    return (
        element instanceof HTMLSelectElement
        || (element instanceof HTMLInputElement
            && (element.type === 'radio' || element.type === 'checkbox'))
    );
}

function buildContext() {
    return {
        values: readFormValues(form),
    };
}

form.addEventListener('focusout', (event) => {
    const field = event.target;
    if (!isValidatableField(field) || isChoiceControl(field)) {
        return;
    }

    const context = buildContext();
    validateAndDisplayField(field, REVIEW_RULES, context);
    revalidateDependents(form, field.name, REVIEW_DEPENDENCIES, REVIEW_RULES, context);
});

form.addEventListener('input', (event) => {
    const field = event.target;
    if (!isValidatableField(field) || isChoiceControl(field)) {
        return;
    }

    const context = buildContext();
    if (isFieldErrorShown(field)) {
        validateAndDisplayField(field, REVIEW_RULES, context);
    }
    revalidateDependents(form, field.name, REVIEW_DEPENDENCIES, REVIEW_RULES, context);
});

form.addEventListener('change', (event) => {
    const field = event.target;
    if (!isValidatableField(field)) {
        return;
    }

    const context = buildContext();
    if (isChoiceControl(field) || isFieldErrorShown(field)) {
        validateAndDisplayField(field, REVIEW_RULES, context);
    }
    revalidateDependents(form, field.name, REVIEW_DEPENDENCIES, REVIEW_RULES, context);
});

form.addEventListener('submit', (event) => {
    event.preventDefault();

    const errors = validateForm(form, REVIEW_RULES, buildContext());
    if (errors.length > 0) {
        statusMessage.textContent = '';
        renderErrorSummary(errorSummary, errors);
        return;
    }

    clearErrorSummary(errorSummary);

    const review = formDataToReview(new FormData(form));
    const preservedItemId = itemIdInput.value;

    form.reset();
    itemIdInput.value = preservedItemId;
    clearFormErrors(form, errorSummary);

    statusMessage.textContent = `Дякуємо, ${review.authorName}! Ваш відгук з оцінкою ${review.rating} із 5 успішно прийнято.`;
});

form.addEventListener('reset', () => {
    clearFormErrors(form, errorSummary);
});