const imageUpload = document.getElementById('image-upload');
const canvas = document.getElementById('main-canvas');
const ctx = canvas.getContext('2d');
const uploadContainer = document.getElementById('upload-container');
const colorPicker = document.getElementById('primary-color');

const brushToolBtn = document.getElementById('brush-tool-btn');
const eraserToolBtn = document.getElementById('eraser-tool-btn');
const eyeDropperBtn = document.getElementById('eye-dropper-btn');
const fillToolBtn = document.getElementById('fill-tool-btn');
const textToolBtn = document.getElementById('text-tool-btn');
const cropToolBtn = document.getElementById('crop-tool-btn'); 
const selectToolBtn = document.getElementById('select-tool-btn');

const brushSettings = document.getElementById('brush-settings');
const closeBrushSettings = document.getElementById('close-brush-settings');
const brushSizeInput = document.getElementById('brush-size');
const brushOpacityInput = document.getElementById('brush-opacity');
const sizeVal = document.getElementById('size-val');
const opacityVal = document.getElementById('opacity-val');
const typeBtns = document.querySelectorAll('.type-btn');
const brushCursor = document.getElementById('brush-cursor');

const textSettings = document.getElementById('text-settings');
const closeTextSettings = document.getElementById('close-text-settings');
const textSizeInput = document.getElementById('text-size');
const textSizeVal = document.getElementById('text-size-val');
const textCursor = document.getElementById('text-cursor');
const cropBox = document.getElementById('crop-box');
const selectBox = document.getElementById('select-box');

const brightnessInput = document.getElementById('brightness');
const contrastInput = document.getElementById('contrast');
const saturationInput = document.getElementById('saturation');
const blurInput = document.getElementById('blur');
const grayscaleInput = document.getElementById('grayscale');

const brightVal = document.getElementById('bright-val');
const contrastVal = document.getElementById('contrast-val');
const satVal = document.getElementById('sat-val');
const blurVal = document.getElementById('blur-val');
const grayVal = document.getElementById('gray-val');

const resetFiltersBtn = document.getElementById('reset-filters');

const undoBtn = document.getElementById('undo-btn');
const redoBtn = document.getElementById('redo-btn');
const downloadBtn = document.getElementById('download-btn');

let undoStack = [];
let redoStack = [];

let currentTool = 'brush'; 
let isDrawing = false; 
let isCropping = false;
let cropStartX = 0;
let cropStartY = 0;

let brushSize = parseInt(brushSizeInput.value);
let brushOpacity = parseInt(brushOpacityInput.value) / 100;
let brushType = 'hard';
let textSize = parseInt(textSizeInput.value);

function saveState() {
    undoStack.push(canvas.toDataURL()); 
    redoStack = []; 
}

function restoreState(dataUrl) {
    const img = new Image();
    img.onload = function() {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
    };
    img.src = dataUrl;
}

undoBtn.addEventListener('click', () => {
    if (undoStack.length > 1) {
        let currentState = undoStack.pop(); 
        redoStack.push(currentState); 
        let previousState = undoStack[undoStack.length - 1]; 
        restoreState(previousState); 
    }
});

redoBtn.addEventListener('click', () => {
    if (redoStack.length > 0) {
        let nextState = redoStack.pop(); 
        undoStack.push(nextState); 
        restoreState(nextState); 
    }
});

imageUpload.addEventListener('change', function(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const img = new Image();
            img.onload = function() {
                canvas.width = img.width;
                canvas.height = img.height;
                ctx.drawImage(img, 0, 0);
                saveState(); 
                uploadContainer.style.display = 'none';
                canvas.style.display = 'block';
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    }
});

canvas.addEventListener('mousedown', function(e) {
    if (currentTool === 'crop') {
        isCropping = true;
        cropStartX = e.clientX;
        cropStartY = e.clientY;
        cropBox.style.display = 'block';
        cropBox.style.left = cropStartX + 'px';
        cropBox.style.top = cropStartY + 'px';
        cropBox.style.width = '0px';
        cropBox.style.height = '0px';
        return;
    }

    if (currentTool !== 'brush' && currentTool !== 'eraser') return;
    isDrawing = true;
    ctx.beginPath();
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (canvas.height / rect.height);
    ctx.moveTo(x, y);
});

window.addEventListener('mousemove', function(e) {
    if (currentTool === 'crop' && isCropping) {
        const currentX = e.clientX;
        const currentY = e.clientY;
        const width = Math.abs(currentX - cropStartX);
        const height = Math.abs(currentY - cropStartY);
        const left = Math.min(currentX, cropStartX);
        const top = Math.min(currentY, cropStartY);

        cropBox.style.left = left + 'px';
        cropBox.style.top = top + 'px';
        cropBox.style.width = width + 'px';
        cropBox.style.height = height + 'px';
        return;
    }

    if (e.target === canvas && isDrawing && (currentTool === 'brush' || currentTool === 'eraser')) {
        const rect = canvas.getBoundingClientRect();
        const x = (e.clientX - rect.left) * (canvas.width / rect.width);
        const y = (e.clientY - rect.top) * (canvas.height / rect.height);
        ctx.lineTo(x, y);
        
        if (currentTool === 'eraser') {
            ctx.globalCompositeOperation = 'destination-out'; 
            ctx.lineWidth = brushSize; 
            ctx.shadowBlur = 0; 
            ctx.globalAlpha = 1; 
        } else {
            ctx.globalCompositeOperation = 'source-over'; 
            ctx.strokeStyle = colorPicker.value;
            ctx.lineWidth = brushSize;
            ctx.globalAlpha = brushOpacity;
            
            if (brushType === 'soft') {
                ctx.shadowBlur = brushSize;
                ctx.shadowColor = colorPicker.value;
            } else {
                ctx.shadowBlur = 0;
            }
        }
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();
    }
});

window.addEventListener('mouseup', function(e) {
    if (currentTool === 'crop' && isCropping) {
        isCropping = false;
        cropBox.style.display = 'none';

        const endX = e.clientX;
        const endY = e.clientY;
        const screenLeft = Math.min(cropStartX, endX);
        const screenTop = Math.min(cropStartY, endY);
        const screenWidth = Math.abs(endX - cropStartX);
        const screenHeight = Math.abs(endY - cropStartY);

        if (screenWidth < 10 || screenHeight < 10) return; 

        const rect = canvas.getBoundingClientRect();
        let startX = Math.floor((screenLeft - rect.left) * (canvas.width / rect.width));
        let startY = Math.floor((screenTop - rect.top) * (canvas.height / rect.height));
        let width = Math.floor(screenWidth * (canvas.width / rect.width));
        let height = Math.floor(screenHeight * (canvas.height / rect.height));

        if (startX < 0) { width += startX; startX = 0; }
        if (startY < 0) { height += startY; startY = 0; }
        if (startX + width > canvas.width) width = canvas.width - startX;
        if (startY + height > canvas.height) height = canvas.height - startY;

        if (width > 0 && height > 0) {
            const croppedData = ctx.getImageData(startX, startY, width, height);
            canvas.width = width;
            canvas.height = height;
            ctx.putImageData(croppedData, 0, 0);
            saveState(); 
        }
        return;
    }

    if (isDrawing) {
        isDrawing = false;
        ctx.beginPath(); 
        saveState(); 
    }
});

canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = Math.floor((e.clientX - rect.left) * (canvas.width / rect.width));
    const y = Math.floor((e.clientY - rect.top) * (canvas.height / rect.height));

    if (currentTool === 'eye-dropper') {
        const pixelData = ctx.getImageData(x, y, 1, 1).data;
        colorPicker.value = rgbToHex(pixelData[0], pixelData[1], pixelData[2]);
        currentTool = 'brush'; 
    } 
    else if (currentTool === 'fill') {
        const targetColor = ctx.getImageData(x, y, 1, 1).data;
        const fillColor = hexToRgbaArray(colorPicker.value, brushOpacity);
        floodFill(x, y, targetColor, fillColor);
        saveState(); 
    }
    else if (currentTool === 'text') {
        const text = prompt('Introdu textul aici:');
        if (text) {
            ctx.globalCompositeOperation = 'source-over';
            ctx.globalAlpha = brushOpacity;
            ctx.font = `${textSize}px Arial`; 
            ctx.fillStyle = colorPicker.value;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(text, x, y);
            saveState(); 
        }
    }
});

brushToolBtn.addEventListener('click', () => {
    currentTool = 'brush';
    brushSettings.style.display = 'flex';
    textSettings.style.display = 'none';
});
eraserToolBtn.addEventListener('click', () => {
    currentTool = 'eraser';
    brushSettings.style.display = 'none';
    textSettings.style.display = 'none';
});
eyeDropperBtn.addEventListener('click', () => {
    currentTool = 'eye-dropper';
    brushSettings.style.display = 'none';
    textSettings.style.display = 'none';
});
fillToolBtn.addEventListener('click', () => {
    currentTool = 'fill';
    brushSettings.style.display = 'none';
    textSettings.style.display = 'none';
});
textToolBtn.addEventListener('click', () => {
    currentTool = 'text';
    brushSettings.style.display = 'none';
    textSettings.style.display = 'flex';
});
cropToolBtn.addEventListener('click', () => {
    currentTool = 'crop';
    brushSettings.style.display = 'none';
    textSettings.style.display = 'none';
});

closeBrushSettings.addEventListener('click', () => {
    brushSettings.style.display = 'none';
});
brushSizeInput.addEventListener('input', (e) => {
    brushSize = parseInt(e.target.value);
    sizeVal.textContent = brushSize;
    updateCursorSize();
});
brushOpacityInput.addEventListener('input', (e) => {
    brushOpacity = parseInt(e.target.value) / 100;
    opacityVal.textContent = e.target.value;
});
typeBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        typeBtns.forEach(b => b.classList.remove('active')); 
        e.target.classList.add('active'); 
        brushType = e.target.getAttribute('data-type');
    });
});

closeTextSettings.addEventListener('click', () => {
    textSettings.style.display = 'none';
});
textSizeInput.addEventListener('input', (e) => {
    textSize = parseInt(e.target.value);
    textSizeVal.textContent = textSize;
    updateCursorSize();
});

function updateCursorSize() {
    brushCursor.style.width = brushSize + 'px';
    brushCursor.style.height = brushSize + 'px';
    textCursor.style.height = textSize + 'px';
}
updateCursorSize();

document.addEventListener('mousemove', (e) => {
    if (e.target === canvas) {
        const rect = canvas.getBoundingClientRect();
        const scale = rect.width / canvas.width;

        if (currentTool === 'brush' || currentTool === 'eraser') {
            brushCursor.style.display = 'block';
            textCursor.style.display = 'none';
            brushCursor.style.left = e.clientX + 'px';
            brushCursor.style.top = e.clientY + 'px';
            brushCursor.style.width = (brushSize * scale) + 'px';
            brushCursor.style.height = (brushSize * scale) + 'px';
            
            canvas.style.cursor = 'none';
        } 
        else if (currentTool === 'text') {
            textCursor.style.display = 'block';
            brushCursor.style.display = 'none';
            textCursor.style.left = e.clientX + 'px';
            textCursor.style.top = e.clientY + 'px';
            textCursor.style.height = (textSize * scale) + 'px';
            
            canvas.style.cursor = 'none';
        }
        else {
            brushCursor.style.display = 'none';
            textCursor.style.display = 'none';
            canvas.style.cursor = 'crosshair';
        }
    } else {
        brushCursor.style.display = 'none';
        textCursor.style.display = 'none';
        canvas.style.cursor = 'default';
    }
});

const popupHeader = brushSettings.querySelector('h4');
let isDraggingPopup = false;
let popupOffsetX = 0;
let popupOffsetY = 0;

popupHeader.addEventListener('mousedown', (e) => {
    isDraggingPopup = true;
    const rect = brushSettings.getBoundingClientRect();
    popupOffsetX = e.clientX - rect.left;
    popupOffsetY = e.clientY - rect.top;
});
document.addEventListener('mousemove', (e) => {
    if (!isDraggingPopup) return;
    brushSettings.style.left = (e.clientX - popupOffsetX) + 'px';
    brushSettings.style.top = (e.clientY - popupOffsetY) + 'px';
});
document.addEventListener('mouseup', () => {
    isDraggingPopup = false;
});

const textPopupHeader = textSettings.querySelector('h4');
let isDraggingTextPopup = false;
let textPopupOffsetX = 0;
let textPopupOffsetY = 0;

textPopupHeader.addEventListener('mousedown', (e) => {
    isDraggingTextPopup = true;
    const rect = textSettings.getBoundingClientRect();
    textPopupOffsetX = e.clientX - rect.left;
    textPopupOffsetY = e.clientY - rect.top;
});
document.addEventListener('mousemove', (e) => {
    if (!isDraggingTextPopup) return;
    textSettings.style.left = (e.clientX - textPopupOffsetX) + 'px';
    textSettings.style.top = (e.clientY - textPopupOffsetY) + 'px';
});
document.addEventListener('mouseup', () => {
    isDraggingTextPopup = false;
});

function applyImageFilters() {
    const bright = brightnessInput.value;
    const contrast = contrastInput.value;
    const sat = saturationInput.value;
    const blur = blurInput.value;
    const gray = grayscaleInput.value;

    brightVal.textContent = bright;
    contrastVal.textContent = contrast;
    satVal.textContent = sat;
    blurVal.textContent = blur;
    grayVal.textContent = gray;

    canvas.style.filter = `brightness(${bright}%) contrast(${contrast}%) saturate(${sat}%) blur(${blur}px) grayscale(${gray}%)`;
}

[brightnessInput, contrastInput, saturationInput, blurInput, grayscaleInput].forEach(slider => {
    slider.addEventListener('input', applyImageFilters);
});

resetFiltersBtn.addEventListener('click', () => {
    brightnessInput.value = 100;
    contrastInput.value = 100;
    saturationInput.value = 100;
    blurInput.value = 0;
    grayscaleInput.value = 0;
    applyImageFilters();
});

downloadBtn.addEventListener('click', () => {
    const blankCanvas = document.createElement('canvas');
    blankCanvas.width = canvas.width;
    blankCanvas.height = canvas.height;
    
    if (canvas.toDataURL() === blankCanvas.toDataURL()) {
        alert('Pânza este goală! Încarcă o imagine sau desenează ceva înainte de a salva.');
        return; 
    }

    const tempCanvas = document.createElement('canvas');
    const tempCtx = tempCanvas.getContext('2d');
    
    tempCanvas.width = canvas.width;
    tempCanvas.height = canvas.height;
    
    tempCtx.filter = canvas.style.filter !== '' ? canvas.style.filter : 'none';
    tempCtx.drawImage(canvas, 0, 0);
    
    const link = document.createElement('a');
    link.download = 'imagine-editata.png'; 
    link.href = tempCanvas.toDataURL('image/png'); 
    link.click();
});

function rgbToHex(r, g, b) {
    return "#" + [r, g, b].map(x => {
        const hex = x.toString(16);
        return hex.length === 1 ? '0' + hex : hex;
    }).join('');
}

function hexToRgbaArray(hex, opacity) {
    const bigint = parseInt(hex.slice(1), 16);
    const r = (bigint >> 16) & 255;
    const g = (bigint >> 8) & 255;
    const b = bigint & 255;
    const a = Math.round(opacity * 255);
    return [r, g, b, a];
}

function floodFill(startX, startY, targetColor, fillColor) {
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    const width = canvas.width;
    const height = canvas.height;
    
    if (targetColor[0] === fillColor[0] && targetColor[1] === fillColor[1] && 
        targetColor[2] === fillColor[2] && targetColor[3] === fillColor[3]) {
        return;
    }

    function colorsMatch(index) {
        return data[index] === targetColor[0] &&
               data[index + 1] === targetColor[1] &&
               data[index + 2] === targetColor[2] &&
               data[index + 3] === targetColor[3];
    }

    function colorPixel(index) {
        data[index] = fillColor[0];
        data[index + 1] = fillColor[1];
        data[index + 2] = fillColor[2];
        data[index + 3] = fillColor[3];
    }
    
    const pixelStack = [[startX, startY]];

    while (pixelStack.length > 0) {
        const newPos = pixelStack.pop();
        const x = newPos[0];
        let y = newPos[1];
        let index = (y * width + x) * 4;
        
        while (y >= 0 && colorsMatch(index)) {
            y--;
            index -= width * 4;
        }

        y++;
        index += width * 4;

        let reachLeft = false;
        let reachRight = false;

        while (y < height && colorsMatch(index)) {
            colorPixel(index);

            if (x > 0) {
                if (colorsMatch(index - 4)) {
                    if (!reachLeft) {
                        pixelStack.push([x - 1, y]);
                        reachLeft = true;
                    }
                } else if (reachLeft) { reachLeft = false; }
            }
            if (x < width - 1) {
                if (colorsMatch(index + 4)) {
                    if (!reachRight) {
                        pixelStack.push([x + 1, y]);
                        reachRight = true;
                    }
                } else if (reachRight) { reachRight = false; }
            }

            y++;
            index += width * 4;
        }
    }
    ctx.putImageData(imageData, 0, 0);
}


let isSelecting = false;
let selStartX = 0;
let selStartY = 0;
let selectionRect = null;

canvas.addEventListener('mousedown', function(e) {
    if (currentTool === 'select') {
        isSelecting = true;
        selStartX = e.clientX;
        selStartY = e.clientY;
        
        selectBox.style.display = 'block';
        selectBox.style.left = selStartX + 'px';
        selectBox.style.top = selStartY + 'px';
        selectBox.style.width = '0px';
        selectBox.style.height = '0px';
        selectionRect = null;
        return;
    }
});

window.addEventListener('mousemove', function(e) {
    if (currentTool === 'select' && isSelecting) {
        const currentX = e.clientX;
        const currentY = e.clientY;
        
        const width = Math.abs(currentX - selStartX);
        const height = Math.abs(currentY - selStartY);
        const left = Math.min(currentX, selStartX);
        const top = Math.min(currentY, selStartY);

        selectBox.style.left = left + 'px';
        selectBox.style.top = top + 'px';
        selectBox.style.width = width + 'px';
        selectBox.style.height = height + 'px';
        return;
    }
});

window.addEventListener('mouseup', function(e) {
    if (currentTool === 'select' && isSelecting) {
        isSelecting = false;

        const endX = e.clientX;
        const endY = e.clientY;
        const screenLeft = Math.min(selStartX, endX);
        const screenTop = Math.min(selStartY, endY);
        const screenWidth = Math.abs(endX - selStartX);
        const screenHeight = Math.abs(endY - selStartY);

        if (screenWidth > 5 && screenHeight > 5) {
            const rect = canvas.getBoundingClientRect();
            
            let startX = Math.floor((screenLeft - rect.left) * (canvas.width / rect.width));
            let startY = Math.floor((screenTop - rect.top) * (canvas.height / rect.height));
            let width = Math.floor(screenWidth * (canvas.width / rect.width));
            let height = Math.floor(screenHeight * (canvas.height / rect.height));

            if (startX < 0) { width += startX; startX = 0; }
            if (startY < 0) { height += startY; startY = 0; }
            if (startX + width > canvas.width) width = canvas.width - startX;
            if (startY + height > canvas.height) height = canvas.height - startY;

            selectionRect = { x: startX, y: startY, w: width, h: height };
        } else {
            selectBox.style.display = 'none';
            selectionRect = null;
        }
        return;
    }
});

document.addEventListener('keydown', (e) => {
    if ((e.key === 'Delete' || e.key === 'Backspace') && selectionRect && currentTool === 'select') {
        ctx.clearRect(selectionRect.x, selectionRect.y, selectionRect.w, selectionRect.h);
    
        saveState();
        selectBox.style.display = 'none';
        selectionRect = null;
    }
});

function hideToolBoxes() {
    brushSettings.style.display = 'none';
    textSettings.style.display = 'none';
    selectBox.style.display = 'none';
    selectionRect = null;
}

selectToolBtn.addEventListener('click', () => {
    currentTool = 'select';
    hideToolBoxes();
});
