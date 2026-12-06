/**
 * Default shadow DOM stylesheet for GraphEditor.
 * Supports dynamic theming via :host([data-theme="light"]) and layouts via :host([data-layout="modern"]).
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

        /* Color scheme (dark default) */
        --background-color: #222;
        --grid-color: #333;
        --node-bg: #111;
        --node-border: #333;
        --node-text: #f5f6f8;
        --node-header-bg: rgba(255, 255, 255, 0.05);
        --edge-color: #474bff;
        --edge-width: 2;
        --edge-hover-color: #66ff66;
        --selected-color: #ff6b6b;
        --selected-width: 3;
        --port-color: #474bff;
        --port-size: 1rem;
        --port-hover-scale: 1.2;

        /* Node styling */
        --node-border-radius: 15px;
        --node-border-width: 2px;
        --node-padding: 1rem 0.5rem;
        --node-gap: 1rem;
        --node-min-width: 200px;
        --node-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);

        /* Typography */
        --node-title-size: 1rem;
        --node-title-weight: 500;
        --node-title-max-width: 15ch;

        /* Port styling */
        --port-border-radius: 50%;
        --port-shadow: 0 0 8px currentColor;
        --input-port-offset: -50%;
        --output-port-offset: 50%;

        /* Edge styling */
        --edge-temporary-color: #666;
        --edge-temporary-dash: 5, 5;

        /* Transition timing */
        --transition-duration: 0.0s;
        --transition-timing: ease;
      }

      :host([data-theme="light"]) {
        --background-color: #f8f9fa;
        --grid-color: #e0e0e0;
        --node-bg: #ffffff;
        --node-border: #d0d7de;
        --node-text: #1f2328;
        --node-header-bg: rgba(0, 0, 0, 0.04);
        --node-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
      }

      .graph-editor {
        width: 100%;
        height: 100%;
        background-color: var(--background-color);
        position: relative;
        border-radius: 0.75rem;
        overflow: hidden;
      }

      .canvas-container {
        width: 100%;
        height: 100%;
        position: relative;
        overflow: hidden;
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
      }

      /* Node Styles - Engineering Three-Column Layout */
      .node {
        position: absolute;
        display: flex;
        flex-direction: column;
        min-width: var(--node-min-width);
        user-select: none;
        pointer-events: all;
        filter: drop-shadow(var(--node-shadow));
        background-color: var(--node-bg);
        border: var(--node-border-width) solid var(--node-border-color, var(--node-border, transparent));
        border-radius: var(--node-border-radius);
        transition: all var(--transition-duration) var(--transition-timing);
        overflow: hidden;
      }

      .node.selected {
        box-shadow: 0 0 0 2px var(--selected-color);
      }

      /* Node Header (Title Bar) */
      .node-header {
        display: flex;
        align-items: center;
        width: 100%;
        padding: 0.5rem 0.75rem;
        background: var(--node-header-bg, rgba(255, 255, 255, 0.05));
        border-bottom: 1px solid var(--node-border-color, var(--node-border, rgba(255, 255, 255, 0.1)));
        border-radius: var(--node-border-radius) var(--node-border-radius) 0 0;
        cursor: move;
      }

      .node-header:active {
        cursor: grabbing;
      }

      .node-header .title {
        flex: 1;
        font-weight: var(--node-title-weight);
        font-size: var(--node-title-size);
        color: var(--node-text);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        text-align: center;
      }

      /* Node Body - Three Column Layout */
      .node-body {
        display: flex;
        flex-direction: row;
        gap: 0.25rem;
        padding: 0.25rem;
        min-height: 2.5rem;
        align-items: stretch;
      }

      /* Port Columns */
      .ports-column {
        display: flex;
        flex-direction: column;
        justify-content: space-around;
        gap: var(--port-spacing, 0.75rem);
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
        gap: 0.25rem;
        position: relative;
      }

      .inputs .port-row {
        flex-direction: row;
      }

      .outputs .port-row {
        flex-direction: row-reverse;
      }

      /* Port Labels */
      .port-label {
        text-transform: capitalize;
        font-size: var(--port-label-size, 0.8rem);
        color: var(--port-label-color, var(--node-text));
        white-space: nowrap;
        user-select: none;
        opacity: 0.9;
        transition: opacity var(--transition-duration);
      }

      .port-row:hover .port-label {
        opacity: 1;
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
        transition: all var(--transition-duration) var(--transition-timing);
        position: relative;
        z-index: 10;
      }

      .port:hover {
        transform: scale(var(--port-hover-scale));
      }

      .port.connecting {
        background: var(--port-color);
      }

      .port.hover {
        background-color: var(--edge-hover-color);
        transform: scale(var(--port-hover-scale));
      }

      /* Display Column (Middle) */
      .display-column {
        flex: 1;
        display: flex;
        flex-direction: column;
        min-width: 100px;
        overflow: hidden;
        align-self: stretch;
      }

      .display {
        flex: 1;
        display: flex;
        flex-direction: column;
        color: var(--node-text);
      }

      .display:empty {
        min-height: 0;
      }

      /* Modern Layout Styles (aligned with .node-header / .node-body / .ports-column DOM) */
      :host([data-layout="modern"]) .node {
        min-width: 190px;
        overflow: visible;
      }

      :host([data-layout="modern"]) .node-header {
        background: rgba(0, 0, 0, 0.25);
        padding: 0.65rem 1rem;
      }

      :host([data-layout="modern"]) .node-header .title {
        font-weight: 600;
        letter-spacing: 0.02em;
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
        padding: 0 0.75rem;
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
        stroke: var(--edge-color);
        stroke-width: var(--edge-width);
        cursor: pointer;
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
        top: 1rem;
        left: 1rem;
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
