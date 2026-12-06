# Graph Editor

Graph Editor is a node-based graph editor Web Component. It uses standard JavaScript with zero external dependencies.

## Features

- Runs in any modern browser without a framework.
- Supports ES module imports and classic script tags.
- Supports pan, cursor zoom, and grid snap.
- Draws bezier, straight, and step edges.
- Supports multi-node selection and keyboard navigation.
- Exports and imports graph data as JSON.
- Sanitizes node HTML content before rendering.
- Supports custom CSS variables and external stylesheets.

## Installation

Install the package from npm:

```bash
npm install @hassaanmaqsood/graph-editor
```

Or import the ES module from jsDelivr:

```html
<script type="module">
  import { GraphEditor } from 'https://cdn.jsdelivr.net/gh/hassaanmaqsood/graph-editor@main/dist/graph-editor.esm.js';
</script>
```

Or load the classic script file:

```html
<script src="https://cdn.jsdelivr.net/gh/hassaanmaqsood/graph-editor@main/graph-editor-unified.js"></script>
```

## Basic Usage

Add the `graph-editor` element to your HTML page. Set its width and height in CSS. Use JavaScript to configure the editor, add nodes, and connect ports.

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <style>
    graph-editor {
      display: block;
      width: 100vw;
      height: 100vh;
    }
  </style>
</head>
<body>
  <graph-editor id="editor"></graph-editor>

  <script type="module">
    import './dist/graph-editor.esm.js';

    const editor = document.getElementById('editor');

    editor.setConfig({
      gridSize: 24,
      showGrid: true,
      theme: 'light',
      zoomToMouse: true,
      enableKeyboardShortcuts: true
    });

    const source = editor.addNode({
      id: 'node-1',
      title: 'Input',
      position: { x: 120, y: 160 },
      outputs: [{ id: 'out', label: 'Out', type: 'number' }]
    });

    const target = editor.addNode({
      id: 'node-2',
      title: 'Output',
      position: { x: 420, y: 160 },
      inputs: [{ id: 'in', label: 'In', type: 'number' }]
    });

    editor.addEdge(source.dataset.nodeId, target.dataset.nodeId, 'out', 'in');
  </script>
</body>
</html>
```

## Input Port Controls

Configure each input port to show an inline control (`text`, `number`, `range`, `checkbox`, `color`, `file`, `media`, `camera`, `video`, `audio`, `select`, `textarea`, and standard HTML input types).

When an edge connects an upstream node to that port, the editor disables the inline input control. When the edge disconnects, the editor enables the input control again.

```javascript
editor.addNode({
  id: 'filter-1',
  title: 'Filter',
  position: { x: 320, y: 160 },
  inputs: [
    { id: 'name', label: 'Name', type: 'text', input: { type: 'text', placeholder: 'Enter name' } },
    { id: 'gain', label: 'Gain', type: 'number', input: { type: 'number', value: 1.5, step: 0.1 } },
    { id: 'photo', label: 'Photo', type: 'file', input: { type: 'camera' } }
  ]
});
```

## Configuration

Call `editor.setConfig(options)` to change editor settings:

- `snapRadius`: Port connection snap distance in pixels. Default is `30`.
- `gridSize`: Grid cell size in pixels. Default is `20`.
- `showGrid`: Shows or hides the background grid. Default is `true`.
- `edgeStyle`: Sets the edge path type (`'bezier'`, `'straight'`, or `'step'`). Default is `'bezier'`.
- `theme`: Sets the color theme (`'dark'` or `'light'`). Default is `'dark'`.
- `nodeLayout`: Sets the node layout (`'classic'` or `'modern'`). Default is `'classic'`.
- `zoomSpeed`: Sets the wheel zoom step. Default is `0.1`.
- `minZoom`: Sets the minimum zoom scale. Default is `0.1`.
- `maxZoom`: Sets the maximum zoom scale. Default is `3`.
- `zoomToMouse`: Zooms toward the pointer when `true`. Default is `true`.
- `enableKeyboardShortcuts`: Enables or disables keyboard controls. Default is `true`.
- `validatePortTypes`: Rejects edges between mismatched port types when `true`. Default is `false`.
- `allowUnsafeHTML`: Disables HTML sanitization for node content when `true`. Default is `false`.
- `enablePortInputs`: Shows inline controls on configured input ports when `true`. Default is `true`.
- `disableConnectedPortInputs`: Disables inline input controls when an edge connects to the port. Default is `true`.

## Public Methods

- `setConfig(config)`: Updates editor options and refreshes the view.
- `addNode(nodeData)`: Adds a node and returns its element.
- `removeNode(nodeId)`: Removes a node and its connected edges.
- `getNodes()`: Returns an array of all node records.
- `getNodeData(nodeId)`: Returns the data and position for one node.
- `updateNodeTitle(nodeId, title)`: Updates the title text of a node.
- `updateNodeContent(nodeId, html)`: Updates the display HTML of a node.
- `isPortConnected(nodeId, portId)`: Returns `true` if an incoming edge connects to the port.
- `getPortValue(nodeId, portId)`: Returns the current value of an input port.
- `setPortValue(nodeId, portId, value)`: Sets the value of an input port and updates its control.
- `addEdge(sourceId, targetId, sourcePort, targetPort)`: Connects two ports and returns the edge data.
- `removeEdge(edgeId)`: Removes an edge by ID.
- `getEdges()`: Returns an array of all edge records.
- `clearSelection()`: Clears all selected nodes and edges.
- `deleteSelected()`: Deletes all selected nodes or edges.
- `exportGraph()`: Returns a JSON object with all nodes and edges.
- `importGraph(data)`: Clears the graph and loads nodes and edges from JSON.
- `clearGraph()`: Removes all nodes and edges.
- `centerView()`: Resets pan offset to `(0, 0)` and zoom scale to `1`.
- `fitToView()`: Adjusts pan and zoom to show all nodes.
- `setZoom(scale)`: Sets the zoom scale.
- `getCenter()`: Returns the canvas center coordinates.
- `setStylesheet(css)`: Applies a CSS string inside the shadow root.
- `loadStylesheetFromURL(url)`: Loads an external CSS file into the shadow root.

## Events

Listen for standard `CustomEvent` notifications on the `graph-editor` element:

- `editor-ready`: Fires when the element connects to the DOM.
- `node-added`: Fires when a node is added.
- `node-removed`: Fires when a node is removed.
- `node-moved`: Fires when a node drag operation ends.
- `edge-added`: Fires when an edge is created.
- `edge-removed`: Fires when an edge is removed.
- `port-input-change`: Fires when an inline port input value changes.
- `selection-changed`: Fires when selection changes.
- `zoom-changed`: Fires when zoom scale changes.

## Keyboard Shortcuts

Focus the `graph-editor` element to use keyboard controls:

- `Delete` or `Backspace`: Deletes selected nodes or edges.
- `Arrow` keys: Moves selected nodes, or pans the canvas when no node is selected.
- `Shift` + `Arrow` keys: Moves or pans faster.
- `+` or `=`: Zooms in.
- `-` or `_`: Zooms out.
- `0`: Resets zoom to 100 percent.
- `F`: Fits all nodes in the viewport.
- `Tab`: Selects the next node.
- `Shift` + `Tab`: Selects the previous node.
- `Ctrl` + `A` or `Cmd` + `A`: Selects all nodes.
- `Escape`: Clears the selection.

## Styling

Set CSS custom properties on `graph-editor` to change colors, sizes, and typography:

- `--font-mono`: Font family for nodes and labels.
- `--background-color`: Canvas background color.
- `--grid-color`: Grid line color.
- `--node-bg`: Node surface color.
- `--node-border`: Node border color.
- `--node-text`: Node title and text color.
- `--edge-color`: Default edge stroke color.
- `--edge-hover-color`: Edge and port hover color.
- `--port-color`: Default port socket color.
- `--selected-color`: Selected node and edge highlight color.

## Development

Run these commands in the project root directory:

```bash
npm run build
npm test
npm run demo
```

## License

This project uses the MIT License. See the `LICENSE` file for details.
