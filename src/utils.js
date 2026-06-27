export const DOW = ['일','월','화','수','목','금','토'];

export function fmtDate(s) {
  const d = new Date(s + 'T00:00:00');
  return (d.getMonth()+1) + '월 ' + d.getDate() + '일 (' + DOW[d.getDay()] + ')';
}

export function fmtDT(iso) {
  const d = new Date(iso);
  return (d.getMonth()+1) + '/' + String(d.getDate()).padStart(2,'0') + ' ' +
    String(d.getHours()).padStart(2,'0') + ':' + String(d.getMinutes()).padStart(2,'0');
}

export function toDS(d) {
  return d.getFullYear() + '-' +
    String(d.getMonth()+1).padStart(2,'0') + '-' +
    String(d.getDate()).padStart(2,'0');
}
