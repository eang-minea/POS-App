import { Coffee } from "lucide-react";
import type { BestSellerItem } from "@/types/dashboard";
import { formatCurrency, resolveStorageUrl } from "@/lib/format";

interface BestSellingProductsProps {
  items: BestSellerItem[];
}

export function BestSellingProducts({ items }: BestSellingProductsProps) {
  return (
    <div className="rounded-2xl border border-[#EFE7DC] bg-white p-6 shadow-sm">
      <h2 className="text-base font-semibold text-[#2B1D16]">
        Best-selling products
      </h2>

      {items.length === 0 ? (
        <div className="mt-6 flex h-52 items-center justify-center rounded-xl border border-dashed border-[#E6DDD2] bg-[#FAF6F0]/60 text-sm text-[#7A6356]">
          No products sold on this date.
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          {items.map((product) => {
            const imgUrl = resolveStorageUrl(product.image);

            return (
              <div
                key={product.product_id}
                className="flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {imgUrl ? (
                    <img
                      src={imgUrl}
                      alt={product.name}
                      className="h-11 w-11 shrink-0 rounded-xl object-cover border border-[#EFE7DC]"
                    />
                  ) : (
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F6F0E6] text-[#7A6356]">
                      <Coffee className="h-5 w-5" />
                    </div>
                  )}

                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#2B1D16]">
                      {product.name}
                    </p>
                    <p className="text-xs text-[#7A6356]">
                      {product.qty_sold} sold
                    </p>
                  </div>
                </div>

                <p className="shrink-0 text-sm font-semibold text-[#2B1D16]">
                  {formatCurrency(product.revenue)}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}