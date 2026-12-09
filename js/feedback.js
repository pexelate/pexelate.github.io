const $ = selector => document.querySelector(selector);

const clearInput = () => {
    const name = $('#name');
    const email = $('#email');
    const message = $('#message');

    [name, email, message].forEach(input => {
        if (input) input.value = "";
    });
}

document.addEventListener("DOMContentLoaded", clearInput);
window.addEventListener('pageshow', clearInput);