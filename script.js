let currentOffset = 0;
let lastTap = 0;
let isResetting = false;

let config = JSON.parse(localStorage.getItem('clockConfig')) || {
    font: "'Roboto Mono', monospace",
    sizeMultiplier: 0.2,
    top: '50%',
    left: '50%',
    bg: null,
    bold: false,
    resetMode: 'instant',
    format: '24' // Valor por defecto
};

document.addEventListener('DOMContentLoaded', () => {
    generateGrid();
    initPreviewLogic();
    setupResetAction(); 
    updateTime();
    setInterval(updateTime, 1000);
});

function generateGrid() {
    const container = document.getElementById('grid-container');
    container.innerHTML = ""; // Limpiar antes de generar

    // Define aquí los minutos exactos que quieres para cada botón
    const misMinutos = [1,2,3,4,5,6,7,8,9]; 

    misMinutos.forEach((minutos) => {
        const cell = document.createElement('div');
        cell.className = 'grid-cell';
        cell.innerText = `+${minutos}`; // O déjalo vacío '' para total discreción
        cell.onclick = () => openClock(minutos);
        container.appendChild(cell);
    });
}

function updateTime() {
    const now = new Date();
    now.setMinutes(now.getMinutes() + currentOffset);
    
    let hours = now.getHours();
    let minutes = String(now.getMinutes()).padStart(2, '0');
    let ampm = '';

    if (config.format === '12') {
        ampm = hours >= 12 ? ' PM' : ' AM';
        hours = hours % 12;
        hours = hours ? hours : 12; // La hora 0 se convierte en 12
    }

    const hoursStr = String(hours).padStart(2, '0');
    const timeStr = `${hoursStr}:${minutes}${ampm}`;
    
    document.getElementById('clock-display').innerText = timeStr;
    document.getElementById('preview-clock').innerText = timeStr;
}

function showView(viewId) {
    document.querySelectorAll('.view').forEach(v => v.classList.add('hidden'));
    document.getElementById(viewId).classList.remove('hidden');
    if (viewId === 'config-view') loadConfigInputs();
}

function openClock(offset) {
    currentOffset = offset;
    isResetting = false;
    showView('black-out');
}

function revealClock() {
    applyFinalStyles();
    showView('clock-view');
}

function setupResetAction() {
    const clockView = document.getElementById('clock-view');
    const handleTap = () => {
        if (isResetting) return;
        const now = new Date().getTime();
        const timesince = now - lastTap;
        if ((timesince < 300) && (timesince > 0)) {
            if (config.resetMode === 'slow') {
                animateReset();
            } else {
                currentOffset = 0;
                updateTime();
            }
        }
        lastTap = now;
    };
    clockView.addEventListener('touchstart', handleTap);
    clockView.addEventListener('mousedown', handleTap);
}

function animateReset() {
    if (currentOffset === 0) return;
    isResetting = true;
    
    const delayInicial = 2000; // ajuste de delay inicial antes de empezar a retroceder

    setTimeout(() => {
        const step = () => {
            if (currentOffset > 0) {
                currentOffset--;
                updateTime();
                setTimeout(step, 900); //Velocidad de retroceso
            } else {
                isResetting = false;
            }
        };
        step();
    }, delayInicial);
}

function initPreviewLogic() {
    const pc = document.getElementById('preview-clock');
    const previewArea = document.getElementById('previewArea');
    const fontS = document.getElementById('font-select');
    const sizeR = document.getElementById('size-range');
    const boldC = document.getElementById('bold-check');
    const modeS = document.getElementById('reset-mode');
    const formatS = document.getElementById('hour-format');

    const updateLive = () => {
        const multiplier = sizeR.value / 100;
        pc.style.fontFamily = fontS.value;
        pc.style.fontSize = (previewArea.offsetWidth * multiplier) + "px";
        pc.style.fontWeight = boldC.checked ? "700" : "400";
        
        config.font = fontS.value;
        config.sizeMultiplier = multiplier;
        config.bold = boldC.checked;
        config.resetMode = modeS.value;
        config.format = formatS.value;
        updateTime();
    };

    fontS.onchange = updateLive;
    sizeR.oninput = updateLive;
    boldC.onchange = updateLive;
    modeS.onchange = updateLive;
    formatS.onchange = updateLive;
    setupDraggable(pc);
}

function loadConfigInputs() {
    const pc = document.getElementById('preview-clock');
    const previewArea = document.getElementById('previewArea');
    
    document.getElementById('font-select').value = config.font;
    document.getElementById('size-range').value = config.sizeMultiplier * 100;
    document.getElementById('bold-check').checked = config.bold;
    document.getElementById('reset-mode').value = config.resetMode;
    document.getElementById('hour-format').value = config.format || '24';
    
    pc.style.left = config.left;
    pc.style.top = config.top;
    pc.style.fontFamily = config.font;
    pc.style.fontSize = (previewArea.offsetWidth * config.sizeMultiplier) + "px";
    pc.style.fontWeight = config.bold ? "700" : "400";
    if (config.bg) previewArea.style.backgroundImage = `url(${config.bg})`;
}

function setupDraggable(el) {
    let active = false;
    const move = (e) => {
        if (!active) return;
        const pos = e.type.includes('touch') ? e.touches[0] : e;
        const parent = el.parentElement.getBoundingClientRect();
        let x = ((pos.clientX - parent.left) / parent.width) * 100;
        let y = ((pos.clientY - parent.top) / parent.height) * 100;
        config.left = Math.max(0, Math.min(100, x)) + "%";
        config.top = Math.max(0, Math.min(100, y)) + "%";
        el.style.left = config.left;
        el.style.top = config.top;
    };
    el.addEventListener('mousedown', () => active = true);
    el.addEventListener('touchstart', () => active = true);
    window.addEventListener('mouseup', () => active = false);
    window.addEventListener('touchend', () => active = false);
    window.addEventListener('mousemove', move);
    window.addEventListener('touchmove', move, { passive: false });
}

function applyFinalStyles() {
    const display = document.getElementById('clock-display');
    const view = document.getElementById('clock-view');
    display.style.fontFamily = config.font;
    display.style.fontSize = (window.innerWidth * config.sizeMultiplier) + "px";
    display.style.fontWeight = config.bold ? "700" : "400";
    display.style.left = config.left;
    display.style.top = config.top;
    if (config.bg) {
        view.style.backgroundImage = `url(${config.bg})`;
        view.style.backgroundSize = "cover";
    }
}

function saveConfig() {
    localStorage.setItem('clockConfig', JSON.stringify(config));
    showView('main-menu');
}

document.getElementById('bg-input').onchange = (e) => {
    const reader = new FileReader();
    reader.onload = () => {
        config.bg = reader.result;
        document.getElementById('previewArea').style.backgroundImage = `url(${config.bg})`;
    };
    reader.readAsDataURL(e.target.files[0]);
};