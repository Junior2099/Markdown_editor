# 📝 Markdown Office Editor

> Um editor visual de **Markdown (.md)** moderno e profissional com interface inspirada no **Microsoft Office Ribbon**, suporte a edição estilo WYSIWYG em folha A4, manipulação avançada de imagens e exportação em **PDF**.

---

## 📌 Sumário

- [Visão Geral](#-visão-geral)
- [Principais Recursos](#-principais-recursos)
- [Tecnologias Utilizadas](#-tecnologias-utilizadas)
- [Estrutura do Projeto](#-estrutura-do-projeto)
- [Como Executar](#-como-executar)
- [Modos de Exibição](#-modos-de-exibição)
- [Atalhos de Teclado](#-atalhos-de-teclado)
- [Licença](#-licença)

---

## 🚀 Visão Geral

O **Markdown Office** une a simplicidade e portabilidade do formato Markdown com a experiência rica e familiar dos editores de texto tradicionais estilo Microsoft Word / Office. 

Com ele, você pode criar, editar e visualizar documentos Markdown diretamente em uma página que simula papel A4 real, com réguas graduadas, controle preciso de tipografia, tabelas e manipulação completa de imagens (com corte, redimensionamento em centímetros e ajuste de bordas).

---

## ✨ Principais Recursos

### 🖥️ Interface Estilo Microsoft Office (Ribbon Bar)
- **Aba Início**: Formatação rápida de fonte, tamanho, estilo (negrito, itálico, sublinhado, tachado), cor de texto, cor de realce, alinhamentos, recuos, espaçamento e listas.
- **Aba Inserir**: Inserção de imagens, tabelas (com seletor visual de matriz), links, citações, blocos de código, divisores (`<hr>`) e checklist.
- **Aba Formatar Imagem (Contextual)**: Ativada automaticamente ao selecionar uma imagem no documento. Permite ajustar largura e altura (em cm e px), aplicar crop/corte preciso, bordas, sombras e estilar a imagem.
- **Aba Exibir**: Alternância entre **Modo Papel A4** e **Modo Código Dividido (Split View)**, exibição de réguas e controle de zoom.
- **Aba Exportar**: Salvar o arquivo no formato nativo `.md` ou exportar o documento diagramado diretamente em **PDF** formatado.

### 📄 Manipulação de Documentos & Edição
- **Simulação de Página A4**: Visualização real de impressão em página A4 com réguas graduadas (superior e lateral).
- **Modo Split View**: Edição lado a lado entre o editor visual e o código-fonte Markdown bruto em tempo real.
- **Importação e Exportação**:
  - Abertura de arquivos `.md` locais.
  - Download automático no formato `.md` (usando conversão bidirecional via Marked.js e Turndown.js).
  - Exportação fiel para **PDF** preservando estilos e layout de página A4.

### 🖼️ Manipulação Avançada de Imagens
- **Corte de Imagem (Crop)**: Ferramenta de corte integrada com suporte a Cropper.js.
- **Dimensionamento em Centímetros**: Ajuste exato das dimensões de imagens (largura e altura em cm/px).
- **Formatos e Molduras**: Ajuste de raio de borda (Border Radius), estilos de borda, sombras e alinhamento de texto em volta da imagem.

### 🌙 Tema Claro e Escuro
- Suporte a alternância de temas (Light Mode / Dark Mode) adaptando toda a interface do Office e a área do documento.

### 📊 Barra de Status Dinâmica
- Contador em tempo real de palavras e caracteres.
- Indicador de modo de exibição atual e nível de zoom da folha.

---

## 🛠️ Tecnologias Utilizadas

O projeto foi construído utilizando tecnologias web puras (Vanilla HTML/CSS/JS) para máxima performance, leveza e facilidade de execução:

- **HTML5 & CSS3 Vanilla**: Layouts responsivos, CSS Variables para temas, sistema de abas Ribbon e folha A4 em CSS pura.
- **JavaScript (ES6+)**: Arquitetura orientada a objetos com gerenciadores desacoplados.
- **[Marked.js](https://marked.js.org/)**: Parser rápido de Markdown para HTML.
- **[Turndown.js](https://github.com/mixmark-io/turndown)**: Conversor de HTML editado de volta para sintaxe limpa de Markdown.
- **[Cropper.js](https://fengyuanchen.github.io/cropperjs/)**: Biblioteca para corte e edição de imagens.
- **[html2pdf.js](https://github.com/eKoopmans/html2pdf.js)**: Geração de documentos PDF a partir do DOM HTML.
- **[Lucide Icons](https://lucide.dev/)**: Conjunto de ícones vetoriais modernos.

---

## 📂 Estrutura do Projeto

```
projeto_md/
├── index.html              # Estrutura principal da aplicação e interface Ribbon
├── assets/                 # Imagens, favicons e recursos estáticos
├── css/                    # Estilos CSS divididos por componentes
│   ├── main.css            # Estilos globais e variáveis de tema
│   ├── ribbon.css          # Estilização da barra de ferramentas Office (Ribbon)
│   ├── canvas.css          # Estilos da folha A4, réguas e editor
│   ├── modal.css           # Estilos das janelas modais (Crop, inserção)
│   └── toast.css           # Notificações estilo Toast
├── js/                     # Módulos JavaScript da aplicação
│   ├── app.js              # Módulo orquestrador da aplicação (OfficeApp)
│   ├── editor.js           # Gerenciamento de comandos e execução de formatação WYSIWYG
│   ├── markdownEngine.js   # Conversão entre HTML e Markdown
│   ├── imageManager.js     # Gerenciamento de seleção e interação com imagens
│   ├── imageCropper.js     # Integração com a ferramenta de corte Cropper.js
│   ├── imageFormat.js      # Formatação de dimensão, bordas e alinhamento de imagem
│   ├── pdfExporter.js      # Exportação da folha A4 para PDF
│   └── utils.js            # Utilitários gerais e tratamento de arquivos
└── lib/                    # Dependências locais minificadas (Cropper, html2pdf, Lucide, Marked, Turndown)
```

---

## 📖 Como Executar

Por ser um projeto web estático, você **não precisa instalar pacotes Node.js ou gerenciadores de dependência**.

1. **Clonar ou Baixar o Repositório**:
   ```bash
   git clone https://github.com/seu-usuario/projeto_md.git
   ```

2. **Abrir o Projeto**:
   - Basta abrir o arquivo `index.html` em qualquer navegador web moderno (Chrome, Edge, Firefox, Brave, Safari).
   - Ou utilize uma extensão de servidor local como o **Live Server** no VS Code:
     - Clique com o botão direito no `index.html` e selecione **Open with Live Server**.

---

## 👁️ Modos de Exibição

1. **Modo Papel (Paper A4 View)**:
   - Exibe a folha com proporção exata de uma página A4 (com margens e réguas).
   - Ideal para quem deseja diagramar documentos para impressão ou PDF.

2. **Modo Dividido (Split View)**:
   - Exibe a folha A4 de um lado e o código Markdown fonte em um editor de texto simples do outro lado.
   - Qualquer alteração em um lado atualiza o outro em tempo real.

---

## ⌨️ Atalhos de Teclado

| Atalho | Ação |
| :--- | :--- |
| `Ctrl` + `S` | Salvar documento como `.md` |
| `Ctrl` + `Z` | Desfazer alteração |
| `Ctrl` + `Y` | Refazer alteração |
| `Ctrl` + `B` | Aplicar Negrito |
| `Ctrl` + `I` | Aplicar Itálico |
| `Ctrl` + `U` | Aplicar Sublinhado |

---

## 📄 Licença

Este projeto está sob a licença [MIT](LICENSE). Fique à vontade para utilizar, modificar e distribuir.
