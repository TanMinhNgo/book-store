import { describe, expect, it } from "vitest";
import { formatVND } from "../src/lib/format";

// Intl dùng khoảng trắng không ngắt (U+00A0) trước ký hiệu ₫.
const normalize = (value: string) => value.replace(/\s/g, " ");

describe("formatVND", () => {
  it("dùng dấu chấm phân cách hàng nghìn và ký hiệu ₫", () => {
    expect(normalize(formatVND(120000))).toBe("120.000 ₫");
    expect(normalize(formatVND(1234567))).toBe("1.234.567 ₫");
  });

  it("định dạng số 0 và số âm", () => {
    expect(normalize(formatVND(0))).toBe("0 ₫");
    expect(normalize(formatVND(-50000))).toBe("-50.000 ₫");
  });

  it("làm tròn về số nguyên đồng", () => {
    expect(normalize(formatVND(1999.6))).toBe("2.000 ₫");
  });

  it("trả về — cho giá trị không hợp lệ", () => {
    expect(formatVND(Number.NaN)).toBe("—");
    expect(formatVND(Number.POSITIVE_INFINITY)).toBe("—");
  });
});
