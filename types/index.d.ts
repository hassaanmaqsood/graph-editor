export type EdgeStyle = 'bezier' | 'straight' | 'step';
export type EditorTheme = 'dark' | 'light';
export type NodeLayout = 'classic' | 'modern';

export interface Point {
  x: number;
  y: number;
}

export type PortInputKind =
  | 'text'
  | 'number'
  | 'range'
  | 'slider'
  | 'checkbox'
  | 'color'
  | 'file'
  | 'media'
  | 'camera'
  | 'image'
  | 'video'
  | 'audio'
  | 'date'
  | 'time'
  | 'datetime-local'
  | 'email'
  | 'url'
  | 'password'
  | 'search'
  | 'tel'
  | 'select'
  | 'textarea';

export interface PortInputConfig {
  type?: PortInputKind | string;
  value?: unknown;
  defaultValue?: unknown;
  placeholder?: string;
  min?: number | string;
  max?: number | string;
  step?: number | string;
  accept?: string;
  capture?: string | boolean;
  multiple?: boolean;
  rows?: number;
  options?: Array<string | { label: string; value: string }>;
  disabled?: boolean;
  readonly?: boolean;
  attributes?: Record<string, string | number | boolean>;
}

export interface PortDefinition {
  id: string;
  label?: string;
  type?: string;
  input?: boolean | PortInputKind | PortInputConfig;
  inputType?: PortInputKind | string;
  value?: unknown;
  defaultValue?: unknown;
  placeholder?: string;
  accept?: string;
  capture?: string | boolean;
  multiple?: boolean;
  min?: number | string;
  max?: number | string;
  step?: number | string;
  options?: Array<string | { label: string; value: string }>;
  disabled?: boolean;
  readonly?: boolean;
}

export interface NodeData {
  id?: string;
  title?: string;
  position?: Point;
  inputs?: PortDefinition[];
  outputs?: PortDefinition[];
  content?: string;
  color?: string;
  [key: string]: unknown;
}

export interface GraphEditorConfig {
  snapRadius?: number;
  gridSize?: number;
  showGrid?: boolean;
  edgeStyle?: EdgeStyle;
  theme?: EditorTheme;
  zoomSpeed?: number;
  minZoom?: number;
  maxZoom?: number;
  zoomToMouse?: boolean;
  enableKeyboardShortcuts?: boolean;
  nodeLayout?: NodeLayout;
  validatePortTypes?: boolean;
  allowUnsafeHTML?: boolean;
  enablePortInputs?: boolean;
  disableConnectedPortInputs?: boolean;
}

export interface NodeRecord {
  id: string;
  element: HTMLElement;
  data: NodeData & { id: string; position: Point };
}

export interface EdgeRecord {
  id: string;
  sourceNode: string;
  targetNode: string;
  sourcePort: string;
  targetPort: string;
  element: SVGPathElement;
}

export interface SerializedEdge {
  id: string;
  source: string;
  target: string;
  sourcePort: string;
  targetPort: string;
}

export interface SerializedGraph {
  nodes: Array<NodeData & { id: string; position: Point }>;
  edges: SerializedEdge[];
}

export class GraphEditor extends HTMLElement {
  nodes: Map<string, { element: HTMLElement; data: NodeData }>;
  edges: Map<string, Omit<EdgeRecord, 'id'>>;
  selectedElement: HTMLElement | SVGPathElement | null;
  canvasOffset: Point;
  scale: number;
  config: Required<GraphEditorConfig>;

  setConfig(config: GraphEditorConfig): void;
  addNode(nodeData?: NodeData): HTMLElement;
  removeNode(nodeId: string): void;
  getNodes(): NodeRecord[];
  getNodeData(nodeId: string): (NodeData & { position: Point }) | null;
  updateNodeContent(nodeId: string, content: string): void;
  updateNodeTitle(nodeId: string, title: string): void;

  isPortConnected(nodeId: string, portId: string): boolean;
  getPortValue(nodeId: string, portId: string): unknown;
  setPortValue(nodeId: string, portId: string, value: unknown): void;

  addEdge(
    sourceNodeId: string,
    targetNodeId: string,
    sourcePortId: string,
    targetPortId: string
  ): Omit<EdgeRecord, 'id'> | null;
  removeEdge(edgeId: string): void;
  getEdges(): EdgeRecord[];
  updateConnectedEdges(node: HTMLElement): void;
  updateAllEdges(): void;

  clearSelection(): void;
  deleteSelected(): void;

  centerView(): void;
  fitToView(): void;
  setZoom(scale: number): void;
  getCenter(): Point;

  exportGraph(): SerializedGraph;
  importGraph(data: SerializedGraph): void;
  clearGraph(): void;

  setStylesheet(css: string): void;
  loadStylesheetFromURL(url: string): Promise<void>;
}

export function registerGraphEditor(tagName?: string): boolean;
export function getEditorStyles(): string;
export function sanitizeHTML(html: string): string;

export default GraphEditor;

declare global {
  interface HTMLElementTagNameMap {
    'graph-editor': GraphEditor;
  }
}
