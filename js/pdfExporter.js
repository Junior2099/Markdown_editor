/**
 * PDF Exporter - Execução síncrona direta no clique do usuário
 */

class PDFExporter {
  exportToPDF(paperElement, filename) {
    // Deselecionar imagem antes de imprimir
    if (window.imageManager) window.imageManager.deselectImage();
    window.print();
  }

  exportNativePrint() {
    if (window.imageManager) window.imageManager.deselectImage();
    window.print();
  }
}

window.PDFExporter = PDFExporter;
