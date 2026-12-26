import "server-only";

import { api } from "@/lib/connection/api-client";

export async function getPaymentProviders() {
  return api.get<PaymentProviders>("/payment-providers");
}

interface PaymentsQuery {
  page: number;
  per_page: number;
  status?: CardPaymentStatus;
  issues?: "true";
}

export async function getCardPayments({ page, per_page, status, issues }: PaymentsQuery) {
  return api.get<Paginated<CardPaymentRow>>("/payment-providers/payments", {
    query: { page, limit: per_page, status, issues },
  });
}
