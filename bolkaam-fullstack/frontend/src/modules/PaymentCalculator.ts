export interface BillItemInput { name: string; quantity: number; unitPrice: number; totalPrice: number; }

export function calculateBillTotals(items: BillItemInput[], additionalCharges = 0, discount = 0, paidAmount = 0) {
  const subtotal = items.reduce((sum, it) => sum + Number(it.totalPrice || 0), 0);
  const total = Math.max(0, subtotal + Number(additionalCharges || 0) - Number(discount || 0));
  const paid = Math.max(0, Number(paidAmount || 0));
  const overpayment = paid > total ? paid - total : 0;
  const remaining = Math.max(0, total - paid);
  const status = remaining === 0 ? 'paid' : paid > 0 ? 'partially_paid' : 'unpaid';
  return { subtotal, total, paid, remaining, overpayment, status };
}
