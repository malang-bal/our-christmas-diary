// 결산 계산 시험 (에뮬레이터 없이 바로 돌아가요): npm run test:recap
import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const { calc, words, span, title } = createRequire(import.meta.url)("../public/recap.js");

const at = (d, h, m = 0, s = 0) => new Date(2026, 10, 25 + d, h, m, s).getTime();
const base = () => ({
  last: 4, Q: ["첫 질문", "케이크는?", "셋째", "넷째", "아직 안 열린 날"], me: "a", p: "b", names: { a: "하루", b: "이솔" },
  answers: { a: { 1: "산책하고 싶어", 2: "딸기 케이크", 3: "맨정신", 4: "귤", 5: "세면 안 되는 답변" }, b: { 1: "너랑 산책", 2: "초코 케이크", 4: "귤껍질" } },
  late: { b: { 4: 1, 5: 1 } }, rush: { a: { 1: 1 } },
  chats: { 1: [{ uid: "a", text: "하루 끝 ㅋㅋ", ts: at(1, 23) }, { uid: "b", text: "하루야 잘 자", ts: at(1, 23, 0, 40) }],
    2: [{ uid: "b", dice: 6, v: 6, ts: at(2, 9) }, { uid: "b", dice: 100, v: 97, ts: at(2, 9) }, { uid: "b", text: "이솔 등장", ts: at(2, 23) }],
    3: [{ uid: "a", gift: "귤", ts: 1 }, { uid: "a", gift: "편지", sg: "x", from: "b", ts: 1 }, { uid: "남", text: "모르는 사람", ts: 1 }], 4: [] },
  stamps: [{ day: 1, uid: "a" }, { day: 2, uid: "b" }, { day: 5, uid: "a" }], says: [{ uid: "a" }, { uid: "b" }, { uid: "b" }], linked: 1 });

test("답변: 열린 날까지만 세고 연속 기록을 찾아요", () => {
  const s = calc(base());
  assert.equal(s.both, 3); assert.deepEqual(s.streak, { n: 2, a: 1, b: 2 });
  assert.deepEqual(s.ans, { a: 4, b: 3 }); assert.equal(s.short.l, 1); assert.equal(s.long.i, "a");
  assert.equal(s.rush, 1); assert.equal(s.late, 1);
});
test("통한 날: 질문에 있던 낱말은 빼요", () => assert.deepEqual(calc(base()).same, [{ n: 1, w: "산책" }]));
test("대화: 말·주사위·선물을 따로 세고 모르는 사람 글은 빼요", () => {
  const s = calc(base());
  assert.equal(s.chat, 3); assert.deepEqual(s.day, [2, 1, 0, 0]); assert.equal(s.peak, 1); assert.equal(s.ph, 23);
  assert.deepEqual(s.first, { a: 1, b: 1 }); assert.equal(s.kk, 2);
  assert.deepEqual(s.call, { a: 0, b: 1 }); // 자기 이름을 부른 건 세지 않아요
  assert.equal(s.dice, 2); assert.deepEqual(s.best, { v: 6, d: 6 });
  assert.equal(s.gift, 1); assert.equal(s.sgN, 1); assert.deepEqual(s.sg, { a: 0, b: 1 });
  assert.equal(s.stamp, 2); assert.deepEqual(s.sayBy, { a: 1, b: 2 });
});
test("혼자이거나 기록이 없어도 멈추지 않아요", () => {
  const s = calc({ ...base(), p: undefined, answers: {}, chats: [], stamps: [], says: [], late: {}, rush: {} });
  assert.equal(s.solo, true); assert.equal(s.both, 0); assert.equal(s.long, null); assert.equal(s.peak, 0); assert.ok(s.title.a);
});
test("낱말 고르기와 시간 표기", () => {
  assert.deepEqual(words("고양이가 노래를 들었어 퇴근했어"), ["고양이", "노래", "퇴근"]);
  assert.equal(span(80), "1분 20초"); assert.equal(span(40), "40초");
});
test("칭호: 기준을 넘으면 그 칭호, 바로 아래면 기본 칭호", () => {
  const s = o => ({ solo: false, last: 30, both: 28, ids: ["a", "b"], ans: { a: 29, b: 29 }, charSum: 1000, same: [], stamp: 0, dice: 0, chat: 0, hour: Array(24).fill(0), callSum: 0, kk: 0, reply: 0, ...o });
  const eq = (o, b) => assert.equal(title(s(o)).b, b), same = n => Array(n).fill({}), at = h => Array(24).fill(0).map((_, i) => (h[i] || 0));
  const none = "두 사람";
  eq({}, none); eq({ solo: true }, "한 사람"); eq({ both: 30 }, "채운 두 사람");
  eq({ same: same(12) }, "통하는 사이"); eq({ same: same(11) }, none);
  eq({ stamp: 30 }, "남긴 두 사람"); eq({ stamp: 29 }, none);
  eq({ dice: 60 }, "진심인 두 사람"); eq({ dice: 59 }, none);
  eq({ chat: 100, hour: at({ 23: 40, 14: 60 }) }, "이야기한 사이"); eq({ chat: 100, hour: at({ 23: 39, 14: 61 }) }, none);
  eq({ chat: 100, hour: at({ 7: 35, 14: 65 }) }, "여는 사이");
  eq({ callSum: 90 }, "자주 부른 사이"); eq({ callSum: 89 }, none);
  assert.equal(title(s({ chat: 100, kk: 100 })).a, "웃음이 많은");
  eq({ reply: 44 }, "하지 않는 사이"); eq({ reply: 45 }, none);
  eq({ charSum: 58 * 120 }, "나눈 사이");
  assert.equal(title(s({ chat: 1500 })).a, "할 말이 많은"); assert.equal(title(s({ chat: 1499 })).a, "나란히 걸은");
});
