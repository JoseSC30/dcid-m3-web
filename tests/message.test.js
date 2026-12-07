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
