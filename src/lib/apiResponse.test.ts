import { describe, expect, it } from "vitest";
import { readApiResponse } from "./apiResponse";

const FALLBACK_MESSAGE = "エラーが発生しました。時間をおいて再度お試しください。";

describe("readApiResponse", () => {
  it("成功時は JSON を返す", async () => {
    expect(await readApiResponse(Response.json({ id: "abc" }, { status: 201 }))).toEqual({ id: "abc" });
  });

  it("API が返した文言をエラーにする", async () => {
    const res = Response.json({ error: "上限に達しました。" }, { status: 422 });
    await expect(readApiResponse(res)).rejects.toThrow("上限に達しました。");
  });

  it.each([
    ["空ボディの500", new Response("", { status: 500 })],
    ["HTMLの502", new Response("<html></html>", { status: 502 })],
    ["空ボディの200", new Response("", { status: 200 })],
    ["文言がオブジェクトの400", Response.json({ error: { fieldErrors: {} } }, { status: 400 })],
  ])("%s では日本語の既定文言をエラーにする", async (_name, res) => {
    await expect(readApiResponse(res)).rejects.toThrow(FALLBACK_MESSAGE);
  });
});
