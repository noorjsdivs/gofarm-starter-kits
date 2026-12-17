import { order, products, reviews, storeSettings } from "@gofarm/sample-data";
import { Card, CardContent, CardHeader, CardTitle } from "@gofarm/ui/components/card";
import { KpiTile } from "@gofarm/ui/components/kpi-tile";
import { StatusBadge } from "@gofarm/ui/components/status-badge";
import { Table, TBody, TD, TH, THead, TR } from "@gofarm/ui/components/table";
import { Section, StarterShell } from "@gofarm/ui/shell/starter-shell";
import { money } from "@gofarm/ui/utils";
import { DollarSign, MessageSquareWarning, Package } from "lucide-react";

const sections = [
  { id: "overview", label: "Overview" },
  { id: "products", label: "Products" },
  { id: "orders", label: "Orders" },
];

export default function AdminOverview() {
  const currency = storeSettings.currency;
  const pendingReviews = reviews.filter((review) => review.status === "pending").length;

  return (
    <StarterShell app="admin dashboard" title="Admin" sections={sections}>
      <h1 className="text-2xl font-semibold">Overview</h1>

      <Section id="overview" title="At a glance">
        <div className="grid gap-4 sm:grid-cols-3">
          <KpiTile
            label="Revenue"
            value={money(order.totals.total, currency)}
            note="1 paid order"
            tone="mint"
            icon={DollarSign}
          />
          <KpiTile label="Products" value={products.length} tone="peach" icon={Package} />
          <KpiTile
            label="Reviews to moderate"
            value={pendingReviews}
            tone="sun"
            icon={MessageSquareWarning}
          />
        </div>
      </Section>

      <Section id="products" title="Products">
        <Card>
          <Table>
            <THead>
              <TR>
                <TH>Product</TH>
                <TH>Seller</TH>
                <TH>Price</TH>
                <TH>Stock</TH>
              </TR>
            </THead>
            <TBody>
              {products.map((product) => (
                <TR key={product._id}>
                  <TD className="font-medium">{product.name}</TD>
                  <TD>
                    {typeof product.seller === "object" && product.seller
                      ? product.seller.storeName
                      : "GoFarm"}
                  </TD>
                  <TD>{money(product.finalPrice, currency)}</TD>
                  <TD>
                    <StatusBadge
                      label={`${product.stock}`}
                      tone={product.stock <= storeSettings.lowStockThreshold ? "warning" : "muted"}
                    />
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </Card>
      </Section>

      <Section id="orders" title="Orders">
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>{order.orderNumber}</CardTitle>
              <p className="text-sm text-muted-foreground">{order.customer.email}</p>
            </div>
            <StatusBadge label={`${order.status} · ${order.payment.status}`} tone="default" />
          </CardHeader>
          <CardContent>
            <Table>
              <THead>
                <TR>
                  <TH>Item</TH>
                  <TH>Qty</TH>
                  <TH>Unit</TH>
                  <TH>Total</TH>
                </TR>
              </THead>
              <TBody>
                {order.items.map((line) => (
                  <TR key={line.key}>
                    <TD>{line.product.name}</TD>
                    <TD>{line.quantity}</TD>
                    <TD>{money(line.unitPrice, currency)}</TD>
                    <TD>{money(line.lineTotal, currency)}</TD>
                  </TR>
                ))}
              </TBody>
            </Table>
            <p className="mt-4 text-right text-sm">
              Coupon {order.coupon?.code} −{money(order.totals.couponDiscount, currency)} · Shipping{" "}
              {money(order.totals.shipping, currency)} ·{" "}
              <span className="font-semibold">Total {money(order.totals.total, currency)}</span>
            </p>
          </CardContent>
        </Card>
      </Section>
    </StarterShell>
  );
}
