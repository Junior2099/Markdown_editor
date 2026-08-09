/**
 * Image Format Controller: Centimeter (cm) Sizing, Aspect Ratio Lock, Alignment & Styling
 */

class ImageFormat {
  constructor() {
    this.widthInput = document.getElementById('input-img-width-cm');
    this.heightInput = document.getElementById('input-img-height-cm');
    this.lockRatioBtn = document.getElementById('btn-lock-aspect-ratio');
    this.lockRatio = true;

    this.initListeners();
  }

  initListeners() {
    if (this.widthInput) {
      this.widthInput.addEventListener('input', (e) => this.onWidthInputChange(e.target.value));
    }

    if (this.heightInput) {
      this.heightInput.addEventListener('input', (e) => this.onHeightInputChange(e.target.value));
    }

    if (this.lockRatioBtn) {
      this.lockRatioBtn.addEventListener('click', () => {
        this.lockRatio = !this.lockRatio;
        this.lockRatioBtn.classList.toggle('active', this.lockRatio);
        showToast(this.lockRatio ? 'Proporção travada (1:1)' : 'Proporção livre', 'info');
      });
    }
  }

  /**
   * Update Input fields with current selected image CM dimensions
   */
  updateInputValues(widthCm, heightCm) {
    if (this.widthInput) this.widthInput.value = widthCm.toFixed(1);
    if (this.heightInput) this.heightInput.value = heightCm.toFixed(1);
  }

  /**
   * User types new Width in Centimeters
   */
  onWidthInputChange(val) {
    const widthCm = parseFloat(val);
    if (isNaN(widthCm) || widthCm <= 0) return;

    const img = window.imageManager ? window.imageManager.getSelectedImage() : null;
    if (!img) return;

    const currentWidthPx = img.offsetWidth;
    const currentHeightPx = img.offsetHeight;
    const ratio = currentWidthPx / currentHeightPx;

    img.style.width = `${widthCm}cm`;

    if (this.lockRatio && ratio > 0) {
      const newHeightCm = widthCm / ratio;
      img.style.height = `${newHeightCm.toFixed(1)}cm`;
      if (this.heightInput) this.heightInput.value = newHeightCm.toFixed(1);
    }

    this.updateBadge(img, widthCm);
  }

  /**
   * User types new Height in Centimeters
   */
  onHeightInputChange(val) {
    const heightCm = parseFloat(val);
    if (isNaN(heightCm) || heightCm <= 0) return;

    const img = window.imageManager ? window.imageManager.getSelectedImage() : null;
    if (!img) return;

    const currentWidthPx = img.offsetWidth;
    const currentHeightPx = img.offsetHeight;
    const ratio = currentWidthPx / currentHeightPx;

    img.style.height = `${heightCm}cm`;

    if (this.lockRatio && ratio > 0) {
      const newWidthCm = heightCm * ratio;
      img.style.width = `${newWidthCm.toFixed(1)}cm`;
      if (this.widthInput) this.widthInput.value = newWidthCm.toFixed(1);
    }

    this.updateBadge(img);
  }

  /**
   * Update Floating CM Badge on image wrapper
   */
  updateBadge(img, forcedWidthCm = null) {
    const wrapper = img.closest('.editor-image-wrapper');
    if (!wrapper) return;

    const badge = wrapper.querySelector('.image-cm-badge');
    if (badge) {
      const widthCm = forcedWidthCm || pxToCm(img.offsetWidth);
      const heightCm = pxToCm(img.offsetHeight);
      badge.innerText = `${widthCm.toFixed(1)} cm × ${heightCm.toFixed(1)} cm`;
    }

    if (window.app) window.app.updateState();
  }

  /**
   * Align Selected Image (Left, Center, Right)
   */
  alignImage(alignment) {
    const wrapper = window.imageManager ? window.imageManager.selectedWrapper : null;
    if (!wrapper) return;

    const parent = wrapper.parentNode;
    wrapper.style.display = 'block';

    if (alignment === 'left') {
      wrapper.style.marginLeft = '0';
      wrapper.style.marginRight = 'auto';
    } else if (alignment === 'center') {
      wrapper.style.marginLeft = 'auto';
      wrapper.style.marginRight = 'auto';
    } else if (alignment === 'right') {
      wrapper.style.marginLeft = 'auto';
      wrapper.style.marginRight = '0';
    }

    showToast(`Alinhamento: ${alignment}`, 'info');
    if (window.app) window.app.updateState();
  }

  /**
   * Reset Image to Natural Dimensions
   */
  resetOriginalSize() {
    const img = window.imageManager ? window.imageManager.getSelectedImage() : null;
    if (!img) return;

    img.style.width = 'auto';
    img.style.height = 'auto';

    setTimeout(() => {
      const widthCm = pxToCm(img.offsetWidth);
      const heightCm = pxToCm(img.offsetHeight);
      img.style.width = `${widthCm.toFixed(1)}cm`;
      img.style.height = `${heightCm.toFixed(1)}cm`;
      this.updateInputValues(widthCm, heightCm);
      this.updateBadge(img, widthCm);
      showToast('Tamanho original restaurado', 'info');
    }, 50);
  }
}

window.ImageFormat = ImageFormat;
