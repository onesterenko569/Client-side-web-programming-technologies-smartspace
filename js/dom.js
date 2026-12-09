// пошук обов'язкового елемента в dom із зрозумілою помилкою
export function requireElement(selector, root = document) {
    const element = root.querySelector(selector);

    if (element === null) {
        throw new Error(`Required element not found: ${selector}`);
    }

    return element;
}