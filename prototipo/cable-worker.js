// Worker: riceve i blocchi del mix dal worklet (cable-tap.js) e li manda all'app su una
// connessione WebSocket locale. Sta fuori dal thread dell'interfaccia, così l'audio non si
// ferma se la pagina è occupata (per esempio mentre l'editor prepara un suono).
let ws = null;
let pending = [];

onmessage = e => {
  const { cmd, url, port } = e.data || {};
  if (cmd === "open") {
    ws = new WebSocket(url);
    ws.binaryType = "arraybuffer";
    ws.onopen = () => { postMessage({ ev: "open" }); for (const b of pending) ws.send(b); pending = []; };
    ws.onclose = () => { postMessage({ ev: "closed" }); ws = null; };
    ws.onerror = () => {};
    port.onmessage = m => {
      if (ws?.readyState === 1) ws.send(m.data);
      else if (ws?.readyState === 0 && pending.length < 10) pending.push(m.data);
    };
  } else if (cmd === "close") {
    ws?.close();
  }
};
