/**
 * Markdown Engine: HTML <-> Markdown Parser & Converter
 */

class MarkdownEngine {
  constructor() {
    this.initTurndown();
  }

  initTurndown() {
    if (window.TurndownService) {
      this.turndown = new TurndownService({
        headingStyle: 'atx',
        codeBlockStyle: 'fenced',
        emDelimiter: '*',
        bulletListMarker: '-'
      });

      // Custom Rule for Preserving Images with Centimeter Dimensions
      this.turndown.addRule('customImages', {
        filter: (node) => node.nodeName === 'IMG' || (node.nodeName === 'SPAN' && node.classList.contains('editor-image-wrapper')),
        replacement: (content, node) => {
          let img = node.nodeName === 'IMG' ? node : node.querySelector('img');
          if (!img) return '';

          const src = img.getAttribute('src') || '';
          const alt = img.getAttribute('alt') || 'Imagem';
          const style = img.getAttribute('style') || '';

          // If image has inline cm size styling or base64 data URL, output clean HTML img tag in Markdown
          if (style.includes('cm') || style.includes('px') || src.startsWith('data:')) {
            return `\n<img src="${src}" alt="${alt}" style="${style}" />\n`;
          }

          return `![${alt}](${src})`;
        }
      });

      // Custom Rule for Tables
      this.turndown.addRule('tables', {
        filter: 'table',
        replacement: (content, node) => {
          let markdownTable = '\n\n';
          const rows = Array.from(node.querySelectorAll('tr'));
          if (rows.length === 0) return '';

          rows.forEach((row, index) => {
            const cells = Array.from(row.children);
            const line = cells.map(c => c.textContent.trim().replace(/\|/g, '\\|')).join(' | ');
            markdownTable += `| ${line} |\n`;

            if (index === 0) {
              const divider = cells.map(() => '---').join(' | ');
              markdownTable += `| ${divider} |\n`;
            }
          });

          return markdownTable + '\n';
        }
      });
    }
  }

  /**
   * Convert Rich HTML DOM to Markdown text (.md)
   * @param {string} html 
   * @returns {string} Markdown string
   */
  htmlToMarkdown(html) {
    if (!this.turndown) return html;

    // Clean up transient elements (resize handles, cm badges, floating toolbars) before conversion
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;

    const badges = tempDiv.querySelectorAll('.image-cm-badge, .resize-handle, .image-floating-toolbar');
    badges.forEach(b => b.remove());

    const markdown = this.turndown.turndown(tempDiv.innerHTML);
    return markdown;
  }

  /**
   * Convert Markdown string (.md) to Rich HTML for Document Canvas
   * @param {string} mdText 
   * @returns {string} HTML string
   */
  markdownToHtml(mdText) {
    if (!window.marked) return mdText;

    let rawHtml = window.marked.parse(mdText);

    // Wrap single <img> tags into interactive .editor-image-wrapper
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = rawHtml;

    const images = tempDiv.querySelectorAll('img');
    images.forEach(img => {
      if (!img.closest('.editor-image-wrapper')) {
        const wrapper = document.createElement('span');
        wrapper.className = 'editor-image-wrapper';
        wrapper.contentEditable = 'false';

        // Extract width in cm if present
        let style = img.getAttribute('style') || '';
        if (!style.includes('width')) {
          img.style.width = '8.0cm';
        }

        const handles = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];
        handles.forEach((h) => {
          const handleDiv = document.createElement('div');
          handleDiv.className = `resize-handle handle-${h}`;
          handleDiv.dataset.handle = h;
          wrapper.appendChild(handleDiv);
        });

        const cmBadge = document.createElement('div');
        cmBadge.className = 'image-cm-badge';
        cmBadge.innerText = `8.0 cm × -- cm`;
        wrapper.appendChild(cmBadge);

        const cloneImg = img.cloneNode(true);
        wrapper.appendChild(cloneImg);
        img.parentNode.replaceChild(wrapper, img);
      }
    });

    return tempDiv.innerHTML;
  }
}

window.MarkdownEngine = MarkdownEngine;
