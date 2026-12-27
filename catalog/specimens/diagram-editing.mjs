// The editing-surface example of catalog/components/diagram.mjs.
export const editingSurface = {
  id: "editing-surface",
  interaction: { kind: "static", reasons: ["application-behavior"] },
  title: "Editing surface with selection, handles and a guide",
  description: "`data-forma-editing` on the figure turns on the editing affordances. Draft article and its connector are selected, Legal review is the source of a new connection, the connector shows a handle at each end and a guide marks an alignment. The application owns every state and all behaviour. Geometry arrives as `data-forma-diagram-*` attributes, as a Limen view binds it. Without `data-forma-editing` the same markup shows none of the affordances.",
  html: `<forma-diagram class="forma-component-tag">
  <figure class="forma-diagram" data-forma-editing aria-labelledby="diagram-editing-surface-title">
    <figcaption id="diagram-editing-surface-title">Publication workflow, editing</figcaption>
    <div class="forma-diagram__viewport" tabindex="0" role="group" aria-label="Publication workflow canvas, scroll to see all items">
      <div class="forma-diagram__canvas" data-forma-diagram-canvas-w="640" data-forma-diagram-canvas-h="330">
        <svg class="forma-diagram__wires" aria-hidden="true" focusable="false">
          <defs>
            <marker id="diagram-editing-surface-arrow" class="forma-diagram-marker" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z"/></marker>
          </defs>
        </svg>
        <div class="forma-diagram__wire-layer"><svg class="forma-diagram__wires" aria-hidden="true" focusable="false"><path class="forma-diagram-connector" data-forma-selected="true" d="M230 74 H400" marker-end="url(#diagram-editing-surface-arrow)"/></svg></div>
        <div class="forma-diagram__wire-layer"><svg class="forma-diagram__wires" aria-hidden="true" focusable="false"><path class="forma-diagram-connector" data-forma-selected="false" data-forma-line="dashed" d="M500 108 V256 H234" marker-end="url(#diagram-editing-surface-arrow)"/></svg></div>
        <div class="forma-diagram-node" role="button" tabindex="0" aria-pressed="true" data-forma-shape="rounded" data-forma-diagram-x="30" data-forma-diagram-y="24" data-forma-diagram-w="200" data-forma-diagram-fill="#e8f0ff" data-forma-diagram-accent="var(--forma-color-accent-primary)">
          <svg class="forma-diagram-node__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="none" stroke="currentColor" stroke-width="2" d="M5 3h10l4 4v14H5zM8 11h8M8 15h8"/></svg>
          <p class="forma-diagram-node__kind">Task</p>
          <h3 class="forma-diagram-node__label">Draft article</h3>
          <span class="forma-diagram-handle" data-forma-handle="resize" aria-hidden="true"></span>
        </div>
        <div class="forma-diagram-node" role="button" tabindex="0" aria-pressed="false" data-forma-connecting="source" data-forma-diagram-x="400" data-forma-diagram-y="36" data-forma-diagram-w="200">
          <p class="forma-diagram-node__kind">Decision</p>
          <h3 class="forma-diagram-node__label">Legal review</h3>
          <span class="forma-diagram-handle" data-forma-handle="resize" aria-hidden="true"></span>
        </div>
        <div class="forma-diagram-node" role="button" tabindex="0" aria-pressed="false" data-forma-diagram-x="30" data-forma-diagram-y="220" data-forma-diagram-w="200">
          <p class="forma-diagram-node__kind">Task</p>
          <h3 class="forma-diagram-node__label">Rework</h3>
          <span class="forma-diagram-handle" data-forma-handle="resize" aria-hidden="true"></span>
        </div>
        <button type="button" class="forma-diagram-handle" data-forma-handle="endpoint" aria-pressed="false" aria-label="Move the start of this connector (now Draft article)" data-forma-diagram-x="230" data-forma-diagram-y="74"></button>
        <button type="button" class="forma-diagram-handle" data-forma-handle="endpoint" aria-pressed="true" aria-label="Move the end of this connector (now Legal review)" data-forma-diagram-x="400" data-forma-diagram-y="74"></button>
        <div class="forma-diagram-guide" data-forma-axis="x" aria-hidden="true" style="--forma-diagram-guide: 30px;"></div>
      </div>
    </div>
    <ol class="forma-diagram__relations" aria-label="Relationships">
      <li>Draft article leads to Legal review (solid line). Selected.</li>
      <li>Legal review leads to Rework when changes are requested (dashed line).</li>
    </ol>
  </figure>
</forma-diagram>`
};
