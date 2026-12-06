import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '..');

// Minimal DOM shim for testing GraphEditor lifecycle, state, and listener cleanup in pure Node
function createMockDOM() {
  const docListeners = new Map();

  function addListener(map, type, fn) {
    if (!map.has(type)) map.set(type, new Set());
    map.get(type).add(fn);
  }

  function removeListener(map, type, fn) {
    map.get(type)?.delete(fn);
  }

  class MockClassList {
    constructor(el) {
      this._el = el;
      this._set = new Set();
    }
    _syncFromString(str) {
      this._set = new Set(String(str || '').split(/\s+/).filter(Boolean));
    }
    add(...cls) {
      cls.forEach((c) => this._set.add(c));
    }
    remove(...cls) {
      cls.forEach((c) => this._set.delete(c));
    }
    contains(c) {
      return this._set.has(c);
    }
  }

  class MockElement {
    constructor(tagName = 'DIV') {
      this.tagName = tagName.toUpperCase();
      this.nodeType = 1;
      this.dataset = {};
      this.style = {
        setProperty: (k, v) => {
          this.style[k] = v;
        }
      };
      this.attributes = new Map();
      this.children = [];
      this.parentNode = null;
      this.classList = new MockClassList(this);
      this._listeners = new Map();
      this._innerHTML = '';
      this._textContent = '';
      this.title = '';
      this.width = 800;
      this.height = 600;
    }

    get className() {
      return Array.from(this.classList._set).join(' ');
    }
    set className(val) {
      this.classList._syncFromString(val);
    }
    get textContent() {
      return this._textContent;
    }
    set textContent(val) {
      this._textContent = String(val ?? '');
    }
    get innerHTML() {
      return this._innerHTML;
    }
    set innerHTML(val) {
      this._innerHTML = String(val ?? '');
    }

    setAttribute(k, v) {
      this.attributes.set(k, String(v));
    }
    getAttribute(k) {
      return this.attributes.has(k) ? this.attributes.get(k) : null;
    }
    hasAttribute(k) {
      return this.attributes.has(k);
    }
    removeAttribute(k) {
      this.attributes.delete(k);
    }

    get firstChild() {
      return this.children[0] || null;
    }

    appendChild(child) {
      child.parentNode = this;
      this.children.push(child);
      return child;
    }
    insertBefore(newNode, refNode) {
      newNode.parentNode = this;
      const idx = refNode ? this.children.indexOf(refNode) : -1;
      if (idx >= 0) {
        this.children.splice(idx, 0, newNode);
      } else {
        this.children.unshift(newNode);
      }
      return newNode;
    }
    remove() {
      if (this.parentNode) {
        const idx = this.parentNode.children.indexOf(this);
        if (idx >= 0) this.parentNode.children.splice(idx, 1);
        this.parentNode = null;
      }
    }

    addEventListener(type, fn) {
      addListener(this._listeners, type, fn);
    }
    removeEventListener(type, fn) {
      removeListener(this._listeners, type, fn);
    }
    dispatchEvent(evt) {
      const set = this._listeners.get(evt.type);
      if (set) {
        for (const fn of set) fn(evt);
      }
      return true;
    }

    getBoundingClientRect() {
      const left = parseFloat(this.style.left) || 0;
      const top = parseFloat(this.style.top) || 0;
      return { left, top, right: left + 120, bottom: top + 60, width: 120, height: 60 };
    }

    getContext() {
      return {
        setTransform() {},
        clearRect() {},
        beginPath() {},
        moveTo() {},
        lineTo() {},
        stroke() {}
      };
    }

    matches(selector) {
      let rest = selector.trim();
      if (rest.startsWith('#')) {
        return this.id === rest.slice(1);
      }
      if (/^[a-z]+$/i.test(rest)) {
        return this.tagName.toLowerCase() === rest.toLowerCase();
      }
      const attrMatches = [...rest.matchAll(/\[([^=\]]+)=["']([^"']*)["']\]/g)];
      rest = rest.replace(/\[[^\]]+\]/g, '');

      for (const m of attrMatches) {
        const attrName = m[1];
        const expected = m[2];
        if (attrName.startsWith('data-')) {
          const camel = attrName
            .slice(5)
            .replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
          if (String(this.dataset[camel] ?? '') !== expected) return false;
        } else if (this.getAttribute(attrName) !== expected) {
          return false;
        }
      }

      if (rest) {
        if (!rest.startsWith('.')) return false;
        const parts = rest.slice(1).split('.').filter(Boolean);
        if (!parts.every((p) => this.classList.contains(p))) return false;
      }

      return attrMatches.length > 0 || rest.length > 0;
    }

    querySelector(selector) {
      return this.querySelectorAll(selector)[0] || null;
    }

    querySelectorAll(selector) {
      const results = [];
      const walk = (node) => {
        for (const child of node.children) {
          if (child.matches(selector)) results.push(child);
          walk(child);
        }
      };
      walk(this);
      return results;
    }

    closest(selector) {
      let cur = this;
      while (cur) {
        if (cur.matches(selector)) return cur;
        cur = cur.parentNode;
      }
      return null;
    }

    focus() {}
  }

  class MockShadowRoot extends MockElement {
    constructor(host) {
      super('#shadow-root');
      this.host = host;
      this.activeElement = null;
    }
    set innerHTML(val) {
      this._innerHTML = val;
      this.children = [];
      const container = new MockElement('div');
      container.className = 'canvas-container';
      const grid = new MockElement('canvas');
      grid.className = 'grid-canvas';
      const canvas = new MockElement('div');
      canvas.className = 'canvas';
      const edges = new MockElement('svg');
      edges.className = 'edges-layer';
      const nodes = new MockElement('div');
      nodes.className = 'nodes-layer';
      canvas.appendChild(edges);
      canvas.appendChild(nodes);
      container.appendChild(grid);
      container.appendChild(canvas);
      this.appendChild(container);
    }
  }

  class MockHTMLElement extends MockElement {
    attachShadow() {
      this.shadowRoot = new MockShadowRoot(this);
      return this.shadowRoot;
    }
  }

  const mockDocument = {
    activeElement: null,
    createElement: (tag) => new MockElement(tag),
    createElementNS: (_ns, tag) => new MockElement(tag),
    addEventListener: (type, fn) => addListener(docListeners, type, fn),
    removeEventListener: (type, fn) => removeListener(docListeners, type, fn),
    dispatchEvent: (evt) => {
      const set = docListeners.get(evt.type);
      if (set) {
        for (const fn of set) fn(evt);
      }
      return true;
    },
    _listenerCount: (type) => docListeners.get(type)?.size || 0
  };

  return { MockHTMLElement, mockDocument };
}

test('ESM module exports from src/index.js and dist/graph-editor.esm.js', async () => {
  const srcMod = await import('../src/index.js');
  const distMod = await import('../dist/graph-editor.esm.js');

  for (const mod of [srcMod, distMod]) {
    assert.equal(typeof mod.GraphEditor, 'function');
    assert.equal(typeof mod.default, 'function');
    assert.equal(mod.default, mod.GraphEditor);
    assert.equal(typeof mod.registerGraphEditor, 'function');
    assert.equal(typeof mod.getEditorStyles, 'function');
    assert.equal(typeof mod.sanitizeHTML, 'function');
  }
});

test('sanitizeHTML strips XSS payloads while keeping safe markup', async () => {
  const { sanitizeHTML } = await import('../src/sanitize.js');

  const dirty =
    '<div style="color:red" onclick="alert(1)"><script>evil()</script><a href="javascript:alert(2)">link</a><img src="x" onerror="pwn()">Safe</div>';
  const clean = sanitizeHTML(dirty);

  assert.ok(!clean.includes('<script'), 'should strip script tags');
  assert.ok(!clean.includes('onclick'), 'should strip onclick attributes');
  assert.ok(!clean.includes('onerror'), 'should strip onerror attributes');
  assert.ok(!clean.includes('javascript:'), 'should strip javascript: URLs');
  assert.ok(clean.includes('Safe'), 'should preserve safe text');
});

test('GraphEditor lifecycle, zero per-node document listener leaks, CRUD, and config reactivity', async () => {
  const { MockHTMLElement, mockDocument } = createMockDOM();
  globalThis.HTMLElement = MockHTMLElement;
  globalThis.document = mockDocument;
  globalThis.CustomEvent = class CustomEvent {
    constructor(type, opts = {}) {
      this.type = type;
      this.detail = opts.detail;
    }
  };

  // Fresh import with mocked HTMLElement
  const { GraphEditor } = await import(`../src/graph-editor.js?test=${Date.now()}`);
  const editor = new GraphEditor();
  editor.connectedCallback();

  assert.equal(editor.getAttribute('tabindex'), '0');
  assert.equal(editor.getAttribute('data-theme'), 'dark');
  assert.equal(editor.getAttribute('data-layout'), 'classic');
  assert.equal(mockDocument._listenerCount('pointermove'), 1);
  assert.equal(mockDocument._listenerCount('pointerup'), 1);

  // Add 10 nodes — document listener count must stay at 1 (no per-node leaks)
  const createdIds = [];
  for (let i = 0; i < 10; i++) {
    const el = editor.addNode({
      id: `n-${i}`,
      title: `Node ${i}`,
      position: { x: i * 50, y: 100 },
      inputs: [{ id: 'in', label: 'In', type: 'number' }],
      outputs: [{ id: 'out', label: 'Out', type: 'number' }]
    });
    createdIds.push(el.dataset.nodeId);
  }
  assert.equal(mockDocument._listenerCount('pointermove'), 1);
  assert.equal(mockDocument._listenerCount('pointerup'), 1);

  // Edge validation: invalid node/port returns null
  assert.equal(editor.addEdge('missing', 'n-1', 'out', 'in'), null);
  assert.equal(editor.addEdge('n-0', 'n-1', 'bad-port', 'in'), null);

  // Valid edge creation & duplicate rejection
  const edge = editor.addEdge('n-0', 'n-1', 'out', 'in');
  assert.ok(edge);
  assert.equal(editor.addEdge('n-0', 'n-1', 'out', 'in'), null);
  assert.equal(editor.getEdges().length, 1);

  // Port type validation when enabled
  editor.addNode({
    id: 'str-node',
    title: 'String Node',
    position: { x: 0, y: 0 },
    inputs: [{ id: 'str-in', label: 'Str', type: 'string' }]
  });
  editor.setConfig({ validatePortTypes: true });
  assert.equal(editor.addEdge('n-0', 'str-node', 'out', 'str-in'), null);

  // updateNodeTitle & updateNodeContent sync with exportGraph/getNodeData
  editor.updateNodeTitle('n-0', 'Renamed Node');
  editor.updateNodeContent('n-0', '<b>42</b><script>bad()</script>');
  const exported = editor.exportGraph();
  const n0 = exported.nodes.find((n) => n.id === 'n-0');
  assert.equal(n0.title, 'Renamed Node');
  assert.ok(n0.content.includes('<b>42</b>'));
  assert.ok(!n0.content.includes('<script>'));

  // setConfig updates theme, layout, and edgeStyle dynamically
  editor.setConfig({ theme: 'light', nodeLayout: 'modern', edgeStyle: 'straight' });
  assert.equal(editor.getAttribute('data-theme'), 'light');
  assert.equal(editor.getAttribute('data-layout'), 'modern');
  assert.match(edge.element.getAttribute('d'), /^M .+ L .+$/);

  // Focus-scoped keyboard shortcuts respect enableKeyboardShortcuts flag
  editor.setConfig({ enableKeyboardShortcuts: false });
  let prevented = false;
  editor.dispatchEvent({
    type: 'keydown',
    key: '+',
    preventDefault() {
      prevented = true;
    }
  });
  assert.equal(prevented, false);

  editor.setConfig({ enableKeyboardShortcuts: true });
  editor.dispatchEvent({
    type: 'keydown',
    key: '+',
    preventDefault() {
      prevented = true;
    }
  });
  assert.equal(prevented, true);
  assert.ok(editor.scale > 1);

  // Removing a node cleans up connected edges via adjacency index
  editor.removeNode('n-0');
  assert.equal(editor.getEdges().length, 0);

  // disconnectedCallback cleans up all document listeners including pointercancel
  editor.disconnectedCallback();
  assert.equal(mockDocument._listenerCount('pointermove'), 0);
  assert.equal(mockDocument._listenerCount('pointerup'), 0);
  assert.equal(mockDocument._listenerCount('pointercancel'), 0);
});

test('Mobile two-finger pinch zoom and touchpad wheel zoom', async () => {
  const { MockHTMLElement, mockDocument } = createMockDOM();
  globalThis.HTMLElement = MockHTMLElement;
  globalThis.document = mockDocument;
  globalThis.CustomEvent = class CustomEvent {
    constructor(type, opts = {}) {
      this.type = type;
      this.detail = opts.detail;
    }
  };

  const { GraphEditor } = await import(`../src/graph-editor.js?zoom=${Date.now()}`);
  const editor = new GraphEditor();
  editor.connectedCallback();
  editor.centerView();

  const canvasContainer = editor.shadowRoot.querySelector('.canvas-container');

  // 1. Mobile two-finger pinch zoom: fingers start 100px apart around (50, 50), expand to 200px apart -> scale 2.0
  canvasContainer.dispatchEvent({
    type: 'pointerdown',
    pointerId: 1,
    pointerType: 'touch',
    clientX: 0,
    clientY: 50
  });
  canvasContainer.dispatchEvent({
    type: 'pointerdown',
    pointerId: 2,
    pointerType: 'touch',
    clientX: 100,
    clientY: 50
  });
  assert.ok(editor._pinchState, 'pinch state should activate with 2 touch pointers');

  mockDocument.dispatchEvent({
    type: 'pointermove',
    pointerId: 1,
    pointerType: 'touch',
    clientX: -50,
    clientY: 50
  });
  mockDocument.dispatchEvent({
    type: 'pointermove',
    pointerId: 2,
    pointerType: 'touch',
    clientX: 150,
    clientY: 50
  });

  assert.ok(Math.abs(editor.scale - 2) < 1e-6, `expected scale ~2, got ${editor.scale}`);
  // Anchor midpoint (50, 50) at scale=1 -> canvas (50, 50); at scale=2 -> offset = 50 - 50*2 = -50
  assert.ok(Math.abs(editor.canvasOffset.x - -50) < 1e-6);
  assert.ok(Math.abs(editor.canvasOffset.y - -50) < 1e-6);

  // Lifting one finger ends pinch cleanly
  mockDocument.dispatchEvent({ type: 'pointerup', pointerId: 2 });
  assert.equal(editor._pinchState, null);
  mockDocument.dispatchEvent({ type: 'pointercancel', pointerId: 1 });
  assert.equal(editor._activePointers.size, 0);

  // 2. Touchpad pinch-to-zoom (wheel with ctrlKey: true and small fractional deltaY)
  editor.centerView();
  let wheelPrevented = false;
  canvasContainer.dispatchEvent({
    type: 'wheel',
    ctrlKey: true,
    deltaMode: 0,
    deltaY: -10,
    clientX: 60,
    clientY: 30,
    preventDefault() {
      wheelPrevented = true;
    }
  });
  assert.equal(wheelPrevented, true);
  assert.ok(editor.scale > 1 && editor.scale < 1.15, `expected smooth touchpad zoom-in, got ${editor.scale}`);

  const scaleAfterIn = editor.scale;
  canvasContainer.dispatchEvent({
    type: 'wheel',
    ctrlKey: true,
    deltaMode: 0,
    deltaY: 10,
    clientX: 60,
    clientY: 30,
    preventDefault() {}
  });
  assert.ok(editor.scale < scaleAfterIn, 'positive ctrlKey deltaY should zoom out smoothly');

  editor.disconnectedCallback();
});

test('Configurable input ports (text, number, file, media capture) and connection-based disabling', async () => {
  const { MockHTMLElement, mockDocument } = createMockDOM();
  globalThis.HTMLElement = MockHTMLElement;
  globalThis.document = mockDocument;
  globalThis.CustomEvent = class CustomEvent {
    constructor(type, opts = {}) {
      this.type = type;
      this.detail = opts.detail;
    }
  };

  const { GraphEditor } = await import(`../src/graph-editor.js?inputs=${Date.now()}`);
  const editor = new GraphEditor();
  editor.connectedCallback();

  const varNode = editor.addNode({
    id: 'var-node',
    title: 'Variable',
    position: { x: 20, y: 20 },
    outputs: [{ id: 'val', label: 'Value', type: 'number' }]
  });

  const targetNode = editor.addNode({
    id: 'target-node',
    title: 'Target',
    position: { x: 300, y: 20 },
    inputs: [
      { id: 'num', label: 'Gain', type: 'number', input: { type: 'number', value: 10, min: 0, step: 0.5 } },
      { id: 'txt', label: 'Name', type: 'text', input: true, placeholder: 'label' },
      { id: 'flag', label: 'Active', type: 'boolean', input: { type: 'checkbox', value: true } },
      { id: 'mode', label: 'Mode', input: { type: 'select', options: ['fast', 'exact'], value: 'exact' } },
      { id: 'doc', label: 'File', input: { type: 'file', accept: '.json', multiple: true } },
      { id: 'cam', label: 'Camera', input: { type: 'camera' } },
      { id: 'locked', label: 'Locked', input: { type: 'text', value: 'fixed', disabled: true } },
      { id: 'plain', label: 'Plain', type: 'any' }
    ]
  });

  // Dedicated DOM parts exist on port socket and inline control
  const numPort = targetNode.querySelector('.port.input[data-port-id="num"]');
  const numInput = targetNode.querySelector('[data-port-input="num"]');
  const txtInput = targetNode.querySelector('[data-port-input="txt"]');
  const flagInput = targetNode.querySelector('[data-port-input="flag"]');
  const modeInput = targetNode.querySelector('[data-port-input="mode"]');
  const docInput = targetNode.querySelector('[data-port-input="doc"]');
  const camInput = targetNode.querySelector('[data-port-input="cam"]');
  const lockedInput = targetNode.querySelector('[data-port-input="locked"]');
  const plainInput = targetNode.querySelector('[data-port-input="plain"]');

  assert.equal(numPort.getAttribute('part'), 'port input-port');
  assert.equal(numInput.getAttribute('part'), 'port-input');
  assert.equal(numInput.getAttribute('type'), 'number');
  assert.equal(numInput.value, '10');
  assert.equal(txtInput.getAttribute('type'), 'text');
  assert.equal(flagInput.checked, true);
  assert.equal(modeInput.tagName, 'SELECT');
  assert.equal(modeInput.value, 'exact');
  assert.equal(docInput.getAttribute('type'), 'file');
  assert.equal(docInput.getAttribute('accept'), '.json');
  assert.equal(docInput.multiple, true);
  assert.equal(camInput.getAttribute('type'), 'file');
  assert.equal(camInput.getAttribute('accept'), 'image/*');
  assert.equal(camInput.getAttribute('capture'), 'environment');
  assert.equal(lockedInput.disabled, true);
  assert.equal(plainInput, null);

  // User input updates port value and emits port-input-change
  let lastChange = null;
  editor.addEventListener('port-input-change', (e) => {
    lastChange = e.detail;
  });
  numInput.value = '42.5';
  numInput.dispatchEvent({ type: 'input' });
  assert.equal(lastChange.nodeId, 'target-node');
  assert.equal(lastChange.portId, 'num');
  assert.equal(lastChange.value, 42.5);
  assert.equal(editor.getPortValue('target-node', 'num'), 42.5);

  // Export preserves port input value
  const exported = editor.exportGraph();
  const exportedTarget = exported.nodes.find((n) => n.id === 'target-node');
  assert.equal(exportedTarget.inputs.find((p) => p.id === 'num').value, 42.5);

  // Connecting variable node disables the target inline input
  assert.equal(numInput.disabled, undefined);
  assert.equal(editor.isPortConnected('target-node', 'num'), false);

  editor.addEdge('var-node', 'target-node', 'val', 'num');
  assert.equal(editor.isPortConnected('target-node', 'num'), true);
  assert.equal(numInput.disabled, true);
  assert.equal(numPort.classList.contains('connected'), true);
  assert.equal(numInput.getAttribute('aria-disabled'), 'true');

  // Disabling the auto-disable flag keeps connected input editable, re-enabling disables it again
  editor.setConfig({ disableConnectedPortInputs: false });
  assert.equal(numInput.disabled, false);
  assert.equal(lockedInput.disabled, true);
  editor.setConfig({ disableConnectedPortInputs: true });
  assert.equal(numInput.disabled, true);

  // Removing variable node removes the edge and re-enables the input
  editor.removeNode(varNode.dataset.nodeId);
  assert.equal(editor.isPortConnected('target-node', 'num'), false);
  assert.equal(numInput.disabled, false);
  assert.equal(numPort.classList.contains('connected'), false);

  // setPortValue updates both data and DOM control
  editor.setPortValue('target-node', 'num', 99);
  assert.equal(editor.getPortValue('target-node', 'num'), 99);
  assert.equal(numInput.value, '99');

  editor.disconnectedCallback();
});

test('Output port label/socket order and edge layer stacking above nodes', async () => {
  const { getEditorStyles } = await import('../src/styles.js');
  const css = getEditorStyles();

  // .outputs .port-row must use flex-direction: row (not row-reverse) since label is appended before port socket
  const outputsRowBlock = css.match(/\.outputs\s+\.port-row\s*\{[^}]*\}/);
  assert.ok(outputsRowBlock, '.outputs .port-row CSS rule should exist');
  assert.match(outputsRowBlock[0], /flex-direction:\s*row\s*;/);
  assert.doesNotMatch(outputsRowBlock[0], /row-reverse/);

  // .edges-layer must stack above .nodes-layer
  const edgesLayerBlock = css.match(/\.edges-layer\s*\{[^}]*\}/);
  const nodesLayerBlock = css.match(/\.nodes-layer\s*\{[^}]*\}/);
  assert.ok(edgesLayerBlock && nodesLayerBlock);
  const edgesZ = Number(edgesLayerBlock[0].match(/z-index:\s*(\d+)/)?.[1] ?? 0);
  const nodesZ = Number(nodesLayerBlock[0].match(/z-index:\s*(\d+)/)?.[1] ?? 0);
  assert.ok(edgesZ > nodesZ, `expected .edges-layer z-index (${edgesZ}) > .nodes-layer z-index (${nodesZ})`);

  // Verify output port DOM order: [label, port]
  const { MockHTMLElement, mockDocument } = createMockDOM();
  globalThis.HTMLElement = MockHTMLElement;
  globalThis.document = mockDocument;
  globalThis.CustomEvent = class CustomEvent {
    constructor(type, opts = {}) {
      this.type = type;
      this.detail = opts.detail;
    }
  };

  const { GraphEditor } = await import(`../src/graph-editor.js?layout=${Date.now()}`);
  const editor = new GraphEditor();
  editor.connectedCallback();

  const node = editor.addNode({
    id: 'out-test',
    title: 'Out',
    inputs: [{ id: 'in', label: 'In' }],
    outputs: [{ id: 'out', label: 'Out' }]
  });

  const inRow = node.querySelector('[data-row-port-id="in"]');
  assert.equal(inRow.children[0].classList.contains('port'), true);
  assert.equal(inRow.children[1].classList.contains('port-label'), true);

  const outRow = node.querySelector('[data-row-port-id="out"]');
  assert.equal(outRow.children[0].classList.contains('port-label'), true);
  assert.equal(outRow.children[1].classList.contains('port'), true);

  // Matching port colors set --edge-stroke to exact port color
  const nA = editor.addNode({
    id: 'nA',
    color: '#0C71E4',
    outputs: [{ id: 'o', label: 'O' }]
  });
  const nB = editor.addNode({
    id: 'nB',
    color: '#0C71E4',
    inputs: [{ id: 'i', label: 'I' }]
  });
  const eSame = editor.addEdge('nA', 'nB', 'o', 'i');
  assert.equal(eSame.element.style['--edge-stroke'], '#0C71E4');

  // Distinct port colors create a linearGradient matching both ports and clean it up on removeEdge
  const nC = editor.addNode({
    id: 'nC',
    color: '#5AA9FF',
    inputs: [{ id: 'i', label: 'I' }]
  });
  const eDiff = editor.addEdge('nA', 'nC', 'o', 'i');
  assert.equal(eDiff.element.style['--edge-stroke'], `url(#edge-grad-${eDiff.id})`);
  assert.ok(editor.edgesLayer.querySelector(`#edge-grad-${eDiff.id}`));
  editor.removeEdge(eDiff.id);
  assert.equal(editor.edgesLayer.querySelector(`#edge-grad-${eDiff.id}`), null);

  editor.disconnectedCallback();
});

test('All local asset and ESM import paths in demos/*.html resolve to existing files', () => {
  const demosDir = resolve(rootDir, 'demos');
  const htmlFiles = readdirSync(demosDir).filter((f) => f.endsWith('.html'));
  assert.ok(htmlFiles.includes('esm-demo.html'), 'esm-demo.html should exist');

  for (const file of htmlFiles) {
    const fullPath = resolve(demosDir, file);
    const content = readFileSync(fullPath, 'utf8');

    const matches = [
      ...content.matchAll(/<(?:script|link|img)\b[^>]*?\s(?:src|href)=["'](?!https?:|#|data:)([^"']+)["']/gi),
      ...content.matchAll(/import\s+[\s\S]*?from\s+["'](?!https?:)([^"']+)["']/g)
    ];

    for (const m of matches) {
      const target = resolve(demosDir, m[1]);
      assert.ok(existsSync(target), `${file} references missing path: ${m[1]}`);
    }
  }
});
