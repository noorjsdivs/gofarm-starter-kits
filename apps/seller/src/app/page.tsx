import { seller, sellerSales, sellerWallet } from "@gofarm/sample-data";
import { Card } from "@gofarm/ui/components/card";
import { KpiTile } from "@gofarm/ui/components/kpi-tile";
import { StatusBadge } from "@gofarm/ui/components/status-badge";
import { Table, TBody, TD, TH, THead, TR } from "@gofarm/ui/components/table";
import { Section, StarterShell } from "@gofarm/ui/shell/starter-shell";
import { money } from "@gofarm/ui/utils";
import { Landmark, Percent, Wallet } from "lucide-react";

const sections = [
  { id: "wallet", label: "Wallet" },
  { id: "sales", label: "Sales ledger" },
];

export default function SellerDashboard() {
  const currency = sellerWallet.currency;

  return (
    <StarterShell app="Seller Centre" title="Seller Centre" sections={sections}>
      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-semibold">{seller.storeName}</h1>
        <StatusBadge label={seller.status} tone="default" />
      </div>

      <Section
        id="wallet"
        title="Wallet"
        description="Sales become available once the order is delivered and paid."
      >
        <div className="grid gap-4 sm:grid-cols-3">
          <KpiTile
            label="Available"
            value={money(sellerWallet.available, currency)}
            note={`Withdraw from ${money(sellerWallet.minWithdrawalAmount, currency)}`}
            tone="mint"
            icon={Wallet}
          />
          <KpiTile
            label="Commission"
            value={`${sellerWallet.commissionRate}%`}
            note={`${money(sellerWallet.lifetimeCommission, currency)} so far`}
            tone="peach"
            icon={Percent}
          />
          <KpiTile
            label="Lifetime net"
            value={money(sellerWallet.lifetimeNet, currency)}
            tone="sky"
            icon={Landmark}
          />
        </div>
      </Section>

      <Section id="sales" title="Sales ledger" description="net = gross − gross × commission rate">
        <Card>
          <Table>
            <THead>
              <TR>
                <TH>Order</TH>
                <TH>Product</TH>
                <TH>Gross</TH>
                <TH>Commission</TH>
                <TH>Net</TH>
              </TR>
            </THead>
            <TBody>
              {sellerSales.map((sale) => (
                <TR key={sale._id}>
                  <TD>{sale.orderNumber}</TD>
                  <TD>{sale.productName}</TD>
                  <TD>{money(sale.gross, currency)}</TD>
                  <TD>−{money(sale.commission, currency)}</TD>
                  <TD className="font-medium">{money(sale.net, currency)}</TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </Card>
      </Section>
    </StarterShell>
  );
}
