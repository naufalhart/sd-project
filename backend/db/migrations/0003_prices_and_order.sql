DROP INDEX "products_status_idx";--> statement-breakpoint
ALTER TABLE "product_variants" ADD COLUMN "sale_price_idr" integer;--> statement-breakpoint
ALTER TABLE "products" ADD COLUMN "sort_order" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
CREATE INDEX "products_status_sort_idx" ON "products" USING btree ("status","sort_order");--> statement-breakpoint
ALTER TABLE "product_variants" ADD CONSTRAINT "variants_sale_lt_price" CHECK ("product_variants"."sale_price_idr" IS NULL OR ("product_variants"."sale_price_idr" >= 0 AND "product_variants"."sale_price_idr" < "product_variants"."price_idr"));--> statement-breakpoint
-- Isi urutan awal produk yang sudah ada (urut nama), supaya tampilan tidak berubah sebelum admin mengatur ulang
UPDATE "products" SET "sort_order" = s.rn FROM (SELECT "id", row_number() OVER (ORDER BY "name", "id") - 1 AS rn FROM "products") s WHERE "products"."id" = s."id";
