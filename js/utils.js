/**
 * Utility Functions & Helpers
 */

const CM_IN_PX = 37.7952755906; // Standard 96 DPI conversion factor (1 cm = 37.7952755906 px)

/**
 * Convert Centimeters to Pixels
 * @param {number} cm 
 * @returns {number} px
 */
function cmToPx(cm) {
  return Math.round(parseFloat(cm) * CM_IN_PX);
}

/**
 * Convert Pixels to Centimeters
 * @param {number} px 
 * @returns {number} cm rounded to 2 decimal places
 */
function pxToCm(px) {
  return Math.round((parseFloat(px) / CM_IN_PX) * 100) / 100;
}

/**
 * Trigger browser file download
 * @param {string|Blob} content 
 * @param {string} filename 
 * @param {string} mimeType 
 */
function downloadFile(content, filename, mimeType) {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 100);
}

/**
 * Read File as Data URL (base64)
 * @param {File} file 
 * @returns {Promise<string>}
 */
function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.onerror = (e) => reject(e);
    reader.readAsDataURL(file);
  });
}

/**
 * Read File as Text
 * @param {File} file 
 * @returns {Promise<string>}
 */
function readFileAsText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.onerror = (e) => reject(e);
    reader.readAsText(file);
  });
}

/**
 * Display Toast Notification
 * @param {string} message 
 * @param {'info'|'success'|'error'|'warning'} type 
 * @param {number} duration 
 */
function showToast(message, type = 'info', duration = 3000) {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  let iconName = 'info';
  if (type === 'success') iconName = 'check-circle';
  if (type === 'error') iconName = 'alert-triangle';
  if (type === 'warning') iconName = 'alert-circle';

  toast.innerHTML = `
    <i data-lucide="${iconName}" class="toast-icon"></i>
    <span>${message}</span>
  `;

  container.appendChild(toast);
  if (window.lucide) window.lucide.createIcons();

  requestAnimationFrame(() => {
    toast.classList.add('show');
  });

  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 300);
  }, duration);
}

window.cmToPx = cmToPx;
window.pxToCm = pxToCm;
window.downloadFile = downloadFile;
window.readFileAsDataURL = readFileAsDataURL;
window.readFileAsText = readFileAsText;
window.showToast = showToast;
