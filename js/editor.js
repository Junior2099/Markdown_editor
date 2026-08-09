/**
 * Rich Content Editable Canvas Controller
 */

class OfficeEditor {
  constructor(canvasElementId) {
    this.canvas = document.getElementById(canvasElementId);
    this.initListeners();
  }

  initListeners() {
    if (!this.canvas) return;

    // Keyboard Shortcuts Listener
    this.canvas.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey) {
        switch (e.key.toLowerCase()) {
          case 'b':
            e.preventDefault();
            this.exec('bold');
            break;
          case 'i':
            e.preventDefault();
            this.exec('italic');
            break;
          case 'u':
            e.preventDefault();
            this.exec('underline');
            break;
          case 's':
            e.preventDefault();
            if (window.app) window.app.saveAsMarkdown();
            break;
          case 'p':
            e.preventDefault();
            if (window.app) window.app.exportPDF();
            break;
        }
      }
    });

    // Ensure clean empty line structure
    this.canvas.addEventListener('focus', () => {
      if (this.canvas.innerHTML.trim() === '') {
        this.canvas.innerHTML = '<p><br></p>';
      }
    });
  }

  /**
   * Execute standard execCommand or custom formatting
   */
  exec(command, value = null) {
    this.canvas.focus();
    document.execCommand(command, false, value);
    if (window.app) window.app.updateState();
  }

  /**
   * Set Font Family
   */
  setFontFamily(fontName) {
    this.exec('fontName', fontName);
  }

  /**
   * Set Font Size in pixels / pt
   */
  setFontSize(ptSize) {
    this.canvas.focus();
    const selection = window.getSelection();
    if (!selection.rangeCount) return;
    
    // Apply font size style to selected text span
    const range = selection.getRangeAt(0);
    if (range.collapsed) return;

    const span = document.createElement('span');
    span.style.fontSize = ptSize + 'pt';
    range.surroundContents(span);
    if (window.app) window.app.updateState();
  }

  /**
   * Set Text Color
   */
  setTextColor(colorHex) {
    this.exec('foreColor', colorHex);
  }

  /**
   * Set Highlight Color
   */
  setHighlightColor(colorHex) {
    this.exec('hiliteColor', colorHex);
  }

  /**
   * Format Heading Block
   */
  setHeading(headingTag) {
    if (headingTag === 'p' || headingTag === 'Normal') {
      this.exec('formatBlock', '<p>');
    } else if (headingTag === 'blockquote') {
      this.exec('formatBlock', '<blockquote>');
    } else if (headingTag === 'pre') {
      this.exec('formatBlock', '<pre>');
    } else {
      this.exec('formatBlock', `<${headingTag}>`);
    }
  }

  /**
   * Set Paragraph Alignment
   */
  setAlignment(align) {
    switch (align) {
      case 'left':
        this.exec('justifyLeft');
        break;
      case 'center':
        this.exec('justifyCenter');
        break;
      case 'right':
        this.exec('justifyRight');
        break;
      case 'justify':
        this.exec('justifyFull');
        break;
    }
  }

  /**
   * Insert HTML Table
   */
  insertTable(rows, cols) {
    this.canvas.focus();
    let tableHtml = '<table><thead><tr>';
    for (let c = 1; c <= cols; c++) {
      tableHtml += `<th>Cabeçalho ${c}</th>`;
    }
    tableHtml += '</tr></thead><tbody>';

    for (let r = 1; r <= rows; r++) {
      tableHtml += '<tr>';
      for (let c = 1; c <= cols; c++) {
        tableHtml += `<td>Dado ${r},${c}</td>`;
      }
      tableHtml += '</tr>';
    }
    tableHtml += '</tbody></table><p><br></p>';

    document.execCommand('insertHTML', false, tableHtml);
    if (window.app) window.app.updateState();
  }

  /**
   * Insert Horizontal Line
   */
  insertHorizontalRule() {
    this.exec('insertHorizontalRule');
  }

  /**
   * Insert Hyperlink
   */
  insertLink(url, text = null) {
    this.canvas.focus();
    if (text) {
      const linkHtml = `<a href="${url}" target="_blank" rel="noopener noreferrer">${text}</a>`;
      document.execCommand('insertHTML', false, linkHtml);
    } else {
      this.exec('createLink', url);
    }
  }

  /**
   * Insert Checklist / Task Item
   */
  insertChecklist() {
    this.canvas.focus();
    const taskHtml = '<p><input type="checkbox" style="margin-right: 8px;"> Tarefa pendente...</p>';
    document.execCommand('insertHTML', false, taskHtml);
  }

  /**
   * Clear Formatting
   */
  clearFormatting() {
    this.exec('removeFormat');
  }

  /**
   * Get Full HTML Content
   */
  getHTML() {
    return this.canvas.innerHTML;
  }

  /**
   * Set Full HTML Content
   */
  setHTML(htmlContent) {
    this.canvas.innerHTML = htmlContent;
    if (window.app) window.app.updateState();
  }
}

window.OfficeEditor = OfficeEditor;
