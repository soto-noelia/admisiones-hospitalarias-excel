/**
 * Dashboard interactivo en Google Sheets — Admisiones hospitalarias
 * Autora: Noelia Soto
 *
 * Qué hace (sobre una copia de la planilla convertida a Google Sheets):
 *  1. Agrega en BASE DEPURADA la columna R "Rango etario".
 *  2. Crea 9 tablas dinámicas en la hoja DASHBOARD (desde la columna AE), todas sobre BASE DEPURADA!A1:R10001.
 *  3. Reemplaza los gráficos por gráficos que salen de esas tablas (mismas ubicaciones).
 *  4. Agrega indicadores (total, mujeres, hombres, medicamento más suministrado).
 *  5. Agrega 3 controles de filtro (Período, Género, Patología) que afectan a todo el tablero.
 *
 * Uso: Extensiones > Apps Script > pegar este código > Servicios (+) > Google Sheets API > Agregar.
 *      Reemplazar ID_PLANILLA por el ID de la hoja (está en la URL) y ejecutar construirDashboard().
 * Nota: si la hoja está en español, las fórmulas usan ";" como separador.
 */
const ID_PLANILLA = 'PEGAR_AQUI_EL_ID_DE_LA_HOJA';

function construirDashboard() {
  const ss = SpreadsheetApp.openById(ID_PLANILLA);
  const id = ss.getId();
  const dep = ss.getSheetByName('BASE DEPURADA');
  const dash = ss.getSheetByName('DASHBOARD');
  const aux = ss.getSheetByName('AUXILIAR');
  const preg = ss.getSheetByName('PREGUNTAS Y RESPUESTAS');
  const depId = dep.getSheetId(), dashId = dash.getSheetId();
  const auxId = aux.getSheetId(), pregId = preg.getSheetId();

  // 1) Rango etario (valores, para evitar problemas de configuración regional)
  dep.getRange('R1').setValue('Rango etario');
  const ages = dep.getRange('B2:B10001').getValues();
  dep.getRange('R2:R10001').setValues(ages.map(r => [r[0] === '' ? '' :
    (r[0] <= 40 ? '18 - 40' : r[0] <= 60 ? '41 - 60' : r[0] <= 80 ? '61 - 80' : '81 o más')]));

  // Geometría para ubicar objetos en píxeles
  if (dash.getMaxColumns() < 70) dash.insertColumnsAfter(dash.getMaxColumns(), 70 - dash.getMaxColumns());
  if (dash.getMaxRows() < 60) dash.insertRowsAfter(dash.getMaxRows(), 60 - dash.getMaxRows());
  const colW = [], rowH = [];
  for (let c = 1; c <= 70; c++) colW.push(dash.getColumnWidth(c));
  for (let r = 1; r <= 60; r++) rowH.push(dash.getRowHeight(r));
  function pos(x, y, w, h) {
    let c = 0, r = 0;
    while (x >= colW[c]) { x -= colW[c]; c++; }
    while (y >= rowH[r]) { y -= rowH[r]; r++; }
    return { overlayPosition: { anchorCell: { sheetId: dashId, rowIndex: r, columnIndex: c },
      offsetXPixels: Math.round(x), offsetYPixels: Math.round(y), widthPixels: Math.round(w), heightPixels: Math.round(h) } };
  }
  function rgb(h) { return { rgbColor: { red: parseInt(h.substr(0, 2), 16) / 255,
    green: parseInt(h.substr(2, 2), 16) / 255, blue: parseInt(h.substr(4, 2), 16) / 255 } }; }
  function src(sheetId, r0, r1, c0, c1) { return { sourceRange: { sources: [{ sheetId: sheetId,
    startRowIndex: r0, endRowIndex: r1, startColumnIndex: c0, endColumnIndex: c1 }] } }; }

  // 2) Gráficos actuales: guardar ubicación y borrar
  const info = Sheets.Spreadsheets.get(id, { fields: 'sheets(properties(sheetId),charts(chartId,spec,position))' });
  const old = (info.sheets.find(s => s.properties.sheetId === dashId).charts) || [];
  const MAP = {};
  MAP[auxId + ':3:0'] = 'mes'; MAP[auxId + ':3:3'] = 'gen'; MAP[auxId + ':8:3'] = 'pat';
  MAP[auxId + ':3:9'] = 'adm'; MAP[pregId + ':66:1'] = 'edad'; MAP[auxId + ':4:12'] = 'med'; MAP[auxId + ':3:6'] = 'sangre';
  function key(ch) {
    const s = ch.spec; let d;
    try { d = s.pieChart ? s.pieChart.domain.sourceRange.sources[0] : s.basicChart.domains[0].domain.sourceRange.sources[0]; }
    catch (e) { return 'x'; }
    return d.sheetId + ':' + (d.startRowIndex || 0) + ':' + (d.startColumnIndex || 0);
  }
  const P = {};
  old.forEach(ch => { const k = MAP[key(ch)]; if (k) P[k] = ch.position; });
  const req1 = old.map(ch => ({ deleteEmbeddedObject: { objectId: ch.chartId } }));

  // 3) Tablas dinámicas
  const SRC = { sheetId: depId, startRowIndex: 0, endRowIndex: 10001, startColumnIndex: 0, endColumnIndex: 18 };
  const VAL = [{ summarizeFunction: 'COUNTA', sourceColumnOffset: 0 }];
  const PCT = [{ summarizeFunction: 'COUNTA', sourceColumnOffset: 0, calculatedDisplayType: 'PERCENT_OF_COLUMN_TOTAL' }];
  const C = { mes: 30, gen: 33, pat: 36, adm: 39, edad: 42, sangre: 45, medtop: 48, total: 51, med: 54 };
  function pivot(col, pt) {
    pt.source = SRC;
    req1.push({ updateCells: { start: { sheetId: dashId, rowIndex: 0, columnIndex: col },
      rows: [{ values: [{ pivotTable: pt }] }], fields: 'pivotTable' } });
  }
  pivot(C.mes, { rows: [{ sourceColumnOffset: 5, showTotals: false, sortOrder: 'ASCENDING', groupRule: { dateTimeRule: { type: 'MONTH' } } }], values: VAL });
  pivot(C.gen, { rows: [{ sourceColumnOffset: 2, showTotals: false, sortOrder: 'ASCENDING' }], values: VAL });
  pivot(C.pat, { rows: [{ sourceColumnOffset: 4, showTotals: false, sortOrder: 'DESCENDING', valueBucket: { valuesIndex: 0 } }], values: PCT });
  pivot(C.adm, { rows: [{ sourceColumnOffset: 12, showTotals: false, sortOrder: 'ASCENDING' }], values: VAL });
  pivot(C.edad, { rows: [{ sourceColumnOffset: 17, showTotals: false, sortOrder: 'ASCENDING' }], values: VAL });
  pivot(C.sangre, { rows: [{ sourceColumnOffset: 3, showTotals: false, sortOrder: 'ASCENDING' }], values: PCT });
  pivot(C.medtop, { rows: [{ sourceColumnOffset: 14, showTotals: false, sortOrder: 'DESCENDING', valueBucket: { valuesIndex: 0 } }], values: VAL });
  pivot(C.total, { values: VAL });
  pivot(C.med, { rows: [{ sourceColumnOffset: 4, showTotals: false, sortOrder: 'ASCENDING' }],
                 columns: [{ sourceColumnOffset: 14, showTotals: false, sortOrder: 'ASCENDING' }], values: VAL });
  Sheets.Spreadsheets.batchUpdate({ requests: req1 }, id);
  SpreadsheetApp.flush();

  // Celdas de indicadores (separador ";" para hojas en español)
  dash.getRange('AH8').setValue('Mujeres');
  dash.getRange('AI8').setFormula('=IFERROR(VLOOKUP("Female";AH2:AI3;2;FALSE);0)');
  dash.getRange('AH9').setValue('Hombres');
  dash.getRange('AI9').setFormula('=IFERROR(VLOOKUP("Male";AH2:AI3;2;FALSE);0)');
  dash.getRange('AW8').setFormula('=AW2&" · "&FIXED(AX2;0)&" veces"');
  dash.getRange('AI8:AI9').setNumberFormat('#,##0');
  dash.getRange('AZ2').setNumberFormat('#,##0');
  SpreadsheetApp.flush();

  // 4) Gráficos
  const NAVY = '003E53', TEAL = '1F7A8C', SKY = '5FB0C9', PALE = 'A9D6E5', SLATE = '7A9CC6';
  const AX = [{ position: 'BOTTOM_AXIS', format: { fontSize: 8, foregroundColorStyle: rgb(NAVY) } },
              { position: 'LEFT_AXIS', format: { fontSize: 8, foregroundColorStyle: rgb(NAVY) } }];
  function spec(inner) { return Object.assign(inner, { hiddenDimensionStrategy: 'SHOW_ALL', fontName: 'Calibri', backgroundColorStyle: rgb('FFFFFF') }); }
  function basic(type, dom, series, legend, headerCount) {
    return spec({ basicChart: { chartType: type, legendPosition: legend || 'NO_LEGEND', headerCount: headerCount || 0, axis: AX,
      domains: [{ domain: dom }],
      series: series.map(s => {
        const o = { series: s.src, targetAxis: type === 'BAR' ? 'BOTTOM_AXIS' : 'LEFT_AXIS', colorStyle: rgb(s.color) };
        if (s.label) o.dataLabel = { type: 'DATA', placement: 'OUTSIDE_END', textFormat: { fontSize: 8, foregroundColorStyle: rgb(NAVY) } };
        return o; }) } });
  }
  function pie(dom, ser, legend, hole) { return spec({ pieChart: { domain: dom, series: ser, legendPosition: legend, pieHole: hole } }); }
  function score(r0, c0, size) {
    return spec({ scorecardChart: { keyValueData: src(dashId, r0, r0 + 1, c0, c0 + 1), numberFormatSource: 'FROM_DATA',
      keyValueFormat: { textFormat: { fontSize: size, bold: true, foregroundColorStyle: rgb(NAVY) } } } });
  }
  function add(chartSpec, position) { return { addChart: { chart: { spec: chartSpec, position: position } } }; }
  const D = dashId, fb = pos(200, 450, 300, 180), req2 = [];
  req2.push(add(basic('COLUMN', src(D, 1, 13, C.mes, C.mes + 1), [{ src: src(D, 1, 13, C.mes + 1, C.mes + 2), color: TEAL }]), P.mes || fb));
  req2.push(add(pie(src(D, 1, 3, C.gen, C.gen + 1), src(D, 1, 3, C.gen + 1, C.gen + 2), 'BOTTOM_LEGEND', 0.5), P.gen || fb));
  req2.push(add(basic('BAR', src(D, 1, 7, C.pat, C.pat + 1), [{ src: src(D, 1, 7, C.pat + 1, C.pat + 2), color: TEAL, label: true }]), P.pat || fb));
  req2.push(add(basic('COLUMN', src(D, 1, 4, C.adm, C.adm + 1), [{ src: src(D, 1, 4, C.adm + 1, C.adm + 2), color: NAVY, label: true }]), P.adm || fb));
  req2.push(add(basic('COLUMN', src(D, 1, 5, C.edad, C.edad + 1), [{ src: src(D, 1, 5, C.edad + 1, C.edad + 2), color: SKY, label: true }]), P.edad || fb));
  req2.push(add(pie(src(D, 1, 9, C.sangre, C.sangre + 1), src(D, 1, 9, C.sangre + 1, C.sangre + 2), 'RIGHT_LEGEND', 0.45), P.sangre || fb));
  req2.push(add(basic('BAR', src(D, 1, 8, C.med, C.med + 1),
    [NAVY, TEAL, SKY, PALE, SLATE].map((col, j) => ({ src: src(D, 1, 8, C.med + 1 + j, C.med + 2 + j), color: col })), 'RIGHT_LEGEND', 1), P.med || fb));
  req2.push(add(score(1, C.total, 20), pos(300, 50, 84, 40)));      // total de pacientes
  req2.push(add(score(8, C.gen + 1, 14), pos(431, 64, 78, 30)));    // hombres
  req2.push(add(score(7, C.gen + 1, 14), pos(521, 64, 78, 30)));    // mujeres
  req2.push(add(score(7, C.medtop, 10), pos(745, 56, 136, 38)));    // medicamento más suministrado

  // 5) Controles de filtro
  const DR = { sheetId: depId, startRowIndex: 0, endRowIndex: 10001, startColumnIndex: 0, endColumnIndex: 18 };
  function slicer(colIdx, title, p) {
    return { addSlicer: { slicer: { spec: { dataRange: DR, columnIndex: colIdx, title: title, applyToPivotTables: true,
      textFormat: { fontFamily: 'Calibri', fontSize: 9, foregroundColorStyle: rgb(NAVY) }, backgroundColorStyle: rgb('FFFFFF') },
      position: p } } };
  }
  req2.push(slicer(6, 'Período', pos(18, 132, 185, 32)));
  req2.push(slicer(2, 'Género', pos(18, 242, 185, 32)));
  req2.push(slicer(4, 'Patología', pos(18, 362, 185, 32)));

  // Colores del tema (los gráficos circulares los toman de acá)
  req2.push({ updateSpreadsheetProperties: { fields: 'spreadsheetTheme', properties: { spreadsheetTheme: {
    primaryFontFamily: 'Calibri', themeColors: [
      { colorType: 'TEXT', color: rgb('13212B') }, { colorType: 'BACKGROUND', color: rgb('FFFFFF') },
      { colorType: 'ACCENT1', color: rgb('5FB0C9') }, { colorType: 'ACCENT2', color: rgb('003E53') },
      { colorType: 'ACCENT3', color: rgb('1F7A8C') }, { colorType: 'ACCENT4', color: rgb('A9D6E5') },
      { colorType: 'ACCENT5', color: rgb('7A9CC6') }, { colorType: 'ACCENT6', color: rgb('C9D7EA') },
      { colorType: 'LINK', color: rgb('0B6B73') } ] } } } });

  Sheets.Spreadsheets.batchUpdate({ requests: req2 }, id);
  Logger.log('Listo: tablas dinámicas, gráficos, indicadores y filtros creados.');
}
