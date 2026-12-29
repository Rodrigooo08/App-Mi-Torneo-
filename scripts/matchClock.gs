/**
 * Reloj de los partidos. Se pega en la planilla: Extensiones > Apps Script.
 * La primera vez hay que ejecutar "install" y aceptar los permisos.
 *
 * - Al poner status en "live", anota la hora de inicio en started_at.
 * - Al cumplirse el tiempo, cambia status a "finished".
 * - Al volver a "scheduled", borra la hora de inicio.
 *
 * Los tiempos deben coincidir con src/core/matchClock.ts.
 */
const HALF_MINUTES = 20;
const BREAK_MINUTES = 5;
const TIME_ZONE = 'America/Argentina/Jujuy';
const FORMAT = 'yyyy-MM-dd HH:mm:ss';

function install() {
  ScriptApp.getProjectTriggers()
    .filter((trigger) => trigger.getHandlerFunction() === 'finishMatches')
    .forEach((trigger) => ScriptApp.deleteTrigger(trigger));
  ScriptApp.newTrigger('finishMatches').timeBased().everyMinutes(1).create();
  finishMatches();
}

// Runs by itself on every manual edit, also from the Sheets mobile app.
function onEdit(e) {
  const sheet = e.range.getSheet();
  if (sheet.getName() !== 'matches') return;
  const columns = getColumns(sheet);
  if (e.range.getColumn() > columns.status || e.range.getLastColumn() < columns.status) return;

  for (let row = Math.max(2, e.range.getRow()); row <= e.range.getLastRow(); row++) {
    const status = sheet.getRange(row, columns.status).getValue();
    const startedAt = sheet.getRange(row, columns.started_at);
    if (status === 'live' && startedAt.isBlank()) {
      startedAt.setNumberFormat('@').setValue(Utilities.formatDate(new Date(), TIME_ZONE, FORMAT));
    }
    if (status === 'scheduled') startedAt.clearContent();
  }
}

// Runs every minute.
function finishMatches() {
  const sheet = SpreadsheetApp.getActive().getSheetByName('matches');
  const columns = getColumns(sheet);
  const now = Date.now();
  const total = (2 * HALF_MINUTES + BREAK_MINUTES) * 60 * 1000;

  sheet.getDataRange().getDisplayValues().forEach((values, index) => {
    if (index === 0 || values[columns.status - 1] !== 'live') return;
    const start = parseStart(values[columns.started_at - 1]);
    if (start === null || now < start + total) return;
    // Read again: someone may have changed it since the whole sheet was read.
    const status = sheet.getRange(index + 1, columns.status);
    if (status.getValue() === 'live') status.setValue('finished');
  });
}

function parseStart(text) {
  const parts = /^(\d{4}-\d{2}-\d{2}) (\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(text.trim());
  if (!parts) return null;
  const start = Date.parse(`${parts[1]}T${parts[2].padStart(2, '0')}:${parts[3]}:${parts[4] || '00'}-03:00`);
  return Number.isNaN(start) ? null : start;
}

// Columns are found by their header, so moving them does not break the script.
function getColumns(sheet) {
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getDisplayValues()[0];
  const find = (name) => {
    const index = headers.indexOf(name);
    if (index === -1) throw new Error(`Falta la columna ${name} en matches`);
    return index + 1;
  };
  return { status: find('status'), started_at: find('started_at') };
}
