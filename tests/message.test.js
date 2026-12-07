import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

test("Message muestra el texto y su tipo, o no muestra nada sin texto", async () => {
  const server = await createServer({
    root: fileURLToPath(new URL("..", import.meta.url)),
    server: { middlewareMode: true },
    optimizeDeps: { noDiscovery: true, include: [] },
    appType: "custom",
  });

  try {
    const { default: Message } = await server.ssrLoadModule("/src/components/Message.jsx");
    const markup = renderToStaticMarkup(React.createElement(Message, { text: "Error", type: "error" }));
    assert.match(markup, /role="status"/);
    assert.match(markup, /class="message error"/);
    assert.match(markup, />Error</);
    assert.equal(renderToStaticMarkup(React.createElement(Message, { text: "" })), "");
  } finally {
    await server.close();
  }
});

test("Organizer muestra los campos del evento y del sector con sus valores iniciales", async () => {
  const server = await createServer({
    root: fileURLToPath(new URL("..", import.meta.url)),
    server: { middlewareMode: true },
    optimizeDeps: { noDiscovery: true, include: [] },
    appType: "custom",
  });
  const previousStorage = globalThis.sessionStorage;
  globalThis.sessionStorage = { getItem: () => null };
  try {
    const { default: Organizer } = await server.ssrLoadModule("/src/pages/Organizer.jsx");
    const { AuthProvider } = await server.ssrLoadModule("/src/contexts/AuthContext.jsx");
    const markup = renderToStaticMarkup(
      React.createElement(AuthProvider, null, React.createElement(Organizer)),
    );
    assert.match(markup, /Nombre<input required="" type="text" value=""/);
    assert.match(markup, /Fecha<input required="" type="datetime-local" value=""/);
    assert.match(markup, /URL de imagen<input type="text" value=""/);
    assert.match(markup, /Nombre<input required="" type="text" step="1" value="General"/);
    assert.match(markup, /Precio \(Bs\)<input required="" type="number" min="0" step="0.01" value="50"/);
    assert.match(markup, /Cupo total<input required="" type="number" min="0" step="1" value="100"/);
  } finally {
    if (previousStorage === undefined) delete globalThis.sessionStorage;
    else globalThis.sessionStorage = previousStorage;
    await server.close();
  }
});
