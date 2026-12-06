import { GraphEditor, registerGraphEditor } from './graph-editor.js';
import { getEditorStyles } from './styles.js';
import { sanitizeHTML } from './sanitize.js';

registerGraphEditor('graph-editor');

export { GraphEditor, registerGraphEditor, getEditorStyles, sanitizeHTML };
export default GraphEditor;
