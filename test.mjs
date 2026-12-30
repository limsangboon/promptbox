import { chromium } from "playwright";
import assert from "node:assert/strict";
const base = process.env.BASE_URL || "http://localhost:5173";
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await browser.newPage({
    permissions: ["clipboard-write", "clipboard-read"],
  });
  p.setDefaultTimeout(4000);
  p.on("pageerror", console.error);
  await p.goto(base);
  const click = (t) => p.getByText(t, { exact: true }).first().click();
  // 화면이 바뀐 뒤에 다음 동작을 하도록 큰 제목을 기다립니다.
  const heading = (t) => p.locator("h1", { hasText: t }).waitFor();
  await click("로컬 데모 시작");
  await p.waitForSelector("article");
  assert((await p.getByText("로컬 데모").count()) === 1);
  await p.fill("input", "없는검색어");
  await p.getByText("조건에 맞는 프롬프트가 없습니다.").waitFor();
  await p.fill("input", "");
  await p.locator("article button.star").first().click();
  await p.waitForSelector("article:first-child button[aria-pressed=false]");
  await click("즐겨찾기");
  await heading("즐겨찾기");
  await p.waitForSelector("article");
  assert.equal(await p.locator("article").count(), 2);
  await click("보관함");
  await heading("프롬프트 보관함");
  await p.waitForSelector("article");
  await click("카페");
  assert.equal(await p.locator("article").count(), 2);
  await click("새 프롬프트");
  await heading("새 프롬프트");
  await click("저장하기");
  await p.getByText("제목을 입력하세요.").waitFor();
  await p.fill("input", "Test");
  await p.fill("textarea", "Hello");
  await click("저장하기");
  await click("복사");
  await click("프롬프트가 복사되었습니다.");
  assert.equal(await p.evaluate(() => navigator.clipboard.readText()), "Hello");
  await click("수정");
  await heading("프롬프트 수정");
  await p.fill("input", "Updated");
  await click("저장하기");
  await p.waitForSelector("h2");
  await p.reload();
  await p.getByText("Updated").waitFor();
  p.on("dialog", (d) => d.accept());
  await click("삭제");
  await heading("프롬프트 보관함");
  await p.waitForSelector("article");
  assert.equal(await p.locator("article").count(), 11);
  await click("새 프롬프트");
  await heading("새 프롬프트");
  await p.fill("input", "한글 제목");
  await p.fill("textarea", "한글 내용");
  await click("영어로도 저장하기 (선택)");
  await p.fill("input[lang=en]", "English title");
  await p.fill("textarea[lang=en]", "English body");
  await click("저장하기");
  await p.locator("h2", { hasText: "한글 제목" }).waitFor();
  await click("English");
  await p.locator("h2", { hasText: "English title" }).waitFor();
  await click("Copy");
  assert.equal(
    await p.evaluate(() => navigator.clipboard.readText()),
    "English body",
  );
  await p.reload();
  await p.locator("h2", { hasText: "English title" }).waitFor();
  await click("Library");
  await p.locator("h1").waitFor();
  await p.waitForSelector("article");
  assert.equal(await p.locator("article").count(), 12);
  await p.setViewportSize({ width: 360, height: 800 });
  const fits = () =>
    p.evaluate(() => document.documentElement.scrollWidth <= 360);
  assert(await fits());
  await click("한국어");
  await p.getByText("프롬프트 보관함").waitFor();
  assert(await fits());
  await click("종료");
  await p.goto(base + "/prompts/new");
  await p.waitForURL("**/login");
  await click("로컬 데모 시작");
  await p.waitForSelector("textarea");
  console.log("PASS");
} finally {
  await browser.close();
}
