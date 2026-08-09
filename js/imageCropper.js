/**
 * Image Cropper Controller (using Cropper.js)
 */

class ImageCropper {
  constructor() {
    this.modalOverlay = document.getElementById('crop-modal-overlay');
    this.cropImageElem = document.getElementById('crop-target-image');
    this.cropper = null;
    this.currentAspect = NaN; // Free crop default
    this.initListeners();
  }

  initListeners() {
    const closeBtn = document.getElementById('btn-close-crop-modal');
    const cancelBtn = document.getElementById('btn-cancel-crop');
    const applyBtn = document.getElementById('btn-apply-crop');

    if (closeBtn) closeBtn.addEventListener('click', () => this.closeCropModal());
    if (cancelBtn) cancelBtn.addEventListener('click', () => this.closeCropModal());
    if (applyBtn) applyBtn.addEventListener('click', () => this.applyCrop());

    // Aspect ratio buttons
    const aspectBtns = document.querySelectorAll('.crop-aspect-btn');
    aspectBtns.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        aspectBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        const aspect = btn.dataset.aspect;
        if (aspect === 'free') this.currentAspect = NaN;
        else if (aspect === '1:1') this.currentAspect = 1;
        else if (aspect === '16:9') this.currentAspect = 16 / 9;
        else if (aspect === '4:3') this.currentAspect = 4 / 3;
        else if (aspect === '3:2') this.currentAspect = 3 / 2;

        if (this.cropper) {
          this.cropper.setAspectRatio(this.currentAspect);
        }
      });
    });

    // Rotation & Flip buttons
    const rotateLeft = document.getElementById('btn-crop-rotate-left');
    const rotateRight = document.getElementById('btn-crop-rotate-right');
    const zoomIn = document.getElementById('btn-crop-zoom-in');
    const zoomOut = document.getElementById('btn-crop-zoom-out');
    const reset = document.getElementById('btn-crop-reset');

    if (rotateLeft) rotateLeft.addEventListener('click', () => this.cropper && this.cropper.rotate(-90));
    if (rotateRight) rotateRight.addEventListener('click', () => this.cropper && this.cropper.rotate(90));
    if (zoomIn) zoomIn.addEventListener('click', () => this.cropper && this.cropper.zoom(0.1));
    if (zoomOut) zoomOut.addEventListener('click', () => this.cropper && this.cropper.zoom(-0.1));
    if (reset) reset.addEventListener('click', () => this.cropper && this.cropper.reset());
  }

  /**
   * Open Modal and Initialize Cropper on selected image
   */
  openCropModal() {
    const img = window.imageManager ? window.imageManager.getSelectedImage() : null;
    if (!img) {
      showToast('Selecione uma imagem na folha para cortar!', 'warning');
      return;
    }

    this.cropImageElem.src = img.src;
    this.modalOverlay.classList.add('show');

    // Destroy existing Cropper instance if any
    if (this.cropper) {
      this.cropper.destroy();
      this.cropper = null;
    }

    // Init Cropper JS
    this.cropper = new Cropper(this.cropImageElem, {
      aspectRatio: this.currentAspect,
      viewMode: 1,
      background: true,
      autoCropArea: 0.9,
      responsive: true,
      checkOrientation: false
    });
  }

  /**
   * Close Modal & Cleanup
   */
  closeCropModal() {
    this.modalOverlay.classList.remove('show');
    if (this.cropper) {
      this.cropper.destroy();
      this.cropper = null;
    }
  }

  /**
   * Crop image and update target document image
   */
  applyCrop() {
    if (!this.cropper) return;

    const croppedCanvas = this.cropper.getCroppedCanvas({
      imageSmoothingEnabled: true,
      imageSmoothingQuality: 'high',
    });

    if (!croppedCanvas) {
      showToast('Erro ao processar o corte da imagem.', 'error');
      return;
    }

    const croppedDataUrl = croppedCanvas.toDataURL('image/png');
    const targetImg = window.imageManager ? window.imageManager.getSelectedImage() : null;

    if (targetImg) {
      targetImg.src = croppedDataUrl;

      // Update CM dimensions
      targetImg.onload = () => {
        const newWidthCm = pxToCm(targetImg.offsetWidth);
        const newHeightCm = pxToCm(targetImg.offsetHeight);

        const wrapper = targetImg.closest('.editor-image-wrapper');
        if (wrapper) {
          const badge = wrapper.querySelector('.image-cm-badge');
          if (badge) badge.innerText = `${newWidthCm.toFixed(1)} cm × ${newHeightCm.toFixed(1)} cm`;
        }

        if (window.imageFormat) {
          window.imageFormat.updateInputValues(newWidthCm, newHeightCm);
        }
      };

      showToast('Imagem cortada com sucesso!', 'success');
      if (window.app) window.app.updateState();
    }

    this.closeCropModal();
  }
}

window.ImageCropper = ImageCropper;
