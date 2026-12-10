import { ITEMS } from './data.js';
import { requireElement } from './dom.js';
import { createCard } from './card.js';
import { buildPageTitle, findItemById } from './format.js';
import { ADMIN_DEPENDENCIES, ADMIN_RULES } from './validators.js';
import { fillForm, formDataToItem, getTodayIsoDate } from './form-data.js';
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

// побудова стану «позицію не знайдено» з безпечним виведенням параметра через textContent
function renderEditNotFound(container, requestedId) {
    const section = document.createElement('section');
    section.className = 'content-section content-section--prose';
    section.setAttribute('aria-labelledby', 'not-found-title');

    const title = document.createElement('h1');
    title.id = 'not-found-title';
    title.className = 'page-title';
    title.textContent = 'Позицію не знайдено';

    const message = document.createElement('p');
    if (requestedId) {
        message.textContent = `Пристрій із ідентифікатором «${requestedId}» не знайдено в каталозі. Перевірте посилання або поверніться до списку позицій.`;
    } else {
        message.textContent = 'Ідентифікатор пристрою для редагування не вказано в адресі сторінки.';
    }

    const backParagraph = document.createElement('p');
    const backLink = document.createElement('a');
    backLink.href = 'admin.html';
    backLink.textContent = '← Повернутися до адміністрування';
    backParagraph.append(backLink);

    section.append(title, message, backParagraph);
    container.replaceChildren(section);
}

function isChoiceControl(element) {
    return (
        element instanceof HTMLSelectElement
        || (element instanceof HTMLInputElement
            && (element.type === 'radio' || element.type === 'checkbox' || element.type === 'file'))
    );
}

// точка входу сторінки редагування пристрою (admin-edit.html)
const breadcrumbCurrent = requireElement('#breadcrumb-current');
const notFoundContainer = requireElement('#edit-not-found');
const editContent = requireElement('#edit-content');
const editTitle = requireElement('#edit-title');
const imageHint = requireElement('#item-image-hint');
const form = requireElement('#item-form');
const errorSummary = requireElement('#form-errors');
const previewSection = requireElement('#item-preview');
const previewStatus = requireElement('#item-preview-status');
const previewCardList = requireElement('#preview-card');
const previewJson = requireElement('#preview-json');
const cardTemplate = requireElement('#card-template');

const params = new URLSearchParams(window.location.search);
const itemId = params.get('id');
const currentItem = findItemById(ITEMS, itemId);

if (currentItem === null) {
    document.title = buildPageTitle('Позицію не знайдено');
    breadcrumbCurrent.textContent = 'Позицію не знайдено';
    editContent.hidden = true;
    renderEditNotFound(notFoundContainer, itemId);
    notFoundContainer.hidden = false;
} else {
    const headingText = `Редагування: ${currentItem.title}`;
    document.title = buildPageTitle(headingText);
    breadcrumbCurrent.textContent = headingText;
    editTitle.textContent = headingText;
    imageHint.textContent = `Поточний файл: ${currentItem.image}. Оберіть файл JPEG, WebP або PNG лише якщо потрібно замінити зображення.`;

    form.noValidate = true;
    fillForm(form, currentItem);

    const buildContext = () => ({
        items: ITEMS,
        currentId: currentItem.id,
        today: getTodayIsoDate(),
        values: readFormValues(form),
    });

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

        const updatedItem = formDataToItem(new FormData(form), {
            existingItem: currentItem,
        });

        previewCardList.replaceChildren(createCard(updatedItem, cardTemplate));
        previewJson.textContent = JSON.stringify(updatedItem, null, 2);
        previewStatus.textContent = `Зміни для «${updatedItem.title}» перевірено та відображено в попередньому перегляді.`;
        previewSection.hidden = false;
    });

    // кнопка «Скасувати зміни» повертає форму до вихідних даних позиції
    form.addEventListener('reset', (event) => {
        event.preventDefault();
        fillForm(form, currentItem);
        clearFormErrors(form, errorSummary);
        previewSection.hidden = true;
        previewStatus.textContent = '';
        previewCardList.replaceChildren();
        previewJson.textContent = '';
    });
}