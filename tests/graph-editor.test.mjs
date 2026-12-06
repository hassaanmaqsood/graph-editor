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

    appendChild(child) {
      child.parentNode = this;
      this.children.push(child);
      return child;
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
      const portAttr = selector.match(/^\[data-port-id="(.+)"\]$/);
      if (portAttr) {
        return this.dataset.portId === portAttr[1];
      }
      if (selector.startsWith('.')) {
        const parts = selector.slice(1).split('.');
        return parts.every((p) => this.classList.contains(p));
      }
      return false;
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

  // disconnectedCallback cleans up all document listeners
  editor.disconnectedCallback();
  assert.equal(mockDocument._listenerCount('pointermove'), 0);
  assert.equal(mockDocument._listenerCount('pointerup'), 0);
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
