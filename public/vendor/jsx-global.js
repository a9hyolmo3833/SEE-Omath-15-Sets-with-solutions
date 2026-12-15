/* Global JSXGraph configuration for SEE Optional Mathematics diagrams */
if (window.JXG) {
  JXG.Options.board.showNavigation  = false;
  JXG.Options.board.showCopyright   = false;
  JXG.Options.board.keepAspectRatio = true;
  JXG.Options.board.zoom.enabled    = false;
  JXG.Options.board.pan.enabled     = false;
  JXG.Options.board.showInfobox     = false;
  JXG.Options.board.axis            = false;
  JXG.Options.board.grid            = false;

  JXG.Options.board.defaultAxes.x.name      = '<i>X</i>';
  JXG.Options.board.defaultAxes.x.withLabel = true;
  JXG.Options.board.defaultAxes.x.label     = { position: 'rt', offset: [-4, 12] };
  JXG.Options.board.defaultAxes.y.name      = '<i>Y</i>';
  JXG.Options.board.defaultAxes.y.withLabel = true;
  JXG.Options.board.defaultAxes.y.label     = { position: 'rt', offset: [10, -4] };

  window.COL = {
    black: '#0f172a',
    blue: '#1d4ed8',
    red: '#dc2626',
    orange: '#d97706',
    green: '#059669',
    gray: '#64748b',
    grid: '#cbd5e1',
    page: '#f8fafc'
  };

  JXG.Options.elements.strokeWidth     = 1.2;
  JXG.Options.elements.strokeColor     = COL.black;
  JXG.Options.elements.fixed           = true;
  JXG.Options.elements.highlight       = false;
  JXG.Options.elements.showInfobox     = false;
  ['line', 'segment', 'circle', 'curve', 'arc', 'functiongraph'].forEach(function (k) {
    if (!JXG.Options[k]) return;
    JXG.Options[k].strokeWidth = 1.2;
    JXG.Options[k].strokeColor = COL.black;
    JXG.Options[k].highlight = false;
  });
  JXG.Options.circle.fillColor = 'none';

  const LABEL_BG = 'white-space:nowrap;line-height:1.1';
  JXG.Options.point.size        = 2;
  JXG.Options.point.face        = 'o';
  JXG.Options.point.fillColor   = COL.black;
  JXG.Options.point.strokeColor = COL.black;
  JXG.Options.point.withLabel   = true;
  JXG.Options.point.highlight   = false;
  JXG.Options.label.fontSize    = 13;
  JXG.Options.label.strokeColor = COL.black;
  JXG.Options.label.cssStyle    = LABEL_BG;
  JXG.Options.label.highlight   = false;

  JXG.Options.text.fontSize    = 13;
  JXG.Options.text.strokeColor = COL.black;
  JXG.Options.text.display     = 'html';
  JXG.Options.text.cssStyle    = LABEL_BG;
  JXG.Options.text.highlight   = false;
  JXG.Options.text.useMathJax  = false;
  JXG.Options.text.anchorX     = 'left';
  JXG.Options.text.anchorY     = 'middle';

  JXG.Options.polygon.fillColor          = COL.blue;
  JXG.Options.polygon.fillOpacity        = 0.18;
  JXG.Options.polygon.highlightFillOpacity = 0.18;
  JXG.Options.polygon.vertices           = { visible: false };
  JXG.Options.polygon.borders            = { strokeWidth: 1.2, strokeColor: COL.black, highlight: false, fixed: true };

  JXG.Options.angle.fillOpacity          = 0;
  JXG.Options.angle.strokeColor          = COL.red;
  JXG.Options.angle.radius               = 0.8;
  JXG.Options.angle.withLabel            = false;
  JXG.Options.angle.label                = { fontSize: 13, strokeColor: COL.red, cssStyle: LABEL_BG };

  JXG.Options.grid.strokeColor   = COL.grid;
  JXG.Options.grid.strokeOpacity = 1;
  JXG.Options.grid.strokeWidth   = 0.6;
  JXG.Options.axis.strokeColor   = COL.black;
  JXG.Options.axis.highlight     = false;
  Object.assign(JXG.Options.axis.ticks, {
    strokeColor: COL.black,
    minorTicks: 0,
    majorHeight: 6,
    insertTicks: false,
    ticksDistance: 1,
    drawLabels: true,
    drawZero: false
  });
  JXG.Options.axis.ticks.label = Object.assign({}, JXG.Options.axis.ticks.label, {
    fontSize: 10,
    cssStyle: LABEL_BG,
    display: 'html',
    offset: [0, -11],
    anchorX: 'middle'
  });
  if (JXG.Options.ticks) {
    JXG.Options.ticks.label = Object.assign({}, JXG.Options.ticks.label, { display: 'html' });
  }
}
