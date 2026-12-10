// відкладений виклик функції після паузи у введенні через замикання таймера
export function debounce(callback, delayMs) {
    let timerId = null;

    function debounced(...args) {
        clearTimeout(timerId);
        timerId = setTimeout(() => {
            timerId = null;
            callback(...args);
        }, delayMs);
    }

    // скасування запланованого виклику (наприклад, при submit або reset форми)
    debounced.cancel = () => {
        clearTimeout(timerId);
        timerId = null;
    };

    return debounced;
}