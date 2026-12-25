import { expect, test } from "nsh/test";
import { qrMatrix } from "../../src/lib/qr";

/** 整张图变成一个数，用来和已经核对过的结果比。 */
const print = (cells: boolean[][]) =>
  cells.flat().reduce((hash, dark) => (Math.imul(hash, 31) + (dark ? 1 : 0)) | 0, 7);

test("编码结果和核对过的一致", () => {
  expect(print(qrMatrix("https://nsh.dev", "M")!)).toBe(1193485413);
});
test("内容越长格子越多，太长时没有结果", () => {
  expect(qrMatrix("a", "L")?.length).toBe(21);
  expect(qrMatrix("a".repeat(400), "M")?.length).toBe(77);
  expect(qrMatrix("a".repeat(3000), "L")).toBe(null);
});
