// color picker
let selectedColor = '#33ccff';
const pickr =  Pickr.create({
    el: '#color-picker',
    theme: 'classic',
    default: '#33ccff',
    components: {
      preview: true,
      opacity: false,
      hue: true,
      interaction: {
        hex: false,
        input: true,
        save: true
      }
    }
});

function rgbToHex(rgb) {
    const result = rgb.match(/\d+/g).map(x => parseInt(x).toString(16).padStart(2, '0'));
    return `#${result.join('')}`;
}

// palette
const palette = document.getElementById('palette');
let recentColors = ['#ccc', '#ddd', '#eee'];
const fixedColors = ['#000', '#fff'];

function updatePalette(newColor) {
    if (recentColors.includes(newColor) || fixedColors.includes(newColor)) return;

    recentColors.unshift(newColor);
    if (recentColors.length > 3) {
        recentColors.pop();
    }

    const allColors = [...recentColors, ...fixedColors];
    const swatches = palette.querySelectorAll('.swatch');
    swatches.forEach((swatch, index) => {
        swatch.style.backgroundColor = allColors[index] || '#fff';
    });
}

// remove palette active
function clearSwatchActive() {
    document.querySelectorAll('.swatch.active').forEach(s => s.classList.remove('active'));
}

palette.addEventListener('click', (e) => {
    if (e.target.classList.contains('swatch')) {
        selectedColor = rgbToHex(getComputedStyle(e.target).backgroundColor);
    }
    clearSwatchActive();
    e.target.classList.add('active');
});

pickr.on('save', (color) => {
    selectedColor = color.toHEXA().toString();
    updatePalette(selectedColor);
    clearSwatchActive();
    pickr.hide();
});

// dropper
const eyedropperBtn = document.getElementById('dropper-btn');

if (window.EyeDropper) {
    eyedropperBtn.addEventListener('click', () => {
        const eyedropper = new EyeDropper();
        eyedropperBtn.classList.add('active');

        setTimeout(() => {
            eyedropper.open().then(result => {
                selectedColor = result.sRGBHex;
                pickr.setColor(selectedColor);
                updatePalette(selectedColor);
                clearSwatchActive();
                eyedropperBtn.classList.remove('active');
            });
        }, 50);  
    });
} else {
    eyedropperBtn.disabled = true;
    eyedropperBtn.title = 'Eyedropper not supported in this browser';
}

// erase button
const eraserBtn = document.getElementById('eraser-btn');
let erasing = false;

eraserBtn.addEventListener('click', () => {
    erasing = !erasing;
    eraserBtn.classList.toggle('active');
});

// clear button
const clearBtn = document.getElementById('clear-btn');

clearBtn.addEventListener('click', () => {
    document.querySelectorAll('.cell').forEach(cell => {
        cell.style.backgroundColor = 'transparent';
    });
});

// toggle grid
let bordersOn = true;
const toggleBorders = document.getElementById('toggle-borders');

toggleBorders.addEventListener('click', () => {
    bordersOn = !bordersOn;
    toggleBorders.classList.toggle('active');

    document.querySelectorAll('.cell').forEach(cell => {
        cell.style.border = bordersOn ? '0.5px solid #eee' : 'none';
    });
});

// grid
let isMouseDown = false;
document.addEventListener('mousedown', () => isMouseDown = true);
document.addEventListener('mouseup', () => isMouseDown = false);
const gridContainer = document.getElementById('grid-container');

function colorCell(cell, erase = erasing) {
    cell.style.backgroundColor = erase ? 'transparent' : selectedColor;

    if (!bordersOn) {
        cell.style.border = 'none';
    }
}

function createGrid(size) {
    gridContainer.innerHTML = '';
    gridContainer.style.gridTemplateColumns = `repeat(${size}, 20px)`;
    gridContainer.style.gridTemplateRows = `repeat(${size}, 20px)`;

    for (let i = 0; i < size * size; i++) {
        const cell = document.createElement('div');
        cell.classList.add('cell');
        cell.style.border = bordersOn ? '0.5px solid #eee' : 'none';
        cell.addEventListener('dragstart', e => e.preventDefault());

        cell.addEventListener('mousedown', (e) => {
            e.preventDefault();
            const erase = e.button === 2 || erasing;
            colorCell(cell, erase);
        });

        cell.addEventListener('mouseover', (e) => {
            if (isMouseDown) {
                const erase = e.buttons === 2 || erasing;
                colorCell(cell, erase);
            }
        });

        gridContainer.appendChild(cell);
    }
}

gridContainer.addEventListener('contextmenu', (e) => {
    e.preventDefault();
});

// transparent background
const transparent = document.getElementById('transparent');
    transparent.addEventListener('click', () => {
    transparent.classList.toggle('active');

    const useTransparent = transparent.classList.contains('active');
    if (useTransparent) {
        gridContainer.style.backgroundImage = `
            repeating-conic-gradient(
                #ccc 0% 25%,
                #999 0% 50%
            )`;
        gridContainer.style.backgroundSize = '40px 40px';
    } else {
        gridContainer.style.backgroundImage = 'none';
    }
    
});

// export
const exportBtn = document.getElementById('export-png');

exportBtn.addEventListener('click', () => {
    const gridSize = 16;
    const scale = parseInt(document.getElementById('export-scale').value);

    const canvas = document.createElement('canvas');
    canvas.width = gridSize * scale;
    canvas.height = gridSize * scale;
    const ctx = canvas.getContext('2d');

    const useTransparent = transparent.classList.contains('active');
    if (!useTransparent) {
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    const cells = document.querySelectorAll('.cell');

    cells.forEach((cell, index) => {
        const color = window.getComputedStyle(cell).backgroundColor;
        if (color === 'rgba(0, 0, 0, 0)' || color === 'transparent') return;
        const x = (index % gridSize) * scale;
        const y = Math.floor(index / gridSize) * scale;
        ctx.fillStyle = color;
        ctx.fillRect(x, y, scale, scale);
    });

    const link = document.createElement('a');
    link.download = `pixel-art-${canvas.width}x${canvas.height}.png`;
    link.href = canvas.toDataURL();
    link.click();
});

createGrid(16);

// Clear Form Input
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