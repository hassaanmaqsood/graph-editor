/**
 * @fileoverview Graph Editor Web Component (generated from src/)
 * A lightweight, customizable node-based graph editor with zero dependencies.
 * @version 1.0.0
 * @license MIT
 */
(function (globalScope) {
  'use strict';

  /**
   * Default shadow DOM stylesheet for GraphEditor.
   * Follows the OpenCAD Design System:
   * - Single typeface family: IBM Plex Mono
   * - Single accent hue: Cobalt Azure (Hue 212deg: #0C71E4, #0A50A8, #5AA9FF)
   * - Single unified surface per node with generous negative space and zero nested boxes
   * @returns {string}
   */
  function getEditorStyles() {
    return `
        * {
          box-sizing: border-box;
        }

        :host {
          display: block;
          width: 100%;
          height: 100%;
          position: relative;
          overflow: hidden;
          outline: none;

          /* Typography */
          --font-mono: 'IBM Plex Mono', ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace;
          font-family: var(--font-mono);

          /* Cobalt Azure Accent (Hue = 212deg, 3 shades only) */
          --accent: #0C71E4;
          --accent-deep: #0A50A8;
          --accent-soft: #5AA9FF;

          /* Dark Mode Surface & Ink (default) */
          --background-color: #09090B;
          --grid-color: #1F1F23;
          --node-bg: #141417;
          --node-border: rgba(255, 255, 255, 0.08);
          --node-text: #F4F4F5;
          --node-text-muted: #A1A1AA;
          --node-header-bg: transparent;
          --edge-color: var(--accent);
          --edge-width: 2;
          --edge-hover-color: var(--accent-soft);
          --selected-color: var(--accent-soft);
          --selected-width: 2.5;
          --port-color: var(--accent);
          --port-size: 0.75rem;
          --port-hover-scale: 1.25;

          /* Node styling */
          --node-border-radius: 10px;
          --node-border-width: 1px;
          --node-padding: 0.75rem 0.875rem;
          --node-gap: 0.75rem;
          --node-min-width: 210px;
          --node-shadow: none;

          /* Typography hierarchy */
          --node-title-size: 0.75rem;
          --node-title-weight: 600;
          --node-title-max-width: 18ch;

          /* Port styling */
          --port-border-radius: 50%;
          --port-shadow: none;
          --input-port-offset: -50%;
          --output-port-offset: 50%;

          /* Edge styling */
          --edge-temporary-color: #71717A;
          --edge-temporary-dash: 5, 5;

          /* Transition timing */
          --transition-duration: 0.12s;
          --transition-timing: ease;
        }

        :host([data-theme="light"]) {
          --background-color: #FFFFFF;
          --grid-color: #E4E4E7;
          --node-bg: #F7F7F8;
          --node-border: rgba(24, 24, 27, 0.08);
          --node-text: #18181B;
          --node-text-muted: #52525B;
          --node-header-bg: transparent;
          --node-shadow: none;
          --edge-temporary-color: #A1A1AA;
        }

        .graph-editor {
          width: 100%;
          height: 100%;
          background-color: var(--background-color);
          position: relative;
          border-radius: var(--node-border-radius);
          overflow: hidden;
          font-family: var(--font-mono);
        }

        .canvas-container {
          width: 100%;
          height: 100%;
          position: relative;
          overflow: hidden;
          touch-action: none;
        }

        .grid-canvas {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          z-index: 0;
        }

        .canvas {
          position: absolute;
          top: 0;
          left: 0;
          min-width: 100%;
          min-height: 100%;
          cursor: grab;
          touch-action: none;
          z-index: 1;
        }

        .canvas.dragging {
          cursor: grabbing;
        }

        .edges-layer {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          overflow: visible;
          transform-origin: 0 0;
          z-index: 2;
        }

        .edges-layer path {
          pointer-events: stroke;
          stroke-width: var(--edge-width);
        }

        .nodes-layer {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          transform-origin: 0 0;
          z-index: 1;
        }

        /* Node Styles - Single Unified Surface, Zero Nested Boxes */
        .node {
          position: absolute;
          display: flex;
          flex-direction: column;
          min-width: var(--node-min-width);
          user-select: none;
          pointer-events: all;
          background-color: var(--node-bg);
          border: var(--node-border-width) solid var(--node-border-color, var(--node-border));
          border-radius: var(--node-border-radius);
          transition: border-color var(--transition-duration) var(--transition-timing),
                      box-shadow var(--transition-duration) var(--transition-timing);
          overflow: hidden;
          font-family: var(--font-mono);
        }

        .node.selected {
          border-color: var(--selected-color);
          box-shadow: 0 0 0 1px var(--selected-color);
        }

        /* Node Header (Title Bar — typographic hierarchy, no nested border box) */
        .node-header {
          display: flex;
          align-items: center;
          width: 100%;
          padding: 0.625rem 0.875rem 0.375rem;
          background: var(--node-header-bg);
          cursor: move;
        }

        .node-header:active {
          cursor: grabbing;
        }

        .node-header .title {
          flex: 1;
          font-family: var(--font-mono);
          font-weight: var(--node-title-weight);
          font-size: var(--node-title-size);
          letter-spacing: 0.04em;
          text-transform: uppercase;
          color: var(--node-text);
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          text-align: left;
        }

        /* Node Body - Three Column Layout with generous negative space */
        .node-body {
          display: flex;
          flex-direction: row;
          gap: 0.5rem;
          padding: 0.375rem 0.875rem 0.75rem;
          min-height: 2.25rem;
          align-items: stretch;
        }

        /* Port Columns */
        .ports-column {
          display: flex;
          flex-direction: column;
          justify-content: space-around;
          gap: var(--port-spacing, 0.5rem);
          min-width: fit-content;
        }

        .ports-column.inputs {
          padding-left: 0;
          align-items: flex-start;
        }

        .ports-column.outputs {
          padding-right: 0;
          align-items: flex-end;
        }

        /* Port Row - Socket + Label */
        .port-row {
          display: flex;
          align-items: center;
          gap: 0.45rem;
          position: relative;
        }

        .inputs .port-row {
          flex-direction: row;
        }

        .outputs .port-row {
          flex-direction: row;
          justify-content: flex-end;
        }

        /* Port Labels */
        .port-label {
          font-family: var(--font-mono);
          font-size: var(--port-label-size, 0.72rem);
          font-weight: 400;
          color: var(--port-label-color, var(--node-text-muted));
          white-space: nowrap;
          user-select: none;
          transition: color var(--transition-duration) var(--transition-timing);
        }

        .port-row:hover .port-label {
          color: var(--node-text);
        }

        .inputs .port-label {
          text-align: left;
        }

        .outputs .port-label {
          text-align: right;
        }

        /* Port Sockets */
        .port {
          width: var(--port-size);
          height: var(--port-size);
          border-radius: var(--port-border-radius);
          background: var(--port-color);
          cursor: crosshair;
          flex-shrink: 0;
          transition: transform var(--transition-duration) var(--transition-timing),
                      background-color var(--transition-duration) var(--transition-timing),
                      box-shadow var(--transition-duration) var(--transition-timing);
          position: relative;
          z-index: 10;
        }

        .port:hover {
          transform: scale(var(--port-hover-scale));
          background: var(--accent-soft);
        }

        .port.connecting {
          background: var(--accent-deep);
        }

        .port.hover {
          background-color: var(--edge-hover-color);
          transform: scale(var(--port-hover-scale));
        }

        /* Inline Port Inputs */
        .port-input {
          font-family: var(--font-mono);
          font-size: 0.7rem;
          font-weight: 500;
          font-variant-numeric: tabular-nums;
          color: var(--node-text);
          background: var(--background-color);
          border: 1px solid var(--node-border);
          border-radius: 6px;
          padding: 0.22rem 0.45rem;
          min-width: 96px;
          max-width: 150px;
          outline: none;
          transition: border-color var(--transition-duration) var(--transition-timing),
                      opacity var(--transition-duration) var(--transition-timing);
        }

        .port-input:focus {
          border-color: var(--accent);
        }

        .port-input[type="checkbox"] {
          min-width: 0;
          width: 14px;
          height: 14px;
          padding: 0;
          accent-color: var(--accent);
          cursor: pointer;
        }

        .port-input[type="color"] {
          min-width: 34px;
          width: 34px;
          height: 22px;
          padding: 1px;
          cursor: pointer;
        }

        .port-input[type="range"] {
          min-width: 90px;
          padding: 0;
          border: none;
          background: transparent;
          accent-color: var(--accent);
          cursor: pointer;
        }

        .port-input[type="file"] {
          max-width: 205px;
          padding: 0.16rem 0.35rem;
          font-size: 0.65rem;
          cursor: pointer;
        }

        .port-input[type="file"]::file-selector-button {
          font-family: var(--font-mono);
          font-size: 0.65rem;
          font-weight: 500;
          color: #ffffff;
          background: var(--accent);
          border: none;
          border-radius: 4px;
          padding: 0.15rem 0.4rem;
          margin-right: 0.35rem;
          cursor: pointer;
        }

        textarea.port-input {
          min-width: 130px;
          resize: vertical;
          line-height: 1.35;
        }

        .port-row.connected .port-input,
        .port-input:disabled {
          opacity: 0.42;
          cursor: not-allowed;
          border-style: dashed;
        }

        .port-row.connected .port-input[type="file"]::file-selector-button {
          background: var(--node-text-muted);
          cursor: not-allowed;
        }

        /* Display Column (Middle) */
        .display-column {
          flex: 1;
          display: flex;
          flex-direction: column;
          min-width: 24px;
          overflow: hidden;
          align-self: stretch;
        }

        .display {
          flex: 1;
          display: flex;
          flex-direction: column;
          font-family: var(--font-mono);
          font-size: 0.75rem;
          font-variant-numeric: tabular-nums;
          color: var(--node-text-muted);
        }

        .display:empty {
          min-height: 0;
        }

        /* Modern Layout Styles */
        :host([data-layout="modern"]) .node {
          min-width: 190px;
          overflow: visible;
        }

        :host([data-layout="modern"]) .node-header {
          padding: 0.65rem 1rem 0.4rem;
        }

        :host([data-layout="modern"]) .node-header .title {
          font-weight: 600;
          letter-spacing: 0.05em;
          text-align: center;
        }

        :host([data-layout="modern"]) .node-body {
          display: grid;
          grid-template-columns: auto 1fr auto;
          grid-template-rows: auto auto;
          padding: 0.5rem 0;
          gap: 0.5rem;
        }

        :host([data-layout="modern"]) .display-column {
          grid-column: 1 / -1;
          grid-row: 1;
          padding: 0 0.875rem;
          min-width: 0;
        }

        :host([data-layout="modern"]) .ports-column.inputs {
          grid-column: 1;
          grid-row: 2;
        }

        :host([data-layout="modern"]) .ports-column.outputs {
          grid-column: 3;
          grid-row: 2;
        }

        :host([data-layout="modern"]) .port {
          width: 12px;
          height: 12px;
          border: 2px solid var(--node-bg);
        }

        :host([data-layout="modern"]) .port.input {
          transform: translateX(-50%);
        }

        :host([data-layout="modern"]) .port.output {
          transform: translateX(50%);
        }

        :host([data-layout="modern"]) .port.input:hover,
        :host([data-layout="modern"]) .port.input.hover {
          transform: translateX(-50%) scale(1.3);
        }

        :host([data-layout="modern"]) .port.output:hover,
        :host([data-layout="modern"]) .port.output.hover {
          transform: translateX(50%) scale(1.3);
        }

        /* Edge styles */
        .edge {
          fill: none;
          stroke: var(--edge-stroke, var(--edge-color));
          stroke-width: var(--edge-width);
          stroke-linecap: round;
          cursor: pointer;
          transition: stroke var(--transition-duration) var(--transition-timing);
        }

        .edge:hover {
          stroke: var(--edge-hover-color);
        }

        .edge.temporary {
          stroke: var(--edge-temporary-color);
          stroke-dasharray: var(--edge-temporary-dash);
          pointer-events: none;
        }

        .edge.selected {
          stroke: var(--selected-color);
          stroke-width: var(--selected-width);
        }

        ::slotted([slot="toolbar"]) {
          position: absolute;
          top: 1.25rem;
          left: 1.25rem;
          z-index: 1000;
        }

        ::slotted([slot="library"]) {
          position: absolute;
          right: 0;
          top: 0;
          height: 100%;
          z-index: 999;
        }
      `;
  }

  const BLOCKED_TAGS = new Set([
    'SCRIPT',
    'IFRAME',
    'OBJECT',
    'EMBED',
    'APPLET',
    'LINK',
    'STYLE',
    'META',
    'BASE',
    'FORM'
  ]);

  const URL_ATTRS = new Set(['href', 'src', 'xlink:href', 'action', 'formaction', 'poster']);

  function isUnsafeUrl(value) {
    const normalized = String(value).replace(/[\u0000-\u001F\s]+/g, '').toLowerCase();
    return (
      normalized.startsWith('javascript:') ||
      normalized.startsWith('vbscript:') ||
      normalized.startsWith('data:text/html')
    );
  }

  /**
   * Sanitize untrusted HTML content before injecting into a node's display container.
   * Uses native DOM <template> parsing in browsers and falls back to regex stripping in non-DOM environments.
   * @param {string} html
   * @returns {string}
   */
  function sanitizeHTML(html) {
    if (html == null) return '';
    const input = String(html);
    if (!input) return '';

    if (typeof document !== 'undefined' && typeof document.createElement === 'function') {
      const template = document.createElement('template');
      if (template && template.content) {
        template.innerHTML = input;
        sanitizeNodeTree(template.content);
        return template.innerHTML;
      }
    }

    // Fallback for non-DOM environments
    return input
      .replace(/<(script|iframe|object|embed|applet|style|link|meta|base|form)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
      .replace(/<(script|iframe|object|embed|applet|style|link|meta|base|form)\b[^>]*\/?>/gi, '')
      .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
      .replace(/(href|src|action|formaction)\s*=\s*(["'])\s*(?:javascript|vbscript|data:text\/html):[^"']*\2/gi, '');
  }

  function sanitizeNodeTree(root) {
    const children = Array.from(root.childNodes || []);
    for (const child of children) {
      if (child.nodeType === 1) {
        const tagName = (child.tagName || '').toUpperCase();
        if (BLOCKED_TAGS.has(tagName)) {
          child.remove();
          continue;
        }

        const attrs = Array.from(child.attributes || []);
        for (const attr of attrs) {
          const name = attr.name.toLowerCase();
          if (name.startsWith('on') || name === 'srcdoc') {
            child.removeAttribute(attr.name);
          } else if (URL_ATTRS.has(name) && isUnsafeUrl(attr.value)) {
            child.removeAttribute(attr.name);
          }
        }

        sanitizeNodeTree(child);
      }
    }
  }

  const BaseHTMLElement = typeof HTMLElement !== 'undefined' ? HTMLElement : class {};

  /**
   * GraphEditor Web Component
   * A lightweight, customizable node-based graph editor with zero dependencies.
   *
   * @class GraphEditor
   * @extends HTMLElement
   */
  class GraphEditor extends BaseHTMLElement {
    constructor() {
      super();
      if (typeof this.attachShadow === 'function') {
        this.attachShadow({ mode: 'open' });
      }

      // Graph state
      /** @type {Map<string, {element: HTMLElement, data: Object}>} */
      this.nodes = new Map();

      /** @type {Map<string, {sourceNode: string, targetNode: string, sourcePort: string, targetPort: string, element: SVGPathElement}>} */
      this.edges = new Map();

      /** @type {Map<string, Set<string>>} Adjacency index: nodeId -> Set<edgeId> */
      this._nodeEdges = new Map();

      /** @type {HTMLElement|SVGPathElement|null} */
      this.selectedElement = null;

      /** @type {Object|null} */
      this.currentEdge = null;

      /** @type {{x: number, y: number}} */
      this.canvasOffset = { x: 0, y: 0 };

      /** @type {number} */
      this.scale = 1;

      /** @type {number} */
      this.nodeIdCounter = 0;

      // Interaction state (component-level, zero per-node document listeners)
      this._panState = null;
      this._dragState = null;
      /** @type {Map<number, {clientX: number, clientY: number, pointerType: string}>} */
      this._activePointers = new Map();
      this._pinchState = null;
      this._initialized = false;
      this._resizeObserver = null;
      this._nodeResizeObserver = null;

      // Bound document/host handlers for clean teardown in disconnectedCallback
      this._onDocumentPointerMove = this._handleDocumentPointerMove.bind(this);
      this._onDocumentPointerUp = this._handleDocumentPointerUp.bind(this);
      this._onKeyDown = this._handleKeyDown.bind(this);

      // Configuration
      /** @type {Object} */
      this.config = {
        snapRadius: 30,
        gridSize: 20,
        showGrid: true,
        edgeStyle: 'bezier', // 'bezier' | 'straight' | 'step'
        theme: 'dark', // 'dark' | 'light'
        zoomSpeed: 0.1,
        minZoom: 0.1,
        maxZoom: 3,
        zoomToMouse: true,
        enableKeyboardShortcuts: true,
        nodeLayout: 'classic', // 'classic' | 'modern'
        validatePortTypes: false,
        allowUnsafeHTML: false,
        enablePortInputs: true,
        disableConnectedPortInputs: true
      };
    }

    connectedCallback() {
      if (typeof this.hasAttribute === 'function' && !this.hasAttribute('tabindex')) {
        this.setAttribute('tabindex', '0');
      }

      if (!this._initialized) {
        this.render();
        this.applyCustomStylesheet();
        this._initialized = true;
      }

      this._syncHostAttributes();
      this._attachGlobalListeners();
      this._setupResizeObserver();

      if (this.config.showGrid) {
        this.drawGrid();
      }

      if (typeof document !== 'undefined' && document.fonts?.ready) {
        document.fonts.ready.then(() => {
          if (this.isConnected !== false) {
            this.updateAllEdges();
          }
        });
      }

      this.dispatchEvent(new CustomEvent('editor-ready', { detail: this }));
    }

    disconnectedCallback() {
      this._detachGlobalListeners();
      if (this._resizeObserver) {
        this._resizeObserver.disconnect();
        this._resizeObserver = null;
      }
      if (this._nodeResizeObserver) {
        this._nodeResizeObserver.disconnect();
        this._nodeResizeObserver = null;
      }
      this._panState = null;
      this._dragState = null;
      this._pinchState = null;
      this._activePointers.clear();
      if (this.currentEdge) {
        this.currentEdge.element?.remove();
        this.currentEdge = null;
      }
    }

    _syncHostAttributes() {
      if (typeof this.setAttribute === 'function') {
        this.setAttribute('data-theme', this.config.theme || 'dark');
        this.setAttribute('data-layout', this.config.nodeLayout || 'classic');
      }
    }

    _attachGlobalListeners() {
      if (typeof document !== 'undefined') {
        document.addEventListener('pointermove', this._onDocumentPointerMove);
        document.addEventListener('pointerup', this._onDocumentPointerUp);
        document.addEventListener('pointercancel', this._onDocumentPointerUp);
      }
      if (typeof this.addEventListener === 'function') {
        this.addEventListener('keydown', this._onKeyDown);
      }
    }

    _detachGlobalListeners() {
      if (typeof document !== 'undefined') {
        document.removeEventListener('pointermove', this._onDocumentPointerMove);
        document.removeEventListener('pointerup', this._onDocumentPointerUp);
        document.removeEventListener('pointercancel', this._onDocumentPointerUp);
      }
      if (typeof this.removeEventListener === 'function') {
        this.removeEventListener('keydown', this._onKeyDown);
      }
    }

    _setupResizeObserver() {
      if (typeof ResizeObserver === 'undefined' || !this.gridCanvas) return;
      if (this._resizeObserver) {
        this._resizeObserver.disconnect();
      }
      this._resizeObserver = new ResizeObserver(() => {
        if (this.config.showGrid) {
          this.drawGrid();
        }
      });
      this._resizeObserver.observe(this);

      if (this._nodeResizeObserver) {
        this._nodeResizeObserver.disconnect();
      }
      this._nodeResizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          if (entry.target?.classList?.contains('node')) {
            this.updateConnectedEdges(entry.target);
          }
        }
      });
      this.nodes.forEach((nodeObj) => this._nodeResizeObserver.observe(nodeObj.element));
    }

    /**
     * Apply custom stylesheets from light DOM slots
     * @private
     */
    applyCustomStylesheet() {
      const styleSlot = this.querySelector('style[slot="stylesheet"]');
      if (styleSlot) {
        const styleElement = document.createElement('style');
        styleElement.textContent = styleSlot.textContent;
        this.shadowRoot.appendChild(styleElement);
      }

      const linkSlot = this.querySelector('link[slot="stylesheet"]');
      if (linkSlot) {
        const href = linkSlot.getAttribute('href');
        if (href) {
          const linkElement = document.createElement('link');
          linkElement.rel = 'stylesheet';
          linkElement.href = href;
          this.shadowRoot.appendChild(linkElement);
        }
      }
    }

    render() {
      this.shadowRoot.innerHTML = `
        <style>${this.getStyles()}</style>
        <div class="graph-editor">
          <div class="canvas-container">
            <canvas class="grid-canvas"></canvas>
            <div class="canvas" part="canvas">
              <div class="nodes-layer" part="nodes-layer"></div>
              <svg class="edges-layer" part="edges-layer"></svg>
            </div>
          </div>
          <slot name="toolbar"></slot>
          <slot name="library"></slot>
        </div>
      `;

      this.canvas = this.shadowRoot.querySelector('.canvas');
      this.nodesLayer = this.shadowRoot.querySelector('.nodes-layer');
      this.edgesLayer = this.shadowRoot.querySelector('.edges-layer');
      this.gridCanvas = this.shadowRoot.querySelector('.grid-canvas');

      this.setupEventListeners();
    }

    getStyles() {
      return getEditorStyles();
    }

    drawGrid() {
      if (!this.gridCanvas) return;
      const ctx = this.gridCanvas.getContext('2d');
      if (!ctx) return;

      const rect = this.gridCanvas.getBoundingClientRect();
      const width = rect.width;
      const height = rect.height;
      if (width <= 0 || height <= 0) return;

      const dpr = (typeof window !== 'undefined' && window.devicePixelRatio) || 1;
      const targetWidth = Math.round(width * dpr);
      const targetHeight = Math.round(height * dpr);

      if (this.gridCanvas.width !== targetWidth || this.gridCanvas.height !== targetHeight) {
        this.gridCanvas.width = targetWidth;
        this.gridCanvas.height = targetHeight;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const gridColor =
        (typeof getComputedStyle === 'function'
          ? getComputedStyle(this).getPropertyValue('--grid-color').trim()
          : '') || (this.config.theme === 'light' ? '#e0e0e0' : '#333');

      ctx.strokeStyle = gridColor;
      ctx.lineWidth = 1;

      const scaledGridSize = Math.max(4, this.config.gridSize * this.scale);
      const offsetX = ((this.canvasOffset.x % scaledGridSize) + scaledGridSize) % scaledGridSize;
      const offsetY = ((this.canvasOffset.y % scaledGridSize) + scaledGridSize) % scaledGridSize;

      // Batch all grid lines into a single draw call
      ctx.beginPath();
      for (let x = offsetX; x < width; x += scaledGridSize) {
        const px = Math.round(x) + 0.5;
        ctx.moveTo(px, 0);
        ctx.lineTo(px, height);
      }
      for (let y = offsetY; y < height; y += scaledGridSize) {
        const py = Math.round(y) + 0.5;
        ctx.moveTo(0, py);
        ctx.lineTo(width, py);
      }
      ctx.stroke();
    }

    setupEventListeners() {
      if (!this.canvas) return;

      const canvasContainer = this.shadowRoot.querySelector('.canvas-container');

      // Track all active pointers in capture phase so two-finger pinch works even if a finger lands on a node/port
      if (canvasContainer) {
        canvasContainer.addEventListener(
          'pointerdown',
          (e) => {
            const pointerId = e.pointerId ?? 0;
            this._activePointers.set(pointerId, {
              clientX: e.clientX,
              clientY: e.clientY,
              pointerType: e.pointerType || 'mouse'
            });

            if (this._activePointers.size === 2) {
              this._startPinchZoom();
            }
          },
          { capture: true }
        );
      }

      if (this.edgesLayer) {
        this.edgesLayer.addEventListener('pointerdown', (e) => {
          if (!e.target?.classList?.contains('edge')) return;
          if (typeof this.shadowRoot?.elementsFromPoint !== 'function') return;

          const stack = this.shadowRoot.elementsFromPoint(e.clientX, e.clientY);
          const port = stack.find((el) => el.classList?.contains('port'));
          if (!port) return;

          const node = port.closest('.node');
          if (!node) return;

          e.stopPropagation();
          e.preventDefault();
          const portId = port.dataset.portId;
          const portType = port.classList.contains('output') ? 'output' : 'input';
          this.startEdgeCreation(node, port, portId, portType, this.getPortPosition(port));
        });
      }

      this.canvas.addEventListener('pointerdown', (e) => {
        // Focus editor for focus-scoped keyboard shortcuts unless interacting with an input
        const tag = e.target?.tagName;
        if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT' && !e.target?.isContentEditable) {
          if (typeof this.focus === 'function') {
            this.focus({ preventScroll: true });
          }
        }

        if (this._activePointers.size >= 2) {
          return;
        }

        // Only start panning if clicking on empty canvas
        if (e.target === this.canvas || e.target === this.nodesLayer) {
          this._panState = {
            startX: e.clientX - this.canvasOffset.x,
            startY: e.clientY - this.canvasOffset.y
          };
          this.canvas.classList.add('dragging');
          this.clearSelection();
        }
      });

      if (canvasContainer) {
        canvasContainer.addEventListener(
          'wheel',
          (e) => {
            e.preventDefault();

            let deltaY = Number(e.deltaY) || 0;
            if (deltaY === 0) return;

            // Normalize line/page wheel modes to pixels
            if (e.deltaMode === 1) deltaY *= 16;
            else if (e.deltaMode === 2) deltaY *= 400;

            const zoomSpeed = this.config.zoomSpeed || 0.1;
            let factor;
            if (e.ctrlKey) {
              // Trackpad pinch-to-zoom (and Ctrl+Wheel) sends smaller continuous deltaY with ctrlKey=true
              const clamped = Math.max(-100, Math.min(100, deltaY));
              factor = Math.exp(-clamped * zoomSpeed * 0.08);
            } else {
              // Standard mouse wheel or two-finger touchpad scroll
              const clamped = Math.max(-300, Math.min(300, deltaY));
              factor = Math.exp((-clamped / 100) * zoomSpeed);
            }

            const newScale = this.scale * factor;
            if (this.config.zoomToMouse) {
              this.zoomToPoint(newScale, e.clientX, e.clientY);
            } else {
              this.setZoom(newScale);
            }
          },
          { passive: false }
        );

        // Safari macOS trackpad / iOS touch gesture events
        let gestureStartScale = 1;
        canvasContainer.addEventListener(
          'gesturestart',
          (e) => {
            e.preventDefault();
            gestureStartScale = this.scale;
          },
          { passive: false }
        );
        canvasContainer.addEventListener(
          'gesturechange',
          (e) => {
            e.preventDefault();
            const targetScale = gestureStartScale * (Number(e.scale) || 1);
            if (this.config.zoomToMouse && Number.isFinite(e.clientX) && Number.isFinite(e.clientY)) {
              this.zoomToPoint(targetScale, e.clientX, e.clientY);
            } else {
              this.setZoom(targetScale);
            }
          },
          { passive: false }
        );
        canvasContainer.addEventListener(
          'gestureend',
          (e) => {
            e.preventDefault();
          },
          { passive: false }
        );
      }
    }

    _startPinchZoom() {
      const pointers = Array.from(this._activePointers.values());
      if (pointers.length < 2) return;

      // Cancel any single-pointer interaction
      this._panState = null;
      this._dragState = null;
      this.canvas?.classList.remove('dragging');
      if (this.currentEdge) {
        this.currentEdge.element?.remove();
        this.currentEdge = null;
        this.shadowRoot?.querySelectorAll('.port.hover').forEach((p) => p.classList.remove('hover'));
      }

      const [p1, p2] = pointers;
      const distance = Math.hypot(p2.clientX - p1.clientX, p2.clientY - p1.clientY);
      if (distance <= 0) return;

      const rect = this.getBoundingClientRect();
      const midX = (p1.clientX + p2.clientX) / 2 - rect.left;
      const midY = (p1.clientY + p2.clientY) / 2 - rect.top;

      this._pinchState = {
        initialDistance: distance,
        initialScale: this.scale,
        anchorCanvasX: (midX - this.canvasOffset.x) / this.scale,
        anchorCanvasY: (midY - this.canvasOffset.y) / this.scale
      };
    }

    _updatePinchZoom() {
      if (!this._pinchState || this._activePointers.size < 2) return;

      const [p1, p2] = Array.from(this._activePointers.values());
      const distance = Math.hypot(p2.clientX - p1.clientX, p2.clientY - p1.clientY);
      if (distance <= 0) return;

      const rawScale = this._pinchState.initialScale * (distance / this._pinchState.initialDistance);
      const clampedScale = Math.max(this.config.minZoom, Math.min(this.config.maxZoom, rawScale));

      const rect = this.getBoundingClientRect();
      const midX = (p1.clientX + p2.clientX) / 2 - rect.left;
      const midY = (p1.clientY + p2.clientY) / 2 - rect.top;

      this.scale = clampedScale;
      this.canvasOffset.x = midX - this._pinchState.anchorCanvasX * this.scale;
      this.canvasOffset.y = midY - this._pinchState.anchorCanvasY * this.scale;

      this.updateCanvasPosition();
      if (this.config.showGrid) {
        this.drawGrid();
      }

      this.dispatchEvent(new CustomEvent('zoom-changed', { detail: { scale: this.scale } }));
    }

    _handleDocumentPointerMove(e) {
      const pointerId = e.pointerId ?? 0;
      if (this._activePointers.has(pointerId)) {
        const prev = this._activePointers.get(pointerId);
        this._activePointers.set(pointerId, {
          clientX: e.clientX,
          clientY: e.clientY,
          pointerType: e.pointerType || prev.pointerType
        });
      }

      // 0. Active two-finger pinch zoom (mobile/touchscreen)
      if (this._pinchState && this._activePointers.size >= 2) {
        this._updatePinchZoom();
        return;
      }

      // 1. Active node drag
      if (this._dragState) {
        const dx = (e.clientX - this._dragState.startX) / this.scale;
        const dy = (e.clientY - this._dragState.startY) / this.scale;

        for (const item of this._dragState.items) {
          item.node.style.left = `${item.startX + dx}px`;
          item.node.style.top = `${item.startY + dy}px`;
          this.updateConnectedEdges(item.node);
        }
        return;
      }

      // 2. Active canvas pan
      if (this._panState) {
        this.canvasOffset.x = e.clientX - this._panState.startX;
        this.canvasOffset.y = e.clientY - this._panState.startY;
        this.updateCanvasPosition();
        if (this.config.showGrid) {
          this.drawGrid();
        }
        return;
      }

      // 3. Active edge creation
      if (this.currentEdge) {
        this.updateTemporaryEdge(e);
      }
    }

    _handleDocumentPointerUp(e) {
      const pointerId = e.pointerId ?? 0;
      this._activePointers.delete(pointerId);

      if (this._pinchState) {
        if (this._activePointers.size < 2) {
          this._pinchState = null;
        }
        return;
      }

      if (this._dragState) {
        const primaryNode = this._dragState.primaryNode;
        this._dragState = null;

        this.dispatchEvent(
          new CustomEvent('node-moved', {
            detail: {
              nodeId: primaryNode.dataset.nodeId,
              position: this.getNodePosition(primaryNode)
            }
          })
        );
      }

      if (this._panState) {
        this._panState = null;
        this.canvas?.classList.remove('dragging');
      }

      if (this.currentEdge) {
        this.finalizeEdge(e);
      }
    }

    _handleKeyDown(e) {
      if (!this.config.enableKeyboardShortcuts) return;

      // Ignore when typing in any input/textarea/contenteditable in light or shadow DOM
      const activeElement = typeof document !== 'undefined' ? document.activeElement : null;
      const shadowActiveElement = this.shadowRoot?.activeElement;

      const isEditable = (el) =>
        Boolean(
          el &&
            (el.tagName === 'INPUT' ||
              el.tagName === 'TEXTAREA' ||
              el.tagName === 'SELECT' ||
              el.isContentEditable)
        );

      if (isEditable(activeElement) || isEditable(shadowActiveElement)) {
        return;
      }

      const focusedInput = this.shadowRoot?.querySelector(
        'input:focus, textarea:focus, select:focus, [contenteditable="true"]:focus'
      );
      if (focusedInput) return;

      const hasNodeSelection =
        this.selectedElement && this.selectedElement.classList.contains('node');
      const hasMultipleSelection =
        (this.shadowRoot?.querySelectorAll('.node.selected').length || 0) > 1;

      const panSpeed = e.shiftKey ? 50 : 20;
      const nodeMoveStep = e.shiftKey ? 25 : 10;

      switch (e.key) {
        case 'Delete':
        case 'Backspace':
          if (this.selectedElement || hasMultipleSelection) {
            e.preventDefault();
            this.deleteSelected();
          }
          break;

        case 'ArrowUp':
          e.preventDefault();
          if (hasNodeSelection && !e.ctrlKey && !e.metaKey) {
            this.moveSelectedNodes(0, -nodeMoveStep);
          } else {
            this.canvasOffset.y += panSpeed;
            this.updateCanvasPosition();
            if (this.config.showGrid) this.drawGrid();
          }
          break;

        case 'ArrowDown':
          e.preventDefault();
          if (hasNodeSelection && !e.ctrlKey && !e.metaKey) {
            this.moveSelectedNodes(0, nodeMoveStep);
          } else {
            this.canvasOffset.y -= panSpeed;
            this.updateCanvasPosition();
            if (this.config.showGrid) this.drawGrid();
          }
          break;

        case 'ArrowLeft':
          e.preventDefault();
          if (hasNodeSelection && !e.ctrlKey && !e.metaKey) {
            this.moveSelectedNodes(-nodeMoveStep, 0);
          } else {
            this.canvasOffset.x += panSpeed;
            this.updateCanvasPosition();
            if (this.config.showGrid) this.drawGrid();
          }
          break;

        case 'ArrowRight':
          e.preventDefault();
          if (hasNodeSelection && !e.ctrlKey && !e.metaKey) {
            this.moveSelectedNodes(nodeMoveStep, 0);
          } else {
            this.canvasOffset.x -= panSpeed;
            this.updateCanvasPosition();
            if (this.config.showGrid) this.drawGrid();
          }
          break;

        case 'Tab':
          e.preventDefault();
          if (e.shiftKey) {
            this.selectPreviousNode();
          } else {
            this.selectNextNode();
          }
          break;

        case '+':
        case '=':
          e.preventDefault();
          this.setZoom(this.scale * 1.1);
          break;

        case '-':
        case '_':
          e.preventDefault();
          this.setZoom(this.scale * 0.9);
          break;

        case '0':
          e.preventDefault();
          this.setZoom(1);
          break;

        case 'f':
        case 'F':
          if (!e.ctrlKey && !e.metaKey) {
            e.preventDefault();
            this.fitToView();
          }
          break;

        case 'Escape':
          e.preventDefault();
          this.clearSelection();
          break;

        case 'a':
        case 'A':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            this.selectAllNodes();
          }
          break;
      }
    }

    moveSelectedNodes(dx, dy) {
      const selectedNodes = this.shadowRoot.querySelectorAll('.node.selected');
      selectedNodes.forEach((node) => {
        const currentX = parseFloat(node.style.left) || 0;
        const currentY = parseFloat(node.style.top) || 0;
        node.style.left = `${currentX + dx}px`;
        node.style.top = `${currentY + dy}px`;
        this.updateConnectedEdges(node);
      });
    }

    selectAllNodes() {
      this.clearSelection();
      this.nodes.forEach((nodeObj) => {
        nodeObj.element.classList.add('selected');
      });
      this.selectedElement = this.shadowRoot.querySelector('.node.selected');
      this.dispatchEvent(
        new CustomEvent('selection-changed', {
          detail: { selected: 'multiple', count: this.nodes.size }
        })
      );
    }

    selectNextNode() {
      const nodesArray = Array.from(this.nodes.values()).map((n) => n.element);
      if (nodesArray.length === 0) return;

      let currentIndex = -1;
      if (this.selectedElement && this.selectedElement.classList.contains('node')) {
        currentIndex = nodesArray.indexOf(this.selectedElement);
      }

      const nextIndex = (currentIndex + 1) % nodesArray.length;
      const nextNode = nodesArray[nextIndex];

      this.clearSelection();
      this.selectNode(nextNode);
      this.scrollNodeIntoView(nextNode);
    }

    selectPreviousNode() {
      const nodesArray = Array.from(this.nodes.values()).map((n) => n.element);
      if (nodesArray.length === 0) return;

      let currentIndex = -1;
      if (this.selectedElement && this.selectedElement.classList.contains('node')) {
        currentIndex = nodesArray.indexOf(this.selectedElement);
      }

      const prevIndex = currentIndex <= 0 ? nodesArray.length - 1 : currentIndex - 1;
      const prevNode = nodesArray[prevIndex];

      this.clearSelection();
      this.selectNode(prevNode);
      this.scrollNodeIntoView(prevNode);
    }

    scrollNodeIntoView(node) {
      const nodeRect = node.getBoundingClientRect();
      const editorRect = this.getBoundingClientRect();

      const nodeCenterX = nodeRect.left + nodeRect.width / 2;
      const nodeCenterY = nodeRect.top + nodeRect.height / 2;

      const margin = 50;
      if (
        nodeCenterX < editorRect.left + margin ||
        nodeCenterX > editorRect.right - margin ||
        nodeCenterY < editorRect.top + margin ||
        nodeCenterY > editorRect.bottom - margin
      ) {
        const pos = this.getNodePosition(node);
        this.canvasOffset.x =
          editorRect.width / 2 - (pos.x + nodeRect.width / (2 * this.scale)) * this.scale;
        this.canvasOffset.y =
          editorRect.height / 2 - (pos.y + nodeRect.height / (2 * this.scale)) * this.scale;
        this.updateCanvasPosition();
        if (this.config.showGrid) this.drawGrid();
      }
    }

    updateCanvasPosition() {
      const transform = `translate(${this.canvasOffset.x}px, ${this.canvasOffset.y}px) scale(${this.scale})`;
      if (this.nodesLayer) this.nodesLayer.style.transform = transform;
      if (this.edgesLayer) this.edgesLayer.style.transform = transform;
    }

    setZoom(newScale) {
      this.scale = Math.max(this.config.minZoom, Math.min(this.config.maxZoom, newScale));
      this.updateCanvasPosition();
      if (this.config.showGrid) {
        this.drawGrid();
      }
      this.dispatchEvent(new CustomEvent('zoom-changed', { detail: { scale: this.scale } }));
    }

    zoomToPoint(newScale, clientX, clientY) {
      newScale = Math.max(this.config.minZoom, Math.min(this.config.maxZoom, newScale));

      const rect = this.getBoundingClientRect();
      const mouseX = clientX - rect.left;
      const mouseY = clientY - rect.top;

      const canvasX = (mouseX - this.canvasOffset.x) / this.scale;
      const canvasY = (mouseY - this.canvasOffset.y) / this.scale;

      this.scale = newScale;
      this.canvasOffset.x = mouseX - canvasX * this.scale;
      this.canvasOffset.y = mouseY - canvasY * this.scale;

      this.updateCanvasPosition();
      if (this.config.showGrid) {
        this.drawGrid();
      }

      this.dispatchEvent(new CustomEvent('zoom-changed', { detail: { scale: this.scale } }));
    }

    // Node Management
    addNode(nodeData = {}) {
      const nodeId = nodeData.id || this.generateId('node');
      const position = nodeData.position || this.getCenter();
      const storedData = {
        ...nodeData,
        id: nodeId,
        title: nodeData.title ?? 'Node',
        position: { x: position.x, y: position.y },
        inputs: Array.isArray(nodeData.inputs) ? nodeData.inputs.map((p) => ({ ...p })) : [],
        outputs: Array.isArray(nodeData.outputs) ? nodeData.outputs.map((p) => ({ ...p })) : []
      };

      const nodeElement = this.createNodeElement(nodeId, storedData);

      this.nodes.set(nodeId, {
        element: nodeElement,
        data: storedData
      });

      if (!this._nodeEdges.has(nodeId)) {
        this._nodeEdges.set(nodeId, new Set());
      }

      this.nodesLayer.appendChild(nodeElement);
      this._nodeResizeObserver?.observe(nodeElement);

      this.dispatchEvent(
        new CustomEvent('node-added', {
          detail: { nodeId, node: nodeElement, data: storedData }
        })
      );

      return nodeElement;
    }

    createNodeElement(nodeId, data) {
      const node = document.createElement('div');
      node.className = 'node';
      node.setAttribute('part', 'node');
      node.dataset.nodeId = nodeId;
      node.style.left = `${data.position.x}px`;
      node.style.top = `${data.position.y}px`;

      if (data.color) {
        node.style.setProperty('--port-color', data.color);
      }

      // Header (safe textContent — no innerHTML XSS)
      const header = document.createElement('div');
      header.className = 'node-header';
      header.setAttribute('part', 'node-header');

      const titleEl = document.createElement('div');
      titleEl.className = 'title';
      titleEl.textContent = data.title || 'Node';
      header.appendChild(titleEl);

      // Body
      const body = document.createElement('div');
      body.className = 'node-body';
      body.setAttribute('part', 'node-body');

      // Inputs column
      const inputsCol = document.createElement('div');
      inputsCol.className = 'ports-column inputs';
      for (const input of data.inputs || []) {
        inputsCol.appendChild(this._createPortRow(input, 'input', nodeId));
      }

      // Display column
      const displayCol = document.createElement('div');
      displayCol.className = 'display-column';
      const displayEl = document.createElement('div');
      displayEl.className = 'display';
      displayEl.setAttribute('part', 'node-display');
      if (data.content) {
        displayEl.innerHTML = this.config.allowUnsafeHTML
          ? String(data.content)
          : sanitizeHTML(data.content);
      }
      displayCol.appendChild(displayEl);

      // Outputs column
      const outputsCol = document.createElement('div');
      outputsCol.className = 'ports-column outputs';
      for (const output of data.outputs || []) {
        outputsCol.appendChild(this._createPortRow(output, 'output', nodeId));
      }

      body.appendChild(inputsCol);
      body.appendChild(displayCol);
      body.appendChild(outputsCol);

      node.appendChild(header);
      node.appendChild(body);

      this.setupNodeEventListeners(node);
      return node;
    }

    _resolvePortInputConfig(portData) {
      const raw = portData.input ?? portData.inputType;
      if (raw === undefined || raw === null || raw === false) {
        return null;
      }

      const base = typeof raw === 'object' ? { ...raw } : {};
      let kind = typeof raw === 'string' ? raw : base.type;

      if (!kind) {
        const pType = String(portData.type || 'text').toLowerCase();
        if (pType === 'number' || pType === 'int' || pType === 'float') kind = 'number';
        else if (pType === 'boolean' || pType === 'bool' || pType === 'checkbox') kind = 'checkbox';
        else if (
          [
            'text',
            'range',
            'color',
            'file',
            'media',
            'camera',
            'image',
            'video',
            'audio',
            'date',
            'time',
            'datetime-local',
            'email',
            'url',
            'password',
            'search',
            'tel',
            'select',
            'textarea'
          ].includes(pType)
        ) {
          kind = pType;
        } else {
          kind = 'text';
        }
      }

      kind = String(kind).toLowerCase();

      // Media capture & file presets
      let elementTag = 'input';
      let htmlType = kind;
      let accept = base.accept ?? portData.accept;
      let capture = base.capture ?? portData.capture;

      if (kind === 'select' || kind === 'textarea') {
        elementTag = kind;
      } else if (kind === 'slider') {
        htmlType = 'range';
      } else if (kind === 'media') {
        htmlType = 'file';
        if (accept === undefined) accept = 'image/*,video/*,audio/*';
        if (capture === undefined) capture = 'environment';
      } else if (kind === 'camera' || kind === 'image') {
        htmlType = 'file';
        if (accept === undefined) accept = 'image/*';
        if (capture === undefined) capture = 'environment';
      } else if (kind === 'video') {
        htmlType = 'file';
        if (accept === undefined) accept = 'video/*';
        if (capture === undefined) capture = 'environment';
      } else if (kind === 'audio') {
        htmlType = 'file';
        if (accept === undefined) accept = 'audio/*';
        if (capture === undefined) capture = 'user';
      }

      return {
        ...base,
        kind,
        elementTag,
        htmlType,
        accept,
        capture,
        value: base.value !== undefined ? base.value : portData.value !== undefined ? portData.value : base.defaultValue ?? portData.defaultValue,
        placeholder: base.placeholder ?? portData.placeholder,
        min: base.min ?? portData.min,
        max: base.max ?? portData.max,
        step: base.step ?? portData.step,
        multiple: base.multiple ?? portData.multiple,
        rows: base.rows ?? portData.rows,
        options: base.options ?? portData.options,
        disabled: Boolean(base.disabled ?? portData.disabled),
        readonly: Boolean(base.readonly ?? portData.readonly),
        attributes: base.attributes || portData.attributes
      };
    }

    _createPortInputControl(nodeId, portData, labelText) {
      if (!this.config.enablePortInputs) return null;
      const cfg = this._resolvePortInputConfig(portData);
      if (!cfg) return null;

      let control;
      if (cfg.elementTag === 'select') {
        control = document.createElement('select');
        const options = Array.isArray(cfg.options) ? cfg.options : [];
        for (const opt of options) {
          const optionEl = document.createElement('option');
          if (opt && typeof opt === 'object') {
            optionEl.value = String(opt.value ?? opt.label ?? '');
            optionEl.textContent = String(opt.label ?? opt.value ?? '');
          } else {
            optionEl.value = String(opt ?? '');
            optionEl.textContent = String(opt ?? '');
          }
          control.appendChild(optionEl);
        }
        if (cfg.value !== undefined) {
          control.value = String(cfg.value);
        }
      } else if (cfg.elementTag === 'textarea') {
        control = document.createElement('textarea');
        if (cfg.rows != null) control.setAttribute('rows', String(cfg.rows));
        if (cfg.placeholder != null) control.setAttribute('placeholder', String(cfg.placeholder));
        if (cfg.value !== undefined) control.value = String(cfg.value);
      } else {
        control = document.createElement('input');
        control.type = cfg.htmlType;
        control.setAttribute('type', cfg.htmlType);

        if (cfg.placeholder != null) control.setAttribute('placeholder', String(cfg.placeholder));
        if (cfg.min != null) control.setAttribute('min', String(cfg.min));
        if (cfg.max != null) control.setAttribute('max', String(cfg.max));
        if (cfg.step != null) control.setAttribute('step', String(cfg.step));
        if (cfg.accept != null) control.setAttribute('accept', String(cfg.accept));
        if (cfg.capture !== undefined && cfg.capture !== false) {
          control.setAttribute('capture', cfg.capture === true ? 'environment' : String(cfg.capture));
        }
        if (cfg.multiple) {
          control.multiple = true;
          control.setAttribute('multiple', '');
        }

        if (cfg.htmlType === 'checkbox') {
          control.checked = Boolean(cfg.value);
        } else if (cfg.htmlType !== 'file' && cfg.value !== undefined) {
          control.value = String(cfg.value);
        }
      }

      control.className = 'port-input';
      control.setAttribute('part', 'port-input');
      control.dataset.portInput = String(portData.id ?? '');
      control.dataset.inputKind = cfg.kind;
      control.setAttribute('aria-label', labelText);

      if (cfg.readonly) {
        control.readOnly = true;
        control.setAttribute('readonly', '');
      }

      if (cfg.disabled) {
        control.disabled = true;
        control.dataset.configDisabled = 'true';
        control.setAttribute('aria-disabled', 'true');
      }

      if (cfg.attributes && typeof cfg.attributes === 'object') {
        for (const [attr, val] of Object.entries(cfg.attributes)) {
          if (val !== undefined && val !== null && val !== false) {
            control.setAttribute(attr, val === true ? '' : String(val));
          }
        }
      }

      // Keep initial synced value on portData
      if (cfg.htmlType !== 'file' && cfg.value !== undefined) {
        portData.value = cfg.htmlType === 'checkbox' ? Boolean(cfg.value) : cfg.value;
      }

      // Isolate pointer/key events from canvas pan, node drag, and keyboard shortcuts
      const stopEvent = (e) => e.stopPropagation();
      control.addEventListener('pointerdown', stopEvent);
      control.addEventListener('mousedown', stopEvent);
      control.addEventListener('click', stopEvent);
      control.addEventListener('keydown', stopEvent);

      const handleValueChange = () => {
        let nextValue;
        let files;
        if (cfg.htmlType === 'checkbox') {
          nextValue = Boolean(control.checked);
        } else if (cfg.htmlType === 'number' || cfg.htmlType === 'range') {
          nextValue = control.value === '' ? '' : Number(control.value);
        } else if (cfg.htmlType === 'file') {
          files = Array.from(control.files || []);
          nextValue = files.map((f) => ({
            name: f.name,
            size: f.size,
            type: f.type,
            lastModified: f.lastModified
          }));
        } else {
          nextValue = control.value;
        }

        portData.value = nextValue;

        this.dispatchEvent(
          new CustomEvent('port-input-change', {
            detail: {
              nodeId,
              portId: String(portData.id ?? ''),
              value: nextValue,
              inputType: cfg.kind,
              files,
              element: control
            }
          })
        );
      };

      const eventName =
        cfg.elementTag === 'select' || cfg.htmlType === 'checkbox' || cfg.htmlType === 'file'
          ? 'change'
          : 'input';
      control.addEventListener(eventName, handleValueChange);

      return control;
    }

    _createPortRow(portData, direction, nodeId = '') {
      const row = document.createElement('div');
      row.className = 'port-row';
      row.setAttribute('part', 'port-row');
      row.dataset.rowPortId = String(portData.id ?? '');

      const portEl = document.createElement('div');
      portEl.className = `port ${direction}`;
      portEl.setAttribute('part', `port ${direction}-port`);
      portEl.dataset.portId = String(portData.id ?? '');
      portEl.dataset.portType = String(portData.type ?? 'any');
      if (portData.color) {
        portEl.style.setProperty('--port-color', portData.color);
      }
      const labelText = String(portData.label ?? portData.id ?? '');
      portEl.title = `${labelText} (${portEl.dataset.portType})`;

      const labelEl = document.createElement('span');
      labelEl.className = 'port-label';
      labelEl.setAttribute('part', 'port-label');
      labelEl.textContent = labelText;

      if (direction === 'input') {
        row.appendChild(portEl);
        row.appendChild(labelEl);
        const inputControl = this._createPortInputControl(nodeId, portData, labelText);
        if (inputControl) {
          row.classList.add('has-input');
          row.appendChild(inputControl);
        }
      } else {
        row.appendChild(labelEl);
        row.appendChild(portEl);
      }

      return row;
    }

    setupNodeEventListeners(node) {
      const header = node.querySelector('.node-header');

      if (header) {
        header.addEventListener('pointerdown', (e) => {
          if (e.target.classList.contains('port')) return;
          e.stopPropagation();

          if (typeof this.focus === 'function') {
            this.focus({ preventScroll: true });
          }

          // Multi-select toggle with Shift or Ctrl/Cmd
          if (e.shiftKey || e.ctrlKey || e.metaKey) {
            if (node.classList.contains('selected')) {
              node.classList.remove('selected');
              if (this.selectedElement === node) {
                this.selectedElement = this.shadowRoot.querySelector('.node.selected');
              }
            } else {
              node.classList.add('selected');
              this.selectedElement = node;
            }

            const selectedCount = this.shadowRoot.querySelectorAll('.node.selected').length;
            this.dispatchEvent(
              new CustomEvent('selection-changed', {
                detail: {
                  selected: selectedCount > 1 ? 'multiple' : this.selectedElement,
                  count: selectedCount
                }
              })
            );
            return;
          }

          const currentSelected = this.shadowRoot.querySelectorAll('.node.selected');
          const isPartOfMultiSelect =
            currentSelected.length > 1 && node.classList.contains('selected');

          if (!isPartOfMultiSelect) {
            this.clearSelection();
            this.selectNode(node);
          }

          const nodesToDrag = Array.from(this.shadowRoot.querySelectorAll('.node.selected'));
          this._dragState = {
            primaryNode: node,
            startX: e.clientX,
            startY: e.clientY,
            items: nodesToDrag.map((n) => ({
              node: n,
              startX: parseFloat(n.style.left) || 0,
              startY: parseFloat(n.style.top) || 0
            }))
          };
        });
      }

      // Port connection handling
      node.querySelectorAll('.port').forEach((port) => {
        port.addEventListener('pointerdown', (e) => {
          e.stopPropagation();
          e.preventDefault();

          const portId = port.dataset.portId;
          const portType = port.classList.contains('output') ? 'output' : 'input';
          const position = this.getPortPosition(port);

          this.startEdgeCreation(node, port, portId, portType, position);
        });
      });
    }

    getNodePosition(node) {
      return {
        x: parseFloat(node.style.left) || 0,
        y: parseFloat(node.style.top) || 0
      };
    }

    getPortPosition(port) {
      const portRect = port.getBoundingClientRect();
      const originRect = this.canvas?.getBoundingClientRect?.() || this.getBoundingClientRect();

      return {
        x: (portRect.left + portRect.width / 2 - originRect.left - this.canvasOffset.x) / this.scale,
        y: (portRect.top + portRect.height / 2 - originRect.top - this.canvasOffset.y) / this.scale
      };
    }

    removeNode(nodeId) {
      const nodeObj = this.nodes.get(nodeId);
      if (!nodeObj) return;

      const edgeIds = Array.from(this._nodeEdges.get(nodeId) || []);
      edgeIds.forEach((edgeId) => this.removeEdge(edgeId));

      if (this.selectedElement === nodeObj.element) {
        this.selectedElement = null;
      }

      this._nodeResizeObserver?.unobserve(nodeObj.element);
      nodeObj.element.remove();
      this.nodes.delete(nodeId);
      this._nodeEdges.delete(nodeId);

      this.dispatchEvent(new CustomEvent('node-removed', { detail: { nodeId } }));
    }

    selectNode(node) {
      this.clearSelection();
      this.selectedElement = node;
      node.classList.add('selected');
      this.dispatchEvent(
        new CustomEvent('selection-changed', {
          detail: { selected: node, nodeId: node.dataset.nodeId }
        })
      );
    }

    // Edge Management
    startEdgeCreation(node, port, portId, portType, position) {
      this.currentEdge = {
        sourceNode: node,
        sourcePort: port,
        sourcePortId: portId,
        sourcePortType: portType,
        startPosition: position,
        element: this.createTemporaryEdge()
      };

      this.edgesLayer.appendChild(this.currentEdge.element);
    }

    createTemporaryEdge() {
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.classList.add('edge', 'temporary');
      return path;
    }

    /**
     * Find the nearest compatible port within config.snapRadius (in screen pixels).
     * @param {number} clientX
     * @param {number} clientY
     * @returns {HTMLElement|null}
     */
    findSnapPort(clientX, clientY) {
      if (!this.currentEdge) return null;

      const snapRadius = Math.max(0, Number(this.config.snapRadius) || 0);
      const sourceNodeId = this.currentEdge.sourceNode.dataset.nodeId;
      const expectedClass = this.currentEdge.sourcePortType === 'output' ? 'input' : 'output';
      const sourceDataType = this.currentEdge.sourcePort.dataset.portType || 'any';

      let bestPort = null;
      let bestDist = Infinity;

      const candidatePorts = this.shadowRoot.querySelectorAll(`.port.${expectedClass}`);
      for (const port of candidatePorts) {
        if (port === this.currentEdge.sourcePort) continue;

        const targetNode = port.closest('.node');
        if (!targetNode || targetNode.dataset.nodeId === sourceNodeId) continue;

        if (this.config.validatePortTypes) {
          const targetDataType = port.dataset.portType || 'any';
          if (sourceDataType !== 'any' && targetDataType !== 'any' && sourceDataType !== targetDataType) {
            continue;
          }
        }

        const rect = port.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dist = Math.hypot(clientX - cx, clientY - cy);

        const insideRect =
          clientX >= rect.left &&
          clientX <= rect.right &&
          clientY >= rect.top &&
          clientY <= rect.bottom;

        if ((insideRect || dist <= snapRadius) && dist < bestDist) {
          bestDist = dist;
          bestPort = port;
        }
      }

      return bestPort;
    }

    updateTemporaryEdge(event) {
      if (!this.currentEdge) return;

      const snapPort = this.findSnapPort(event.clientX, event.clientY);

      let endPos;
      if (snapPort) {
        endPos = this.getPortPosition(snapPort);
      } else {
        const rect = this.getBoundingClientRect();
        endPos = {
          x: (event.clientX - rect.left - this.canvasOffset.x) / this.scale,
          y: (event.clientY - rect.top - this.canvasOffset.y) / this.scale
        };
      }

      const pathData = this.calculateEdgePath(this.currentEdge.startPosition, endPos);
      this.currentEdge.element.setAttribute('d', pathData);

      // Update hover highlight cleanly
      this.shadowRoot.querySelectorAll('.port.hover').forEach((p) => {
        if (p !== snapPort) p.classList.remove('hover');
      });
      if (snapPort) {
        snapPort.classList.add('hover');
      }
    }

    finalizeEdge(event) {
      if (!this.currentEdge) return;

      const targetPort = this.findSnapPort(event.clientX, event.clientY);

      if (targetPort) {
        const targetNode = targetPort.closest('.node');
        const targetPortId = targetPort.dataset.portId;
        const sourceNodeId = this.currentEdge.sourceNode.dataset.nodeId;
        const targetNodeId = targetNode.dataset.nodeId;

        if (this.currentEdge.sourcePortType === 'output') {
          this.addEdge(sourceNodeId, targetNodeId, this.currentEdge.sourcePortId, targetPortId);
        } else {
          this.addEdge(targetNodeId, sourceNodeId, targetPortId, this.currentEdge.sourcePortId);
        }
      }

      this.currentEdge.element.remove();
      this.currentEdge = null;

      this.shadowRoot.querySelectorAll('.port.hover').forEach((p) => {
        p.classList.remove('hover');
      });
    }

    addEdge(sourceNodeId, targetNodeId, sourcePortId, targetPortId) {
      if (sourceNodeId === targetNodeId) {
        return null;
      }

      const sourceNode = this.nodes.get(sourceNodeId);
      const targetNode = this.nodes.get(targetNodeId);
      if (!sourceNode || !targetNode) {
        console.warn('Cannot add edge: source or target node not found');
        return null;
      }

      const sourcePort = sourceNode.element.querySelector(`.port[data-port-id="${sourcePortId}"]`);
      const targetPort = targetNode.element.querySelector(`.port[data-port-id="${targetPortId}"]`);
      if (!sourcePort || !targetPort) {
        console.warn('Cannot add edge: source or target port not found');
        return null;
      }

      if (this.config.validatePortTypes) {
        const sType = sourcePort.dataset.portType || 'any';
        const tType = targetPort.dataset.portType || 'any';
        if (sType !== 'any' && tType !== 'any' && sType !== tType) {
          console.warn(`Incompatible port types: ${sType} -> ${tType}`);
          return null;
        }
      }

      // Check if edge already exists
      const existing = Array.from(this.edges.values()).find(
        (edge) =>
          edge.sourceNode === sourceNodeId &&
          edge.targetNode === targetNodeId &&
          edge.sourcePort === sourcePortId &&
          edge.targetPort === targetPortId
      );

      if (existing) {
        console.warn('Edge already exists');
        return null;
      }

      const edgeId = this.generateId('edge');
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.classList.add('edge');
      path.dataset.edgeId = edgeId;

      const edgeData = {
        id: edgeId,
        sourceNode: sourceNodeId,
        targetNode: targetNodeId,
        sourcePort: sourcePortId,
        targetPort: targetPortId,
        element: path
      };

      this.edges.set(edgeId, edgeData);
      if (!this._nodeEdges.has(sourceNodeId)) this._nodeEdges.set(sourceNodeId, new Set());
      if (!this._nodeEdges.has(targetNodeId)) this._nodeEdges.set(targetNodeId, new Set());
      this._nodeEdges.get(sourceNodeId).add(edgeId);
      this._nodeEdges.get(targetNodeId).add(edgeId);

      this.edgesLayer.appendChild(path);
      this.updateEdgePath(edgeData);
      this._syncPortConnectionState(targetNodeId, targetPortId);

      path.addEventListener('click', (e) => {
        e.stopPropagation();
        this.selectEdge(edgeData);
      });

      this.dispatchEvent(
        new CustomEvent('edge-added', {
          detail: { edgeId, sourceNodeId, targetNodeId, sourcePortId, targetPortId }
        })
      );

      return edgeData;
    }

    _getPortColor(nodeObj, portId, portEl, direction) {
      const list = direction === 'output' ? nodeObj?.data?.outputs : nodeObj?.data?.inputs;
      const portData = Array.isArray(list) ? list.find((p) => String(p.id) === String(portId)) : null;
      if (portData?.color) return String(portData.color);
      if (nodeObj?.data?.color) return String(nodeObj.data.color);
      if (portEl && typeof getComputedStyle === 'function') {
        const val = getComputedStyle(portEl).getPropertyValue('--port-color').trim();
        if (val) return val;
      }
      return null;
    }

    _ensureEdgesDefs() {
      if (!this.edgesLayer) return null;
      let defs = this.edgesLayer.querySelector('defs');
      if (!defs && typeof document !== 'undefined' && typeof document.createElementNS === 'function') {
        defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
        this.edgesLayer.insertBefore(defs, this.edgesLayer.firstChild);
      }
      return defs;
    }

    _removeEdgeGradient(edgeId) {
      if (!edgeId || !this.edgesLayer) return;
      const grad = this.edgesLayer.querySelector(`#edge-grad-${edgeId}`);
      if (grad) grad.remove();
    }

    _syncEdgeColor(edgeData, sourceNode, targetNode, sourcePort, targetPort, startPos, endPos) {
      const sourceColor = this._getPortColor(sourceNode, edgeData.sourcePort, sourcePort, 'output');
      const targetColor = this._getPortColor(targetNode, edgeData.targetPort, targetPort, 'input');
      const edgeId = edgeData.id || edgeData.element?.dataset?.edgeId;

      if (sourceColor && targetColor && sourceColor !== targetColor && edgeId) {
        const defs = this._ensureEdgesDefs();
        if (defs) {
          const gradId = `edge-grad-${edgeId}`;
          let grad = defs.querySelector(`#${gradId}`);
          if (!grad) {
            grad = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient');
            grad.id = gradId;
            grad.setAttribute('gradientUnits', 'userSpaceOnUse');
            const stop1 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
            stop1.setAttribute('offset', '0%');
            const stop2 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
            stop2.setAttribute('offset', '100%');
            grad.appendChild(stop1);
            grad.appendChild(stop2);
            defs.appendChild(grad);
          }
          grad.setAttribute('x1', String(startPos.x));
          grad.setAttribute('y1', String(startPos.y));
          grad.setAttribute('x2', String(endPos.x));
          grad.setAttribute('y2', String(endPos.y));
          const stops = grad.children;
          if (stops[0]) stops[0].setAttribute('stop-color', sourceColor);
          if (stops[1]) stops[1].setAttribute('stop-color', targetColor);
          edgeData.element.style.setProperty('--edge-stroke', `url(#${gradId})`);
          return;
        }
      }

      this._removeEdgeGradient(edgeId);
      const resolved = sourceColor || targetColor;
      if (resolved) {
        edgeData.element.style.setProperty('--edge-stroke', resolved);
      } else if (typeof edgeData.element.style.removeProperty === 'function') {
        edgeData.element.style.removeProperty('--edge-stroke');
      }
    }

    updateEdgePath(edgeData) {
      const sourceNode = this.nodes.get(edgeData.sourceNode);
      const targetNode = this.nodes.get(edgeData.targetNode);
      if (!sourceNode || !targetNode) return;

      const sourcePort = sourceNode.element.querySelector(`.port[data-port-id="${edgeData.sourcePort}"]`);
      const targetPort = targetNode.element.querySelector(`.port[data-port-id="${edgeData.targetPort}"]`);
      if (!sourcePort || !targetPort) return;

      const startPos = this.getPortPosition(sourcePort);
      const endPos = this.getPortPosition(targetPort);

      const pathData = this.calculateEdgePath(startPos, endPos);
      edgeData.element.setAttribute('d', pathData);
      this._syncEdgeColor(edgeData, sourceNode, targetNode, sourcePort, targetPort, startPos, endPos);
    }

    updateAllEdges() {
      this.edges.forEach((edgeData) => this.updateEdgePath(edgeData));
    }

    calculateEdgePath(start, end) {
      switch (this.config.edgeStyle) {
        case 'straight':
          return `M ${start.x},${start.y} L ${end.x},${end.y}`;

        case 'step': {
          const midX = (start.x + end.x) / 2;
          return `M ${start.x},${start.y} L ${midX},${start.y} L ${midX},${end.y} L ${end.x},${end.y}`;
        }

        case 'bezier':
        default: {
          const dx = Math.abs(end.x - start.x);
          const controlOffset = Math.min(dx * 0.5, 150);
          const cp1x = start.x + controlOffset;
          const cp1y = start.y;
          const cp2x = end.x - controlOffset;
          const cp2y = end.y;
          return `M ${start.x},${start.y} C ${cp1x},${cp1y} ${cp2x},${cp2y} ${end.x},${end.y}`;
        }
      }
    }

    updateConnectedEdges(node) {
      const nodeId = node.dataset.nodeId;
      const edgeIds = this._nodeEdges.get(nodeId);
      if (!edgeIds) return;

      edgeIds.forEach((edgeId) => {
        const edge = this.edges.get(edgeId);
        if (edge) {
          this.updateEdgePath(edge);
        }
      });
    }

    removeEdge(edgeId) {
      const edge = this.edges.get(edgeId);
      if (!edge) return;

      if (this.selectedElement === edge.element) {
        this.selectedElement = null;
      }

      this._removeEdgeGradient(edgeId);
      edge.element.remove();
      this.edges.delete(edgeId);
      this._nodeEdges.get(edge.sourceNode)?.delete(edgeId);
      this._nodeEdges.get(edge.targetNode)?.delete(edgeId);
      this._syncPortConnectionState(edge.targetNode, edge.targetPort);

      this.dispatchEvent(
        new CustomEvent('edge-removed', {
          detail: {
            edgeId,
            sourceNodeId: edge.sourceNode,
            targetNodeId: edge.targetNode,
            sourcePortId: edge.sourcePort,
            targetPortId: edge.targetPort
          }
        })
      );
    }

    selectEdge(edgeData) {
      this.clearSelection();
      this.selectedElement = edgeData.element;
      edgeData.element.classList.add('selected');

      this.dispatchEvent(
        new CustomEvent('selection-changed', {
          detail: {
            selected: edgeData.element,
            type: 'edge',
            edgeId: edgeData.element.dataset.edgeId
          }
        })
      );
    }

    // Selection Management
    clearSelection() {
      this.shadowRoot.querySelectorAll('.node.selected').forEach((node) => {
        node.classList.remove('selected');
      });

      this.shadowRoot.querySelectorAll('.edge.selected').forEach((edge) => {
        edge.classList.remove('selected');
      });

      this.selectedElement = null;

      this.dispatchEvent(
        new CustomEvent('selection-changed', {
          detail: { selected: null, count: 0 }
        })
      );
    }

    deleteSelected() {
      const selectedNodes = this.shadowRoot.querySelectorAll('.node.selected');

      if (selectedNodes.length > 0) {
        selectedNodes.forEach((node) => {
          this.removeNode(node.dataset.nodeId);
        });
        this.selectedElement = null;
        return;
      }

      if (!this.selectedElement) return;

      if (this.selectedElement.classList.contains('node')) {
        this.removeNode(this.selectedElement.dataset.nodeId);
      } else if (this.selectedElement.classList.contains('edge')) {
        this.removeEdge(this.selectedElement.dataset.edgeId);
      }

      this.selectedElement = null;
    }

    // Utility
    generateId(prefix = 'id') {
      this.nodeIdCounter += 1;
      return `${prefix}-${Date.now().toString(36)}-${this.nodeIdCounter}-${Math.random().toString(36).substring(2, 8)}`;
    }

    getCenter() {
      const rect = this.getBoundingClientRect();
      return {
        x: (rect.width / 2 - this.canvasOffset.x) / this.scale,
        y: (rect.height / 2 - this.canvasOffset.y) / this.scale
      };
    }

    // Public API
    setConfig(config = {}) {
      const oldConfig = { ...this.config };
      this.config = { ...this.config, ...config };

      // Theme change
      if ('theme' in config && config.theme !== oldConfig.theme) {
        this._syncHostAttributes();
        if (this.config.showGrid) {
          this.drawGrid();
        }
      }

      // Grid visibility change
      if ('showGrid' in config && config.showGrid !== oldConfig.showGrid) {
        if (config.showGrid) {
          this.drawGrid();
        } else if (this.gridCanvas) {
          const ctx = this.gridCanvas.getContext('2d');
          ctx?.clearRect(0, 0, this.gridCanvas.width, this.gridCanvas.height);
        }
      }

      // Grid size change
      if ('gridSize' in config && config.gridSize !== oldConfig.gridSize && this.config.showGrid) {
        this.drawGrid();
      }

      // Edge style change -> re-render all edges
      if ('edgeStyle' in config && config.edgeStyle !== oldConfig.edgeStyle) {
        this.updateAllEdges();
      }

      // Layout change -> update host attribute & refresh edge anchors
      if ('nodeLayout' in config && config.nodeLayout !== oldConfig.nodeLayout) {
        this._syncHostAttributes();
        this.updateAllEdges();
      }

      // Port input disabling toggle
      if (
        'disableConnectedPortInputs' in config &&
        config.disableConnectedPortInputs !== oldConfig.disableConnectedPortInputs
      ) {
        this._syncAllPortConnectionStates();
      }
    }

    /**
     * Check whether a node's input port has at least one incoming connection.
     * @param {string} nodeId
     * @param {string} portId
     * @returns {boolean}
     */
    isPortConnected(nodeId, portId) {
      const edgeIds = this._nodeEdges.get(nodeId);
      if (!edgeIds) return false;
      for (const edgeId of edgeIds) {
        const edge = this.edges.get(edgeId);
        if (edge && edge.targetNode === nodeId && edge.targetPort === portId) {
          return true;
        }
      }
      return false;
    }

    _syncPortConnectionState(nodeId, portId) {
      const node = this.nodes.get(nodeId);
      if (!node) return;

      const connected = this.isPortConnected(nodeId, portId);
      const portEl = node.element.querySelector(`.port.input[data-port-id="${portId}"]`);
      if (portEl) {
        if (connected) {
          portEl.classList.add('connected');
          portEl.dataset.connected = 'true';
        } else {
          portEl.classList.remove('connected');
          delete portEl.dataset.connected;
        }

        const row = portEl.closest('.port-row');
        if (row) {
          if (connected) {
            row.classList.add('connected');
            row.dataset.connected = 'true';
          } else {
            row.classList.remove('connected');
            delete row.dataset.connected;
          }
        }
      }

      const control = node.element.querySelector(`[data-port-input="${portId}"]`);
      if (control) {
        const configDisabled = control.dataset.configDisabled === 'true';
        const shouldDisable = configDisabled || (connected && this.config.disableConnectedPortInputs !== false);
        control.disabled = shouldDisable;
        if (shouldDisable) {
          control.setAttribute('aria-disabled', 'true');
        } else {
          control.removeAttribute('aria-disabled');
        }
      }
    }

    _syncAllPortConnectionStates() {
      this.nodes.forEach((node, nodeId) => {
        for (const input of node.data.inputs || []) {
          this._syncPortConnectionState(nodeId, String(input.id ?? ''));
        }
      });
    }

    /**
     * Get the current value stored on an input port.
     * @param {string} nodeId
     * @param {string} portId
     * @returns {*}
     */
    getPortValue(nodeId, portId) {
      const node = this.nodes.get(nodeId);
      if (!node) return undefined;
      const port = (node.data.inputs || []).find((p) => String(p.id) === String(portId));
      return port ? port.value : undefined;
    }

    /**
     * Programmatically set an input port's inline value and sync its control.
     * @param {string} nodeId
     * @param {string} portId
     * @param {*} value
     */
    setPortValue(nodeId, portId, value) {
      const node = this.nodes.get(nodeId);
      if (!node) return;
      const port = (node.data.inputs || []).find((p) => String(p.id) === String(portId));
      if (port) {
        port.value = value;
      }

      const control = node.element.querySelector(`[data-port-input="${portId}"]`);
      if (control) {
        if (control.type === 'checkbox') {
          control.checked = Boolean(value);
        } else if (control.type !== 'file') {
          control.value = value == null ? '' : String(value);
        }
      }
    }

    setStylesheet(css) {
      const existing = this.shadowRoot.querySelector('style.custom-stylesheet');
      if (existing) {
        existing.remove();
      }

      const styleElement = document.createElement('style');
      styleElement.className = 'custom-stylesheet';
      styleElement.textContent = css;
      this.shadowRoot.appendChild(styleElement);
      this.updateAllEdges();
    }

    loadStylesheetFromURL(url) {
      return new Promise((resolve, reject) => {
        const existing = this.shadowRoot.querySelector('link.custom-stylesheet');
        if (existing) {
          existing.remove();
        }

        const link = document.createElement('link');
        link.className = 'custom-stylesheet';
        link.rel = 'stylesheet';
        link.href = url;
        link.onload = () => {
          this.updateAllEdges();
          resolve();
        };
        link.onerror = () => reject(new Error(`Failed to load stylesheet: ${url}`));
        this.shadowRoot.appendChild(link);
      });
    }

    getNodes() {
      return Array.from(this.nodes.entries()).map(([id, node]) => ({
        id,
        element: node.element,
        data: node.data
      }));
    }

    getEdges() {
      return Array.from(this.edges.entries()).map(([id, edge]) => ({
        id,
        ...edge
      }));
    }

    exportGraph() {
      const nodes = Array.from(this.nodes.entries()).map(([id, node]) => ({
        ...node.data,
        id,
        position: this.getNodePosition(node.element)
      }));

      const edges = Array.from(this.edges.entries()).map(([id, edge]) => ({
        id,
        source: edge.sourceNode,
        target: edge.targetNode,
        sourcePort: edge.sourcePort,
        targetPort: edge.targetPort
      }));

      return { nodes, edges };
    }

    importGraph(data) {
      if (!data || typeof data !== 'object') return;
      this.clearGraph();

      const nodes = Array.isArray(data.nodes) ? data.nodes : [];
      const edges = Array.isArray(data.edges) ? data.edges : [];

      nodes.forEach((nodeData) => this.addNode(nodeData));
      edges.forEach((edgeData) =>
        this.addEdge(edgeData.source, edgeData.target, edgeData.sourcePort, edgeData.targetPort)
      );
    }

    clearGraph() {
      Array.from(this.nodes.keys()).forEach((id) => this.removeNode(id));
      Array.from(this.edges.keys()).forEach((id) => this.removeEdge(id));
    }

    centerView() {
      this.canvasOffset = { x: 0, y: 0 };
      this.scale = 1;
      this.updateCanvasPosition();
      if (this.config.showGrid) {
        this.drawGrid();
      }
      this.dispatchEvent(new CustomEvent('zoom-changed', { detail: { scale: this.scale } }));
    }

    fitToView() {
      if (this.nodes.size === 0) {
        this.centerView();
        return;
      }

      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;

      this.nodes.forEach((node) => {
        const pos = this.getNodePosition(node.element);
        const rect = node.element.getBoundingClientRect();
        minX = Math.min(minX, pos.x);
        minY = Math.min(minY, pos.y);
        maxX = Math.max(maxX, pos.x + rect.width / this.scale);
        maxY = Math.max(maxY, pos.y + rect.height / this.scale);
      });

      const padding = 50;
      const graphWidth = maxX - minX + padding * 2;
      const graphHeight = maxY - minY + padding * 2;

      const rect = this.getBoundingClientRect();
      const scaleX = rect.width / graphWidth;
      const scaleY = rect.height / graphHeight;

      this.scale = Math.max(this.config.minZoom, Math.min(scaleX, scaleY, 1));

      const centerX = (minX + maxX) / 2;
      const centerY = (minY + maxY) / 2;

      this.canvasOffset.x = rect.width / 2 - centerX * this.scale;
      this.canvasOffset.y = rect.height / 2 - centerY * this.scale;

      this.updateCanvasPosition();
      if (this.config.showGrid) {
        this.drawGrid();
      }
      this.dispatchEvent(new CustomEvent('zoom-changed', { detail: { scale: this.scale } }));
    }

    updateNodeContent(nodeId, content) {
      const node = this.nodes.get(nodeId);
      if (!node) return;

      const sanitized = this.config.allowUnsafeHTML ? String(content || '') : sanitizeHTML(content);
      node.data.content = sanitized;

      const display = node.element.querySelector('.display');
      if (display) {
        display.innerHTML = sanitized;
      }
      this.updateConnectedEdges(node.element);
    }

    updateNodeTitle(nodeId, title) {
      const node = this.nodes.get(nodeId);
      if (!node) return;

      const nextTitle = String(title ?? '');
      node.data.title = nextTitle;

      const titleEl = node.element.querySelector('.title');
      if (titleEl) {
        titleEl.textContent = nextTitle;
      }
      this.updateConnectedEdges(node.element);
    }

    getNodeData(nodeId) {
      const node = this.nodes.get(nodeId);
      return node
        ? {
            ...node.data,
            position: this.getNodePosition(node.element)
          }
        : null;
    }
  }

  /**
   * Safely register the custom element in browser environments.
   * @param {string} [tagName='graph-editor']
   * @returns {boolean} True if registered during this call
   */
  function registerGraphEditor(tagName = 'graph-editor') {
    if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
      customElements.define(tagName, GraphEditor);
      return true;
    }
    return false;
  }

  registerGraphEditor('graph-editor');

  if (globalScope && typeof globalScope === 'object') {
    globalScope.GraphEditor = GraphEditor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : this);
