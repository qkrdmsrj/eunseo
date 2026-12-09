// TDD 사이클(Red -> Green -> Refactor)로 구현된 주문/결제 핵심 비즈니스 로직 5종

// [기능 1] 장바구니 상품 총액 계산
function calculateSubtotal(items) {
  if (!Array.isArray(items) || items.length === 0) {
    return 0;
  }
  return items.reduce((sum, item) => {
    if (item.price < 0 || item.quantity <= 0) {
      throw new Error("Invalid item price or quantity");
    }
    return sum + item.price * item.quantity;
  }, 0);
}

// [기능 2] 쿠폰 및 VIP 등급 할인 적용
function applyDiscount(subtotal, { couponCode = "", isVip = false } = {}) {
  if (subtotal < 0) throw new Error("Subtotal cannot be negative");
  let discountRate = 0;

  if (couponCode === "WELCOME10") discountRate += 0.1;
  if (couponCode === "SAVE20") discountRate += 0.2;
  if (isVip) discountRate += 0.05;

  const cappedRate = Math.min(discountRate, 0.3);
  const discountAmount = Math.floor(subtotal * cappedRate);
  return {
    discountAmount,
    finalAmount: subtotal - discountAmount,
  };
}

// [기능 3] 주문 금액 및 도서산간 여부에 따른 배송비 계산
function calculateShippingFee(amount, isRemoteArea = false) {
  if (amount <= 0) return 0;
  const baseFee = amount >= 50000 ? 0 : 3000;
  const remoteSurcharge = isRemoteArea ? 3000 : 0;
  return baseFee + remoteSurcharge;
}

// [기능 4] 재고 검증 및 차감
function reserveInventory(stockMap, items) {
  const updated = { ...stockMap };
  for (const item of items) {
    const currentStock = updated[item.sku] ?? 0;
    if (currentStock < item.quantity) {
      throw new Error(`Out of stock for SKU: ${item.sku}`);
    }
    updated[item.sku] = currentStock - item.quantity;
  }
  return updated;
}

// [기능 5] 통합 주문 요약 생성
function createOrderSummary({ userId, items, couponCode, isVip, isRemoteArea, stockMap }) {
  const updatedStock = reserveInventory(stockMap, items);
  const subtotal = calculateSubtotal(items);
  const { discountAmount, finalAmount } = applyDiscount(subtotal, { couponCode, isVip });
  const shippingFee = calculateShippingFee(finalAmount, isRemoteArea);

  return {
    userId,
    subtotal,
    discountAmount,
    shippingFee,
    totalPayable: finalAmount + shippingFee,
    updatedStock,
  };
}

module.exports = {
  calculateSubtotal,
  applyDiscount,
  calculateShippingFee,
  reserveInventory,
  createOrderSummary,
};
