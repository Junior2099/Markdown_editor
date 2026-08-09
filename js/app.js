/**
 * Main Application Orchestrator
 */

class OfficeApp {
  constructor() {
    this.currentViewMode = 'paper'; // 'paper' | 'split'
    this.currentZoom = 1.0;
    this.docTitle = 'Meu_Documento';
    this.theme = 'light';

    this.initControllers();
    this.initRibbonTabs();
    this.initViewControls();
    this.initStatusBar();
    this.initRulers();
    this.initTableMatrix();
    this.initTheme();

    this.loadInitialContent();
  }

  initControllers() {
    this.editor = new OfficeEditor('editor-canvas');
    this.imageManager = new ImageManager('editor-canvas', 'paper-page');
    this.imageCropper = new ImageCropper();
    this.imageFormat = new ImageFormat();
    this.markdownEngine = new MarkdownEngine();
    this.pdfExporter = new PDFExporter();

    // Register globally
    window.app = this;
    window.officeEditor = this.editor;
    window.imageManager = this.imageManager;
    window.imageCropper = this.imageCropper;
    window.imageFormat = this.imageFormat;
  }

  /**
   * Ribbon Tab Swapper Logic
   */
  initRibbonTabs() {
    const tabs = document.querySelectorAll('.ribbon-tab');
    const panes = document.querySelectorAll('.ribbon-pane');

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const targetPaneId = tab.dataset.pane;
        if (!targetPaneId) return;

        tabs.forEach((t) => t.classList.remove('active'));
        panes.forEach((p) => p.classList.remove('active'));

        tab.classList.add('active');
        const targetPane = document.getElementById(targetPaneId);
        if (targetPane) targetPane.classList.add('active');
      });
    });

    const titleInput = document.getElementById('doc-title-input');
    if (titleInput) {
      titleInput.addEventListener('input', (e) => {
        this.docTitle = e.target.value.trim() || 'Documento';
      });
    }
  }

  showPictureTab(show) {
    const pictureTab = document.getElementById('tab-picture-format');
    if (!pictureTab) return;

    if (show) {
      pictureTab.classList.remove('hidden');
      pictureTab.click(); // Auto-switch to picture tab when image is selected!
    } else {
      pictureTab.classList.add('hidden');
      if (pictureTab.classList.contains('active')) {
        document.getElementById('tab-home').click();
      }
    }
  }

  /**
   * View Modes (Paper A4, Split View)
   */
  initViewControls() {
    const btnViewPaper = document.getElementById('btn-view-paper');
    const btnViewSplit = document.getElementById('btn-view-split');
    const paperScrollArea = document.querySelector('.canvas-scroll-area');
    const splitPane = document.getElementById('split-markdown-pane');
    const rawTextarea = document.getElementById('raw-markdown-textarea');

    if (btnViewPaper) {
      btnViewPaper.addEventListener('click', () => {
        this.currentViewMode = 'paper';
        paperScrollArea.style.display = 'flex';
        splitPane.classList.remove('active');
        btnViewPaper.classList.add('active');
        if (btnViewSplit) btnViewSplit.classList.remove('active');
        this.updateRulers();
      });
    }

    if (btnViewSplit) {
      btnViewSplit.addEventListener('click', () => {
        this.currentViewMode = 'split';
        paperScrollArea.style.display = 'flex';
        splitPane.classList.add('active');
        btnViewSplit.classList.add('active');
        if (btnViewPaper) btnViewPaper.classList.remove('active');
        this.syncSplitMarkdown();
        this.updateRulers();
      });
    }

    if (rawTextarea) {
      rawTextarea.addEventListener('input', (e) => {
        const mdText = e.target.value;
        const html = this.markdownEngine.markdownToHtml(mdText);
        this.editor.setHTML(html);
        if (window.lucide) window.lucide.createIcons();
      });
    }
  }

  syncSplitMarkdown() {
    const rawTextarea = document.getElementById('raw-markdown-textarea');
    if (rawTextarea && this.currentViewMode === 'split') {
      const html = this.editor.getHTML();
      const md = this.markdownEngine.htmlToMarkdown(html);
      rawTextarea.value = md;
    }
  }

  /**
   * Status Bar & Real-time Counter
   */
  initStatusBar() {
    const editorCanvas = document.getElementById('editor-canvas');
    const zoomSlider = document.getElementById('zoom-slider');
    const zoomLabel = document.getElementById('zoom-label');
    const paperPage = document.getElementById('paper-page');

    if (editorCanvas) {
      editorCanvas.addEventListener('input', () => this.updateState());
      editorCanvas.addEventListener('keyup', () => this.updateState());
    }

    if (zoomSlider && paperPage) {
      zoomSlider.addEventListener('input', (e) => {
        const val = parseInt(e.target.value) / 100;
        this.currentZoom = val;
        paperPage.style.transform = `scale(${val})`;
        if (zoomLabel) zoomLabel.innerText = `${e.target.value}%`;
        this.updateRulers();
      });
    }

    this.updateState();
  }

  updateState() {
    const text = document.getElementById('editor-canvas').innerText || '';
    
    const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
    const charCount = text.length;
    const readingTime = Math.ceil(wordCount / 200);

    const elWord = document.getElementById('status-word-count');
    const elChar = document.getElementById('status-char-count');
    const elRead = document.getElementById('status-reading-time');

    if (elWord) elWord.innerText = wordCount;
    if (elChar) elChar.innerText = charCount;
    if (elRead) elRead.innerText = `${readingTime} min`;

    this.syncSplitMarkdown();
    this.saveToLocalStorage();
    this.updateRulers();
  }

  /**
   * Centimeter Ruler Position Sync & Tick Generator
   */
  initRulers() {
    const hTicksContainer = document.getElementById('ruler-h-ticks');
    const vTicksContainer = document.getElementById('ruler-v-ticks');
    const scrollArea = document.querySelector('.canvas-scroll-area');

    if (!hTicksContainer || !vTicksContainer) return;

    // Build 0 to 21 cm for Horizontal Ruler
    let hHtml = '';
    for (let cm = 0; cm <= 21; cm++) {
      const leftPx = cmToPx(cm);
      hHtml += `
        <div class="ruler-tick major" style="left: ${leftPx}px; height: 12px; width: 1px; bottom: 0;"></div>
        <div class="ruler-label" style="left: ${leftPx + 3}px; bottom: 8px;">${cm}</div>
      `;
      if (cm < 21) {
        const midPx = cmToPx(cm + 0.5);
        hHtml += `<div class="ruler-tick" style="left: ${midPx}px; height: 6px; width: 1px; bottom: 0;"></div>`;
      }
    }
    hTicksContainer.innerHTML = hHtml;

    // Build 0 to 29 cm for Vertical Ruler
    let vHtml = '';
    for (let cm = 0; cm <= 29; cm++) {
      const topPx = cmToPx(cm);
      vHtml += `
        <div class="ruler-tick major" style="top: ${topPx}px; width: 12px; height: 1px; right: 0;"></div>
        <div class="ruler-label" style="top: ${topPx + 2}px; right: 8px;">${cm}</div>
      `;
      if (cm < 29) {
        const midPx = cmToPx(cm + 0.5);
        vHtml += `<div class="ruler-tick" style="top: ${midPx}px; width: 6px; height: 1px; right: 0;"></div>`;
      }
    }
    vTicksContainer.innerHTML = vHtml;

    if (scrollArea) {
      scrollArea.addEventListener('scroll', () => this.updateRulers());
    }
    window.addEventListener('resize', () => this.updateRulers());
    
    setTimeout(() => this.updateRulers(), 100);
  }

  /**
   * Recalculate ruler alignment to match paper page position exactly
   */
  updateRulers() {
    const paper = document.getElementById('paper-page');
    const scrollArea = document.querySelector('.canvas-scroll-area');
    const hTicksContainer = document.getElementById('ruler-h-ticks');
    const vTicksContainer = document.getElementById('ruler-v-ticks');

    if (!paper || !scrollArea || !hTicksContainer || !vTicksContainer) return;

    const paperRect = paper.getBoundingClientRect();
    const scrollRect = scrollArea.getBoundingClientRect();

    const hOffset = paperRect.left - scrollRect.left;
    hTicksContainer.style.transform = `translateX(${hOffset}px)`;

    const vOffset = paperRect.top - scrollRect.top;
    vTicksContainer.style.transform = `translateY(${vOffset}px)`;
  }

  /**
   * Interactive Table Grid Generator Matrix
   */
  initTableMatrix() {
    const btn = document.getElementById('btn-insert-table-dropdown');
    const popover = document.getElementById('table-matrix-popover');
    const grid = document.getElementById('table-matrix-grid');
    const label = document.getElementById('table-matrix-label');

    if (!btn || !popover || !grid) return;

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      popover.classList.toggle('show');
    });

    document.addEventListener('click', (e) => {
      if (!popover.contains(e.target) && e.target !== btn) {
        popover.classList.remove('show');
      }
    });

    let selectedR = 3, selectedC = 3;
    grid.innerHTML = '';
    for (let r = 1; r <= 10; r++) {
      for (let c = 1; c <= 10; c++) {
        const cell = document.createElement('div');
        cell.className = 'table-cell-box';
        cell.dataset.row = r;
        cell.dataset.col = c;

        cell.addEventListener('mouseenter', () => {
          selectedR = r;
          selectedC = c;
          label.innerText = `Tabela ${c} x ${r}`;
          const allCells = grid.querySelectorAll('.table-cell-box');
          allCells.forEach(cell => {
            const cr = parseInt(cell.dataset.row);
            const cc = parseInt(cell.dataset.col);
            cell.classList.toggle('highlight', cr <= r && cc <= c);
          });
        });

        cell.addEventListener('click', () => {
          this.editor.insertTable(selectedR, selectedC);
          popover.classList.remove('show');
        });

        grid.appendChild(cell);
      }
    }
  }

  /**
   * Theme Switcher (Office Light / Dark Mode)
   */
  initTheme() {
    const btnTheme = document.getElementById('btn-toggle-theme');
    if (btnTheme) {
      btnTheme.addEventListener('click', () => {
        this.theme = this.theme === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', this.theme);
        showToast(`Tema ${this.theme === 'dark' ? 'Escuro' : 'Claro'} ativado`, 'info');
      });
    }
  }

  /**
   * Load Initial Demo Content
   */
  loadInitialContent() {
    let saved = null;
    try {
      saved = localStorage.getItem('office_md_content');
    } catch (e) {}

    if (saved && saved.trim()) {
      this.editor.setHTML(saved);
      if (window.lucide) window.lucide.createIcons();
      return;
    }

    const sampleHtml = `
      <h1>Bem-vindo ao Editor de Markdown Estilo Office</h1>
      <p>Este é um editor de estilo <strong>Microsoft Office Word</strong> completo para criar, editar e exportar documentos em formato <strong>Markdown (.md)</strong> e <strong>PDF (.pdf)</strong>.</p>
      
      <h2>Recursos Principais</h2>
      <ul>
        <li><strong>Formatação Rich Text:</strong> Escolha de fontes (Inter, Calibri, Georgia, JetBrains Mono), tamanhos, cores e alinhamentos.</li>
        <li><strong>Arrastar e Colar Imagens / Links:</strong> Solte imagens na folha ou cole links/URLs de imagens diretamente com <code>Ctrl+V</code> para visualizá-las instantaneamente.</li>
        <li><strong>Redimensionamento em Centímetros (cm):</strong> Clique na imagem para definir a largura e altura exatas em <strong>cm</strong> ou arraste as 8 alças.</li>
        <li><strong>Ferramenta de Crop (Cortar Imagem):</strong> Corte imagens com visualização interativa e rotação.</li>
      </ul>

      <h2>Tabela de Exemplo</h2>
      <table>
        <thead>
          <tr>
            <th>Recurso</th>
            <th>Suportado</th>
            <th>Formato</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Salvar Markdown</td>
            <td>Sim</td>
            <td><code>.md</code></td>
          </tr>
          <tr>
            <td>Exportar PDF</td>
            <td>Sim</td>
            <td><code>.pdf</code> (A4)</td>
          </tr>
        </tbody>
      </table>

      <h2>Demonstração de Imagem (Ajuste em CM & Crop)</h2>
      <p>Clique na imagem abaixo para abrir a aba <strong>Formatar Imagem</strong> na Ribbon ou clique no botão de tesoura/crop:</p>
      
      <p style="text-align: center;">
        <span class="editor-image-wrapper" contenteditable="false">
          <div class="resize-handle handle-nw" data-handle="nw"></div>
          <div class="resize-handle handle-n" data-handle="n"></div>
          <div class="resize-handle handle-ne" data-handle="ne"></div>
          <div class="resize-handle handle-e" data-handle="e"></div>
          <div class="resize-handle handle-se" data-handle="se"></div>
          <div class="resize-handle handle-s" data-handle="s"></div>
          <div class="resize-handle handle-sw" data-handle="sw"></div>
          <div class="resize-handle handle-w" data-handle="w"></div>
          <div class="image-cm-badge">10.0 cm × 5.0 cm</div>
          <div class="image-floating-toolbar">
            <button class="ribbon-btn-small" onclick="window.imageCropper.openCropModal()" data-tooltip="Cortar Imagem"><i data-lucide="crop"></i></button>
            <button class="ribbon-btn-small" onclick="window.imageFormat.alignImage('left')" data-tooltip="Esquerda"><i data-lucide="align-left"></i></button>
            <button class="ribbon-btn-small" onclick="window.imageFormat.alignImage('center')" data-tooltip="Centralizar"><i data-lucide="align-center"></i></button>
            <button class="ribbon-btn-small" onclick="window.imageFormat.alignImage('right')" data-tooltip="Direita"><i data-lucide="align-right"></i></button>
            <button class="ribbon-btn-small" onclick="window.imageManager.deleteSelectedImage()" data-tooltip="Excluir"><i data-lucide="trash-2"></i></button>
          </div>
          <img src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='800' height='400' viewBox='0 0 800 400'><rect width='100%' height='100%' fill='%232b579a' rx='12'/><text x='50%' y='45%' dominant-baseline='middle' text-anchor='middle' fill='%23ffffff' font-family='sans-serif' font-size='26' font-weight='bold'>Editor de Markdown Estilo Office</text><text x='50%' y='60%' dominant-baseline='middle' text-anchor='middle' fill='%23e8f0fe' font-family='sans-serif' font-size='16'>Redimensione em Centímetros (cm) ou Faça Crop!</text></svg>" alt="Sample Banner" style="width: 10.0cm; height: 5.0cm; border-radius: 6px;">
        </span>
      </p>

      <blockquote>
        "Um editor de documentos fluido que une a simplicidade do Markdown à elegância do Microsoft Office."
      </blockquote>
    `;

    this.editor.setHTML(sampleHtml);
    if (window.lucide) window.lucide.createIcons();
  }

  saveToLocalStorage() {
    try {
      const html = this.editor.getHTML();
      localStorage.setItem('office_md_content', html);
    } catch (e) {}
  }

  /**
   * Save Document as .md File
   */
  saveAsMarkdown() {
    const html = this.editor.getHTML();
    const markdownText = this.markdownEngine.htmlToMarkdown(html);
    const filename = `${this.docTitle.replace(/\s+/g, '_')}.md`;
    downloadFile(markdownText, filename, 'text/markdown;charset=utf-8');
    showToast(`Arquivo "${filename}" salvo com sucesso!`, 'success');
  }

  /**
   * Open Existing .md File
   */
  openMarkdownFile() {
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = '.md,.txt';
    fileInput.onchange = async (e) => {
      const file = e.target.files[0];
      if (file) {
        const text = await readFileAsText(file);
        this.loadMarkdownContent(text);
        this.docTitle = file.name.replace(/\.[^/.]+$/, "");
        const titleInput = document.getElementById('doc-title-input');
        if (titleInput) titleInput.value = this.docTitle;
        showToast(`Arquivo "${file.name}" importado com sucesso!`, 'success');
      }
    };
    fileInput.click();
  }

  loadMarkdownContent(mdText) {
    const html = this.markdownEngine.markdownToHtml(mdText);
    this.editor.setHTML(html);
    if (window.lucide) window.lucide.createIcons();
    this.updateState();
  }

  /**
   * Export Document as A4 PDF
   * Impressão direta sem abrir novas janelas para não violar segurança de file://
   */
  exportPDF() {
    if (window.imageManager) window.imageManager.deselectImage();
    window.print();
  }

  /**
   * Open Image URL Modal
   */
  openImageUrlModal() {
    const modal = document.getElementById('url-image-modal');
    if (modal) modal.classList.add('show');
  }

  closeImageUrlModal() {
    const modal = document.getElementById('url-image-modal');
    if (modal) modal.classList.remove('show');
  }

  confirmInsertImageUrl() {
    const input = document.getElementById('input-image-url');
    const url = input ? input.value.trim() : '';
    if (url) {
      this.imageManager.insertImage(url, 'Imagem de URL');
      input.value = '';
      this.closeImageUrlModal();
      showToast('Imagem de URL inserida', 'success');
    } else {
      showToast('Por favor, insira uma URL válida', 'warning');
    }
  }
}

// Start App when DOM ready
document.addEventListener('DOMContentLoaded', () => {
  new OfficeApp();
  if (window.lucide) window.lucide.createIcons();
});
