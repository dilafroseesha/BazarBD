import { db } from "@/lib/data";
import { formatDate, formatPrice } from "@/lib/format";

export default async function AdminCustomersPage() {
  const [customers, orders] = await Promise.all([db.listCustomers(), db.listAllOrders()]);

  const rows = customers.map((customer) => {
    const theirOrders = orders.filter((order) => order.userId === customer.id);
    const spent = theirOrders
      .filter((order) => order.status !== "cancelled")
      .reduce((sum, order) => sum + order.total, 0);
    return { customer, orderCount: theirOrders.length, spent };
  });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold">Customers</h1>
        <p className="text-xs text-gray-500">{customers.length} registered shoppers</p>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-xs">
          <thead className="bg-gray-50 text-[10px] uppercase tracking-wide text-gray-400">
            <tr>
              <th className="px-4 py-2.5 font-semibold">Customer</th>
              <th className="px-4 py-2.5 font-semibold">Contact</th>
              <th className="px-4 py-2.5 font-semibold">Joined</th>
              <th className="px-4 py-2.5 font-semibold">Orders</th>
              <th className="px-4 py-2.5 text-right font-semibold">Lifetime value</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rows.map(({ customer, orderCount, spent }) => (
              <tr key={customer.id} className="hover:bg-gray-50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-50 text-[11px] font-bold text-brand">
                      {customer.name.split(" ").map((part) => part[0]).slice(0, 2).join("").toUpperCase()}
                    </span>
                    <div>
                      <p className="font-medium text-gray-800">{customer.name}</p>
                      <p className="text-[10px] text-gray-400">{customer.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-gray-500">{customer.phone ?? "—"}</td>
                <td className="px-4 py-3 text-gray-500">{formatDate(customer.createdAt)}</td>
                <td className="px-4 py-3 text-gray-500">{orderCount}</td>
                <td className="px-4 py-3 text-right font-semibold">{formatPrice(spent)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 ? (
          <p className="px-4 py-12 text-center text-xs text-gray-400">No customers yet.</p>
        ) : null}
      </div>
    </div>
  );
}
