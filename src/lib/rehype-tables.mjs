// Every table in a guide (24 Dec 2026): headers get their scope, and a wide table can become one card per row on a phone,
// so no cost or time hides behind a sideways swipe. The card labels come from the header row (data-label), and the roles
// keep it a table for screen readers, because display:block takes that away. Styles: "Tables" in src/styles/global.css.
const elements = (node, name) => (node.children ?? []).flatMap((child) => [...(child.tagName === name ? [child] : []), ...elements(child, name)]);
const text = (node) => node.value ?? (node.children ?? []).map(text).join('');

export default function rehypeTables() {
  return (tree) => {
    for (const table of elements(tree, 'table')) {
      const labels = elements(table, 'th').map((th) => text(th).trim());
      for (const th of elements(table, 'th')) th.properties = { ...th.properties, scope: 'col', role: 'columnheader' };
      const rows = elements(table, 'tr').map((tr) => elements(tr, 'td')).filter((cells) => cells.length);
      const wordy = rows.some((cells) => cells.some((cell) => text(cell).trim().length > 28));
      // Two columns fit a phone as they are, and so do three columns of short figures. A long list of figures keeps its columns.
      const stack = labels.length >= 3 && (wordy || labels.length > 3) && !(rows.length > 20 && labels.length > 4);
      table.properties = { ...table.properties, role: 'table', className: [stack && 'stack', labels.length > 5 && 'wide'].filter(Boolean) };
      for (const part of [...elements(table, 'thead'), ...elements(table, 'tbody')]) part.properties = { ...part.properties, role: 'rowgroup' };
      for (const tr of elements(table, 'tr')) tr.properties = { ...tr.properties, role: 'row' };
      for (const cells of rows) cells.forEach((cell, i) => {
        cell.properties = { ...cell.properties, role: i ? 'cell' : 'rowheader', ...(stack && i && labels[i] ? { 'data-label': labels[i] } : {}) };
      });
    }
  };
}
