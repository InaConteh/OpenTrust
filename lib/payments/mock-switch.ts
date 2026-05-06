/**
 * National Payment Switch mocks — Orange Money & AfriMoney interoperability [Technical].
 * Replace with live rail credentials inside BSL sandbox governance.
 */

export type PaymentProvider = "orange" | "afrimoney";

export type MockCollectResult = {
  provider: PaymentProvider;
  reference: string;
  status: "settled" | "pending";
  settledAt: number;
};

export async function mockCollectMobileMoney(input: {
  provider: PaymentProvider;
  amountSle: number;
  msisdn: string;
}): Promise<MockCollectResult> {
  const reference = `NPS-MOCK-${input.provider.toUpperCase()}-${Date.now()}`;
  return {
    provider: input.provider,
    reference,
    status: "settled",
    settledAt: Date.now(),
  };
}

export async function mockSendOtpSms(msisdn: string): Promise<{ ok: true }> {
  void msisdn;
  return { ok: true };
}
