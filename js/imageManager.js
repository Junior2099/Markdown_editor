/**
 * Image Manager: Drag & Drop, Clipboard Paste (Binary & URL Links), Selection, and Interactive Resizing
 */

class ImageManager {
  constructor(canvasElementId, paperElementId) {
    this.canvas = document.getElementById(canvasElementId);
    this.paper = document.getElementById(paperElementId);
    this.selectedWrapper = null;
    this.isResizing = false;
    this.currentHandle = null;
    this.startMousePos = { x: 0, y: 0 };
    this.startImageSize = { width: 0, height: 0 };
    this.aspectRatio = 1;

    this.initDragAndDrop();
    this.initClipboardPaste();
    this.initImageSelection();
  }

  /**
   * Setup Drag & Drop files directly onto Document Canvas
   */
  initDragAndDrop() {
    const dropOverlay = document.getElementById('drop-overlay');

    window.addEventListener('dragover', (e) => {
      e.preventDefault();
      if (dropOverlay) dropOverlay.classList.add('active');
    });

    window.addEventListener('dragleave', (e) => {
      if (e.clientX <= 0 || e.clientY <= 0 || e.clientX >= window.innerWidth || e.clientY >= window.innerHeight) {
        if (dropOverlay) dropOverlay.classList.remove('active');
      }
    });

    window.addEventListener('drop', async (e) => {
      e.preventDefault();
      if (dropOverlay) dropOverlay.classList.remove('active');

      const files = Array.from(e.dataTransfer.files);
      if (files.length === 0) return;

      for (const file of files) {
        if (file.type.startsWith('image/')) {
          const dataUrl = await readFileAsDataURL(file);
          this.insertImage(dataUrl, file.name);
          showToast(`Imagem "${file.name}" inserida com sucesso!`, 'success');
        } else if (file.name.endsWith('.md') || file.name.endsWith('.txt')) {
          const text = await readFileAsText(file);
          if (window.app) window.app.loadMarkdownContent(text);
          showToast(`Arquivo "${file.name}" carregado com sucesso!`, 'success');
        }
      }
    });
  }

  /**
   * Setup Clipboard Paste (Ctrl+V) for Binary Images AND Image URLs / Markdown links
   */
  initClipboardPaste() {
    this.canvas.addEventListener('paste', async (e) => {
      const clipboardData = e.clipboardData || window.clipboardData;
      if (!clipboardData) return;

      // 1. Check for binary image file items in clipboard
      const items = clipboardData.items;
      if (items) {
        for (const item of items) {
          if (item.type.indexOf('image') === 0) {
            e.preventDefault();
            const file = item.getAsFile();
            if (file) {
              const dataUrl = await readFileAsDataURL(file);
              this.insertImage(dataUrl, 'Imagem colada');
              showToast('Imagem colada da área de transferência!', 'success');
              return;
            }
          }
        }
      }

      // 2. Check for text in clipboard (Image URL or Markdown Image link)
      const pastedText = clipboardData.getData('text/plain') ? clipboardData.getData('text/plain').trim() : '';
      if (!pastedText) return;

      // Pattern A: Markdown Image Syntax -> ![alt](url)
      const mdImageMatch = pastedText.match(/^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/i);
      if (mdImageMatch) {
        e.preventDefault();
        const altText = mdImageMatch[1] || 'Imagem colada';
        const imgUrl = mdImageMatch[2];
        this.insertImage(imgUrl, altText);
        showToast('Link de imagem Markdown colado e renderizado!', 'success');
        return;
      }

      // Pattern B: HTML Image Syntax -> <img src="url"...>
      const htmlImageMatch = pastedText.match(/<img[^>]+src=["']([^"']+)["']/i);
      if (htmlImageMatch) {
        e.preventDefault();
        const imgUrl = htmlImageMatch[1];
        this.insertImage(imgUrl, 'Imagem HTML');
        showToast('Imagem HTML colada e renderizada!', 'success');
        return;
      }

      // Pattern C: Direct Image URL -> http(s)://... or data:image/...
      if (this.isImageUrl(pastedText)) {
        e.preventDefault();
        this.insertImage(pastedText, 'Imagem de Link');
        showToast('Link de imagem colado e renderizado!', 'success');
        return;
      }
    });
  }

  /**
   * Test if a string is a valid Image URL
   */
  isImageUrl(url) {
    if (typeof url !== 'string') return false;
    const cleanUrl = url.trim();
    if (!cleanUrl.startsWith('http://') && !cleanUrl.startsWith('https://') && !cleanUrl.startsWith('data:image/')) {
      return false;
    }
    // Check common image extensions or hosting keywords
    if (/\.(png|jpg|jpeg|gif|webp|svg|bmp|ico)(\?.*)?$/i.test(cleanUrl)) return true;
    if (cleanUrl.includes('images.unsplash.com') || cleanUrl.includes('imgur.com') || cleanUrl.includes('postimg.cc') || cleanUrl.includes('cloudinary.com') || cleanUrl.includes('githubusercontent.com')) return true;
    if (cleanUrl.startsWith('data:image/')) return true;

    // Quick heuristic: HTTP link without spaces that looks like a single URL
    return /^(https?:\/\/[^\s]+)$/i.test(cleanUrl);
  }

  /**
   * Create HTML Image Wrapper with 8 Resize Handles and CM Badge
   */
  insertImage(srcUrl, altText = 'Imagem', widthCm = 8.0, heightCm = null) {
    this.canvas.focus();

    const wrapper = document.createElement('span');
    wrapper.className = 'editor-image-wrapper';
    wrapper.contentEditable = 'false';

    const img = document.createElement('img');
    img.src = srcUrl;
    img.alt = altText;
    img.style.width = widthCm + 'cm';
    if (heightCm) {
      img.style.height = heightCm + 'cm';
    } else {
      img.style.height = 'auto';
    }

    // Handle image load error
    img.onerror = () => {
      showToast(`Não foi possível carregar a imagem do link. Verifique a URL.`, 'error');
    };

    // 8 Resize Handles
    const handles = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];
    handles.forEach((h) => {
      const handleDiv = document.createElement('div');
      handleDiv.className = `resize-handle handle-${h}`;
      handleDiv.dataset.handle = h;
      wrapper.appendChild(handleDiv);
    });

    // Floating CM Badge
    const cmBadge = document.createElement('div');
    cmBadge.className = 'image-cm-badge';
    cmBadge.innerText = `${widthCm.toFixed(1)} cm × -- cm`;
    wrapper.appendChild(cmBadge);

    // Floating Toolbar Action Buttons
    const floatingToolbar = document.createElement('div');
    floatingToolbar.className = 'image-floating-toolbar';
    floatingToolbar.innerHTML = `
      <button class="ribbon-btn-small" onclick="window.imageCropper.openCropModal()" data-tooltip="Cortar Imagem"><i data-lucide="crop"></i></button>
      <button class="ribbon-btn-small" onclick="window.imageFormat.alignImage('left')" data-tooltip="Esquerda"><i data-lucide="align-left"></i></button>
      <button class="ribbon-btn-small" onclick="window.imageFormat.alignImage('center')" data-tooltip="Centralizar"><i data-lucide="align-center"></i></button>
      <button class="ribbon-btn-small" onclick="window.imageFormat.alignImage('right')" data-tooltip="Direita"><i data-lucide="align-right"></i></button>
      <button class="ribbon-btn-small" onclick="window.imageManager.deleteSelectedImage()" data-tooltip="Excluir Imagem"><i data-lucide="trash-2"></i></button>
    `;
    wrapper.appendChild(floatingToolbar);

    wrapper.appendChild(img);

    // Insert into selection or at end
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      range.insertNode(wrapper);
      range.collapse(false);
    } else {
      this.canvas.appendChild(wrapper);
    }

    if (window.lucide) window.lucide.createIcons();

    // Calculate natural dimensions on image load
    img.onload = () => {
      const actualPxWidth = img.offsetWidth;
      const actualPxHeight = img.offsetHeight;
      const actualCmWidth = pxToCm(actualPxWidth);
      const actualCmHeight = pxToCm(actualPxHeight);
      cmBadge.innerText = `${actualCmWidth.toFixed(1)} cm × ${actualCmHeight.toFixed(1)} cm`;
      this.selectImageWrapper(wrapper);
    };

    if (window.app) window.app.updateState();
  }

  /**
   * Setup Selection and Mouse Drag Resizing logic
   */
  initImageSelection() {
    // Select image on click
    document.addEventListener('click', (e) => {
      const wrapper = e.target.closest('.editor-image-wrapper');
      if (wrapper) {
        this.selectImageWrapper(wrapper);
      } else if (!e.target.closest('.ribbon-container') && !e.target.closest('.modal-card')) {
        this.deselectImage();
      }
    });

    // Handle Drag Resizing
    document.addEventListener('mousedown', (e) => {
      if (e.target.classList.contains('resize-handle')) {
        e.preventDefault();
        e.stopPropagation();

        this.isResizing = true;
        this.currentHandle = e.target.dataset.handle;
        this.selectedWrapper = e.target.closest('.editor-image-wrapper');
        const img = this.selectedWrapper.querySelector('img');

        this.startMousePos = { x: e.clientX, y: e.clientY };
        this.startImageSize = {
          width: img.offsetWidth,
          height: img.offsetHeight
        };
        this.aspectRatio = this.startImageSize.width / this.startImageSize.height;

        document.addEventListener('mousemove', this.onMouseMoveResize);
        document.addEventListener('mouseup', this.onMouseUpResize);
      }
    });
  }

  onMouseMoveResize = (e) => {
    if (!this.isResizing || !this.selectedWrapper) return;

    const img = this.selectedWrapper.querySelector('img');
    const dx = e.clientX - this.startMousePos.x;
    const dy = e.clientY - this.startMousePos.y;

    let newWidth = this.startImageSize.width;
    let newHeight = this.startImageSize.height;

    const handle = this.currentHandle;
    const lockRatio = window.imageFormat ? window.imageFormat.lockRatio : true;

    if (handle.includes('e')) newWidth += dx;
    if (handle.includes('w')) newWidth -= dx;
    if (handle.includes('s')) newHeight += dy;
    if (handle.includes('n')) newHeight -= dy;

    if (lockRatio) {
      if (handle === 'e' || handle === 'w') {
        newHeight = newWidth / this.aspectRatio;
      } else {
        newWidth = newHeight * this.aspectRatio;
      }
    }

    newWidth = Math.max(15, newWidth);
    newHeight = Math.max(15, newHeight);

    const widthCm = pxToCm(newWidth);
    const heightCm = pxToCm(newHeight);

    img.style.width = `${widthCm}cm`;
    img.style.height = `${heightCm}cm`;

    const cmBadge = this.selectedWrapper.querySelector('.image-cm-badge');
    if (cmBadge) {
      cmBadge.innerText = `${widthCm.toFixed(1)} cm × ${heightCm.toFixed(1)} cm`;
    }

    if (window.imageFormat) {
      window.imageFormat.updateInputValues(widthCm, heightCm);
    }
  };

  onMouseUpResize = () => {
    if (this.isResizing) {
      this.isResizing = false;
      document.removeEventListener('mousemove', this.onMouseMoveResize);
      document.removeEventListener('mouseup', this.onMouseUpResize);
      if (window.app) window.app.updateState();
    }
  };

  selectImageWrapper(wrapper) {
    this.deselectImage();
    this.selectedWrapper = wrapper;
    wrapper.classList.add('selected');

    if (window.app) {
      window.app.showPictureTab(true);
    }

    const img = wrapper.querySelector('img');
    const widthCm = pxToCm(img.offsetWidth);
    const heightCm = pxToCm(img.offsetHeight);

    if (window.imageFormat) {
      window.imageFormat.updateInputValues(widthCm, heightCm);
    }
  }

  deselectImage() {
    if (this.selectedWrapper) {
      this.selectedWrapper.classList.remove('selected');
      this.selectedWrapper = null;
      if (window.app) {
        window.app.showPictureTab(false);
      }
    }
  }

  deleteSelectedImage() {
    if (this.selectedWrapper) {
      this.selectedWrapper.remove();
      this.deselectImage();
      showToast('Imagem excluída', 'info');
      if (window.app) window.app.updateState();
    }
  }

  getSelectedImage() {
    return this.selectedWrapper ? this.selectedWrapper.querySelector('img') : null;
  }
}

window.ImageManager = ImageManager;
