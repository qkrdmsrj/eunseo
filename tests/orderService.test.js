const {
  calculateSubtotal,
  applyDiscount,
  calculateShippingFee,
  reserveInventory,
  createOrderSummary,
} = require("../server/orderService");

describe("OrderService TDD Core Features (5종)", () => {
  test("1. 장바구니 총액 계산 및 잘못된 수량/가격 예외 처리", () => {
    expect(calculateSubtotal([])).toBe(0);
    expect(
      calculateSubtotal([
        { sku: "A1", price: 10000, quantity: 2 },
        { sku: "B1", price: 5000, quantity: 1 },
      ])
    ).toBe(25000);
    expect(() => calculateSubtotal([{ sku: "A1", price: -100, quantity: 1 }])).toThrow();
  });

  test("2. 쿠폰 및 VIP 중복 할인 적용과 최대 30% 상한 검증", () => {
    expect(applyDiscount(10000, { couponCode: "WELCOME10" })).toEqual({
      discountAmount: 1000,
      finalAmount: 9000,
    });
    expect(applyDiscount(10000, { couponCode: "SAVE20", isVip: true })).toEqual({
      discountAmount: 2500,
      finalAmount: 7500,
    });
    expect(() => applyDiscount(-500)).toThrow();
  });

  test("3. 5만원 이상 무료배송 및 도서산간 추가 배송비 검증", () => {
    expect(calculateShippingFee(0)).toBe(0);
    expect(calculateShippingFee(30000, false)).toBe(3000);
    expect(calculateShippingFee(50000, false)).toBe(0);
    expect(calculateShippingFee(50000, true)).toBe(3000);
  });

  test("4. 재고 검증 및 정상 차감 / 재고 부족 예외 처리", () => {
    const stock = { ITEM1: 5, ITEM2: 2 };
    const nextStock = reserveInventory(stock, [{ sku: "ITEM1", quantity: 3 }]);
    expect(nextStock.ITEM1).toBe(2);
    expect(() => reserveInventory(stock, [{ sku: "ITEM2", quantity: 5 }])).toThrow("Out of stock");
  });

  test("5. 전체 주문 요약 파이프라인 통합 검증", () => {
    const summary = createOrderSummary({
      userId: "eunseo",
      items: [{ sku: "BOOK1", price: 30000, quantity: 2 }],
      couponCode: "WELCOME10",
      isVip: true,
      isRemoteArea: false,
      stockMap: { BOOK1: 10 },
    });

    expect(summary.subtotal).toBe(60000);
    expect(summary.discountAmount).toBe(9000);
    expect(summary.shippingFee).toBe(0);
    expect(summary.totalPayable).toBe(51000);
    expect(summary.updatedStock.BOOK1).toBe(8);
  });
});
