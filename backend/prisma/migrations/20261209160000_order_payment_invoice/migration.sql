-- Daffaa (payment gateway) invoice on each order
ALTER TABLE "orders" ADD COLUMN "paymentInvoiceId" VARCHAR(100),
ADD COLUMN "paymentUrl" VARCHAR(500),
ADD COLUMN "paymentAmount" DECIMAL(14,2),
ADD COLUMN "paymentCheckedAt" TIMESTAMP(3);

CREATE UNIQUE INDEX "orders_paymentInvoiceId_key" ON "orders"("paymentInvoiceId");
