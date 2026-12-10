import { getNativeMessage } from './messages.js';

// перевірка, чи підлягає елемент форми валідації
export function isValidatableField(element) {
    if (
        !(element instanceof HTMLInputElement)
        && !(element instanceof HTMLSelectElement)
        && !(element instanceof HTMLTextAreaElement)
    ) {
        return false;
    }

    if (element.disabled || !element.name) {
        return false;
    }

    const ignoredTypes = ['hidden', 'submit', 'reset', 'button'];
    if (element instanceof HTMLInputElement && ignoredTypes.includes(element.type)) {
        return false;
    }

    return true;
}

// отримання всіх радіокнопок однієї групи в межах форми
function getRadioGroup(field) {
    if (!(field instanceof HTMLInputElement) || field.type !== 'radio' || !field.form) {
        return [];
    }

    return Array.from(field.form.elements).filter(
        (el) => el instanceof HTMLInputElement && el.type === 'radio' && el.name === field.name
    );
}

// пошук контейнера помилки .form__error, пов'язаного з полем або групою через aria-describedby
export function getFieldErrorElement(field) {
    const target = field instanceof HTMLInputElement && field.type === 'radio'
        ? field.closest('fieldset')
        : field;

    if (target === null) {
        return null;
    }

    const describedBy = target.getAttribute('aria-describedby');
    if (describedBy) {
        for (const id of describedBy.split(/\s+/)) {
            const candidate = document.getElementById(id);
            if (candidate !== null && candidate.classList.contains('form__error')) {
                return candidate;
            }
        }
    }

    const container = field.closest('.form__field, fieldset');
    return container ? container.querySelector('.form__error') : null;
}

// перевірка, чи вже показано помилку для цього поля або групи
export function isFieldErrorShown(field) {
    const errorElement = getFieldErrorElement(field);
    return errorElement !== null && errorElement.textContent !== '';
}

// отримання зрозумілої назви поля або групи для зведення помилок
function getFieldLabel(field) {
    if (field instanceof HTMLInputElement && field.type === 'radio') {
        const legend = field.closest('fieldset')?.querySelector('legend');
        return legend ? legend.textContent.trim() : field.name;
    }

    if (field.labels && field.labels.length > 0) {
        return field.labels[0].textContent.trim();
    }

    return field.name;
}

// читання поточних значень полів форми для передавання у контекст залежних правил
export function readFormValues(form) {
    const values = {};
    const formData = new FormData(form);

    for (const [key, value] of formData.entries()) {
        if (typeof value === 'string') {
            values[key] = value;
        }
    }

    return values;
}

// перевірка одного поля або групи перемикачів (спершу вбудовані обмеження, далі власні правила)
export function validateField(field, rules = {}, context = {}) {
    if (field instanceof HTMLInputElement && field.type === 'radio') {
        const group = getRadioGroup(field);
        for (const radio of group) {
            radio.setCustomValidity('');
        }

        const primaryRadio = group[0] ?? field;
        const nativeMessage = getNativeMessage(primaryRadio);
        if (nativeMessage !== '') {
            return nativeMessage;
        }

        const checkedRadio = group.find((radio) => radio.checked);
        const value = checkedRadio ? checkedRadio.value : '';
        const fieldRules = rules[field.name] ?? [];

        for (const rule of fieldRules) {
            const message = rule(value, context);
            if (message !== '') {
                primaryRadio.setCustomValidity(message);
                return message;
            }
        }

        return '';
    }

    field.setCustomValidity('');

    const nativeMessage = getNativeMessage(field);
    if (nativeMessage !== '') {
        return nativeMessage;
    }

    const fieldValue = field instanceof HTMLInputElement && field.type === 'checkbox'
        ? (field.checked ? field.value : '')
        : field.value;

    const fieldRules = rules[field.name] ?? [];
    for (const rule of fieldRules) {
        const message = rule(fieldValue, context);
        if (message !== '') {
            field.setCustomValidity(message);
            return message;
        }
    }

    return '';
}

// доступний показ помилки під полем або групою (textContent + aria-invalid="true")
export function showFieldError(field, message) {
    const errorElement = getFieldErrorElement(field);
    if (errorElement !== null) {
        errorElement.textContent = message;
    }

    if (field instanceof HTMLInputElement && field.type === 'radio') {
        const fieldset = field.closest('fieldset');
        if (fieldset !== null) {
            fieldset.setAttribute('aria-invalid', 'true');
        }
        for (const radio of getRadioGroup(field)) {
            radio.setAttribute('aria-invalid', 'true');
        }
        return;
    }

    field.setAttribute('aria-invalid', 'true');
}

// зняття помилки під полем або групою
export function clearFieldError(field) {
    const errorElement = getFieldErrorElement(field);
    if (errorElement !== null) {
        errorElement.textContent = '';
    }

    if (field instanceof HTMLInputElement && field.type === 'radio') {
        const fieldset = field.closest('fieldset');
        if (fieldset !== null) {
            fieldset.removeAttribute('aria-invalid');
        }
        for (const radio of getRadioGroup(field)) {
            radio.removeAttribute('aria-invalid');
        }
        return;
    }

    field.removeAttribute('aria-invalid');
}

// перевірка поля з оновленням стану помилки в інтерфейсі
export function validateAndDisplayField(field, rules, context) {
    const message = validateField(field, rules, context);

    if (message !== '') {
        showFieldError(field, message);
    } else {
        clearFieldError(field);
    }

    return message;
}

// повторна перевірка залежних полів, якщо на них уже показано помилку
export function revalidateDependents(form, changedFieldName, dependencies, rules, context) {
    const dependentNames = dependencies[changedFieldName] ?? [];

    for (const depName of dependentNames) {
        const depControl = form.elements.namedItem(depName);
        if (depControl instanceof Element && isValidatableField(depControl) && isFieldErrorShown(depControl)) {
            validateAndDisplayField(depControl, rules, context);
        }
    }
}

// приховування та очищення зведення помилок перед формою
export function clearErrorSummary(summaryElement) {
    summaryElement.replaceChildren();
    summaryElement.hidden = true;
}

// виведення зведення помилок із посиланнями на поля та переведенням фокуса
export function renderErrorSummary(summaryElement, errors) {
    if (errors.length === 0) {
        clearErrorSummary(summaryElement);
        return;
    }

    const title = document.createElement('p');
    title.className = 'error-summary__title';

    const strong = document.createElement('strong');
    strong.textContent = `У формі є помилки: ${errors.length}`;
    title.append(strong);

    const list = document.createElement('ul');
    list.className = 'error-summary__list';

    for (const error of errors) {
        const listItem = document.createElement('li');
        const link = document.createElement('a');
        link.className = 'error-summary__link';
        link.href = `#${error.fieldId}`;
        link.textContent = `${error.label}: ${error.message}`;
        listItem.append(link);
        list.append(listItem);
    }

    summaryElement.replaceChildren(title, list);
    summaryElement.hidden = false;
    summaryElement.focus();
}

// повна перевірка всіх полів форми під час спроби надсилання
export function validateForm(form, rules = {}, context = {}) {
    const errors = [];
    const seenRadioGroups = new Set();

    for (const element of Array.from(form.elements)) {
        if (!isValidatableField(element)) {
            continue;
        }

        if (element instanceof HTMLInputElement && element.type === 'radio') {
            if (seenRadioGroups.has(element.name)) {
                continue;
            }
            seenRadioGroups.add(element.name);
        }

        const message = validateAndDisplayField(element, rules, context);
        if (message !== '') {
            errors.push({
                fieldId: element.id,
                name: element.name,
                label: getFieldLabel(element),
                message,
            });
        }
    }

    return errors;
}

// повне очищення всіх помилок і станів setCustomValidity у формі (при скиданні)
export function clearFormErrors(form, summaryElement) {
    for (const element of Array.from(form.elements)) {
        if (!isValidatableField(element)) {
            continue;
        }

        element.setCustomValidity('');
        clearFieldError(element);
    }

    if (summaryElement) {
        clearErrorSummary(summaryElement);
    }
}