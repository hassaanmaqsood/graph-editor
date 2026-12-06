/**
 * Default shadow DOM stylesheet for GraphEditor.
 * Follows the OpenCAD Design System:
 * - Single typeface family: IBM Plex Mono
 * - Single accent hue: Cobalt Azure (Hue 212deg: #0C71E4, #0A50A8, #5AA9FF)
 * - Single unified surface per node with generous negative space and zero nested boxes
 * @returns {string}
 */
export function getEditorStyles() {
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
