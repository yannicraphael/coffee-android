// Stapel offener Ebenen (Sheets). Die Android-Zurücktaste schliesst immer die oberste Ebene.
const stack = [];

export function pushLayer(close) {
  stack.push(close);
  return () => {
    const i = stack.lastIndexOf(close);
    if (i >= 0) stack.splice(i, 1);
  };
}

// true, wenn eine Ebene geschlossen wurde.
export function closeTopLayer() {
  const close = stack[stack.length - 1];
  if (!close) return false;
  close();
  return true;
}
