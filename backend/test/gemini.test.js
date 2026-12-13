import assert from "node:assert/strict";
import { test } from "node:test";
import { getAIReply } from "../src/services/ai/gemini.service.js";

test("Gemini uses header authentication and converts consecutive messages into one turn", async (t) => {
  const previousKey = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = "test-credential";
  t.after(() => {
    if (previousKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = previousKey;
  });

  const request = t.mock.method(globalThis, "fetch", async () => Response.json({
    candidates: [{ content: { parts: [{ thought: true, text: "private" }, { text: "Hello" }] } }],
  }));

  const reply = await getAIReply([
    { role: "system", content: "Be concise" },
    { role: "assistant", content: "A truncated leading reply" },
    { role: "user", content: "Hi" },
    { role: "user", content: "Any advice?" },
  ]);

  const [url, options] = request.mock.calls[0].arguments;
  const payload = JSON.parse(options.body);
  assert.equal(reply, "Hello");
  assert.equal(options.headers["x-goog-api-key"], "test-credential");
  assert.equal(url.includes("test-credential"), false);
  assert.deepEqual(payload.systemInstruction.parts, [{ text: "Be concise" }]);
  assert.deepEqual(payload.contents, [{ role: "user", parts: [{ text: "Hi" }, { text: "Any advice?" }] }]);

  request.mock.mockImplementation(async () => Response.json({
    error: { message: "provider detail with test-credential" },
  }, { status: 429 }));
  await assert.rejects(getAIReply([{ role: "user", content: "Hi" }]), {
    code: "HTTP_429",
    message: "Gemini request failed (HTTP_429)",
  });
});
