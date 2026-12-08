# PROJECT_MAP — Bản đồ xuyên suốt Tech Gadget Hub B2B

> **Nguồn chuẩn duy nhất** của cả lộ trình. Mọi bài học, code mẫu, dữ liệu mẫu và mọi lần soát bài đều phải khớp với file này. Bài nào cần thêm tên trường, endpoint, file hay dữ liệu mới thì **sửa file này trước** (ghi vào Mục 16), rồi mới viết bài.

| Thông tin | Giá trị |
| :--- | :--- |
| Vị trí trong repo | `docs/PROJECT_MAP.md` |
| Phiên bản | 1.5 — 08/12/2026 |
| Dựng từ | 16 bài 2.5 → 6B.2 sau đợt soát chéo, đối chiếu đặc tả khóa trong `SKILL.md` |
| Hồ sơ tiến độ thật | `docs/lessons/SAVE_POINT.md` (SAVE POINT trong bài sinh trước chỉ là mẫu) |

**Ký hiệu:** ✅ bài hiện có đã đúng · ⚠️ bài hiện có cần sửa (mã F ở Mục 12) · 🕒 thuộc bài chưa viết (6C trở đi) · 💡 đề xuất, chốt khi viết bài tương ứng

## Tóm tắt 30 giây

- Tên chuẩn là tên trong `shared/src/types.ts` (bài 4.2). Tên cột PostgreSQL là bản đổi cơ học sang snake_case (`taxId` → `tax_id`). Không bài nào được tự đặt tên khác.
- Chỉ có **một** bộ dữ liệu mẫu (Mục 8), dùng chung cho MSW, Express RAM và seed PostgreSQL. Mọi số tiền phải tính lại được từ bảng giá bậc thang.
- Mỗi giai đoạn kết thúc bằng **một bản demo chạy được** theo hành trình người dùng (Mục 11), không dừng ở mức "xong file".
- Trước khi học hay soát một bài, chạy checklist soát chéo (Mục 15).

---

## 1. Ai dùng file này, dùng thế nào

| Người dùng | Khi nào | Làm gì |
| :--- | :--- | :--- |
| Agent viết bài | Trước khi viết hoặc sửa bất kỳ bài nào | Đọc toàn bộ file; lấy tên, endpoint, file, dữ liệu từ đây; viết xong thì cập nhật Mục 10, 12, 13, 16 |
| Học viên | Trước mỗi bài và cuối mỗi giai đoạn | Chạy "5 phút đồng bộ" (Mục 15.2); chạy bản demo cuối giai đoạn (Mục 11) |
| Mentor (người soát bài) | Mỗi lần nhận bài mới hoặc bài đã sửa | Chạy đủ 8 bước soát chéo (Mục 15.1) và báo kết quả từng bước |

---

## 2. Sản phẩm hoàn chỉnh: 3 vai trò, 1 vòng đời đơn hàng

### 2.1. Vòng đời đơn hàng

```text
                         buyer (chủ đơn) hủy
              ┌────────────────────────────────────────────▶ cancelled
              │
 buyer tạo ──▶ pending ── manager/admin duyệt (không phải đơn của mình) ──▶ approved
              │   ▲
              │   └── buyer (chủ đơn) nộp chứng từ thanh toán, chỉ khi còn pending
              │
              └────── manager/admin từ chối (không phải đơn của mình) ──▶ rejected

 Duyệt hoặc từ chối đều ghi approved_by = người thực hiện (dấu vết kiểm toán).
 Đơn đã rời pending thì mọi thao tác chuyển trạng thái trả 409.
```

### 2.2. Hành trình theo vai trò

**Buyer (Maker — nhân viên mua hàng doanh nghiệp)**

1. Xem danh mục, chỉnh số lượng → thấy đơn giá bậc thang và quà được mở — `/` (5.1 ✅)
2. Đặt nhanh: tên công ty, MST 10/13 số, số lượng ≥ MOQ — `/` (5.4 ✅)
3. Xem danh sách đơn của mình — `/orders` (✅ 5.3, F5)
4. Mở chi tiết đơn, nộp chứng từ khi đơn còn pending — `/orders/[id]` (✅ 5.3 và 5.4, F5 và F10; 🕒 6C.2 lưu lên R2)
5. Hủy đơn pending của mình — 🕒 6D.1
6. Không xem được đơn của công ty khác (403) — 🕒 6D.1

**Manager (Checker — kế toán công nợ, kiểm duyệt đơn sỉ)**

1. Xem mọi đơn của mọi công ty — `/orders` (✅ 5.3)
2. Mở đơn, xem chứng từ — `/orders/[id]` (✅ 5.3; 🕒 6C.2)
3. Duyệt đơn pending — ✅ 5.3 (mock), 🕒 6D.1 (thật). Từ chối đơn — 🕒 6D.1
4. Bị chặn: đặt hàng (form khóa ở 5.4 ✅, API trả 403), tự duyệt đơn của chính mình (403)

**Admin (quản trị hệ thống và đơn giá)**

1. Có mọi quyền của manager
2. Quản lý sản phẩm (tạo, sửa, xóa mềm), bậc giá, quà tặng — 🕒 6C.1 (API)
3. Phân vai trò người dùng — 🕒 6D.1 (API)

---

## 3. Quy ước chung

| Chủ đề | Quy ước | Ghi chú |
| :--- | :--- | :--- |
| Đặt tên | TS/JSON dùng camelCase; PostgreSQL dùng snake_case; tên DB = đổi cơ học từ tên shared | Không đặt tên mới ở tầng DB |
| Khóa chính | DB dùng UUID (`gen_random_uuid()`), TS dùng `string`; giai đoạn mock dùng id dễ đọc (`prod-001`, `user-buyer-1`) | Zod chỉ kiểm `string().min(1)` để chạy được cả hai loại id |
| Tiền | Số nguyên VND; TS `number`; DB `BIGINT` | `pg` trả BIGINT dạng `string` → ép `Number()` ở repository |
| Thời gian | JSON dùng chuỗi ISO 8601 UTC; DB dùng `TIMESTAMPTZ` | `pg` trả TIMESTAMPTZ dạng `Date` → gọi `.toISOString()` ở repository |
| Đường dẫn ảnh, chứng từ | `imageUrl` và `paymentProofUrl` luôn dùng thẳng được trong `src`: `/C0078T01.JPG` khi mock, URL R2 đầy đủ từ 6C.2 | UI không tự ghép thêm `/` |
| Phản hồi thành công | `{ "data": ... }`; danh sách có phân trang thêm `"meta"` (🕒 6C.1) | |
| Phản hồi lỗi | `{ "error": "thông điệp tiếng Việt", "issues"?: ZodIssue[] }` | Không bao giờ trả stack trace |
| Danh tính khi mock | Header `x-mock-user-id` và `x-mock-role` (5.3 gắn từ `AuthContext`) | Chỉ dùng khi phát triển, bỏ ở 6D |
| Cookie phiên | Tên `tgh_session`, httpOnly | `proxy.ts` (5.2) đọc đúng tên này; 6D.1 phải đặt đúng tên này |
| Xóa sản phẩm | Xóa mềm bằng `deleted_at`; truy vấn mặt tiền luôn có `deleted_at IS NULL` | |
| Giá khi đặt hàng | Server tự tính đơn giá bằng `resolveUnitPrice` (`shared/src/pricing.ts`), không tin giá từ client | Giá chốt lưu vào `order_items.unit_price` |

---

## 4. Hợp đồng tên trường (shared ↔ PostgreSQL ↔ Zod)

### 4.1. Kiểu liệt kê

| Kiểu (shared) | Giá trị | Trong DB |
| :--- | :--- | :--- |
| `Role` | `'buyer' \| 'manager' \| 'admin'` | `users.role TEXT CHECK (role IN (...)) DEFAULT 'buyer'` |
| `OrderStatus` | `'pending' \| 'approved' \| 'rejected' \| 'cancelled'` | `orders.status TEXT` + `CONSTRAINT chk_orders_status`, mặc định `'pending'` |
| `Permission` | 11 quyền ở Mục 5 | Không lưu DB; ma trận nằm trong RAM (🕒 6D.1) |

### 4.2. User ↔ `users`

| shared | Kiểu TS | Cột DB | Kiểu DB | Ghi chú |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `string` | `id` | `UUID PK` | |
| `email` | `string` | `email` | `TEXT NOT NULL UNIQUE` | |
| — | — | `password_hash` | `TEXT NULL` | Chỉ ở server; để `NULL` tới 6D.1, khi đó seed băm argon2 thật |
| `fullName` (🕒 6D.1) | `string` | `full_name` | `TEXT NOT NULL` | Thêm vào `User` khi làm `GET /api/auth/me` |
| `companyName` | `string` | `company_name` | `TEXT NOT NULL` | ✅ 6B.1 đã khóa NOT NULL (F1) |
| — | — | `tax_id` | `TEXT NULL` | ✅ 6B.1 đã đổi sang `tax_id` (F1); chỉ ở server, dùng điền sẵn ô MST (tùy chọn) |
| `role` | `Role` | `role` | `TEXT CHECK` | |
| `createdAt` | `string` | `created_at` | `TIMESTAMPTZ DEFAULT now()` | |

### 4.3. Category ↔ `categories`

| shared | Kiểu TS | Cột DB | Kiểu DB | Ghi chú |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `string` | `id` | `UUID PK` | |
| `name` | `string` | `name` | `TEXT NOT NULL` | Tên hiển thị của danh mục |
| `slug` | `string` | `slug` | `TEXT NOT NULL UNIQUE` | Dùng cho bộ lọc `?category=` |

### 4.4. Product ↔ `products`

| shared | Kiểu TS | Cột DB | Kiểu DB | Ghi chú |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `string` | `id` | `UUID PK` | |
| `sku` | `string` | `sku` | `TEXT NOT NULL UNIQUE` | |
| `title` | `string` | `title` | `TEXT NOT NULL` | ✅ 6B.1/6B.2 đã đổi sang `title` (F1, F2) |
| `categoryId` | `string` | `category_id` | `UUID FK → categories ON DELETE RESTRICT` | ✅ repo 6B.2 đã trả `categoryId` theo `Product` (F3) |
| `retailPrice` | `number` | `retail_price` | `BIGINT CHECK (> 0)` | Giá lẻ, dùng khi chưa đạt bậc nào |
| `moq` | `number` | `moq` | `INT CHECK (>= 1)` | |
| `stock` | `number` | `stock` | `INT CHECK (>= 0)` | Tồn hiện tại |
| `imageUrl` | `string \| null` | `image_url` | `TEXT NULL` | ✅ 4.2 đã cập nhật `string \| null` (F8) |
| `deletedAt` | `string \| null` | `deleted_at` | `TIMESTAMPTZ NULL` | Xóa mềm |
| `pricingTiers` | `PricingTier[]` | bảng `pricing_tiers` | 1-N | Đọc ra sắp xếp `min_qty` tăng dần |
| `giftRule` | `GiftRule \| null` | bảng `gift_rules` | 1-N theo đặc tả | MVP: mỗi sản phẩm tối đa 1 quy tắc quà |
| — | — | `created_at` | `TIMESTAMPTZ DEFAULT now()` | Chỉ dùng để sắp xếp |

### 4.5. PricingTier ↔ `pricing_tiers`

| shared | Kiểu TS | Cột DB | Kiểu DB | Ghi chú |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `string` | `id` | `UUID PK` | |
| `productId` | `string` | `product_id` | `UUID FK → products ON DELETE CASCADE` | |
| `minQty` | `number` | `min_qty` | `INT CHECK (>= 1)` | `UNIQUE (product_id, min_qty)` |
| `unitPrice` | `number` | `unit_price` | `BIGINT CHECK (> 0)` | |

### 4.6. GiftRule ↔ `gift_rules`

| shared | Kiểu TS | Cột DB | Kiểu DB | Ghi chú |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `string` | `id` | `UUID PK` | |
| `productId` | `string` | `product_id` | `UUID FK → products ON DELETE CASCADE` | |
| `minQty` | `number` | `min_qty` | `INT CHECK (>= 1)` | Ngưỡng mở quà |
| `description` | `string` | `description` | `TEXT NOT NULL` | ✅ 6B.1/6B.2 đã đổi sang `description` (F1, F2) |
| `stock` | `number` | `stock` | `INT NOT NULL DEFAULT 0 CHECK (>= 0)` | ✅ 6B.1/6B.2 đã đổi sang `stock` (F1, F2) |

### 4.7. Order ↔ `orders`

| shared | Kiểu TS | Cột DB | Kiểu DB | Ghi chú |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `string` | `id` | `UUID PK` | |
| `userId` | `string` | `user_id` | `UUID FK → users ON DELETE RESTRICT` | Người đặt (Maker) |
| `companyName` | `string` | `company_name` | `TEXT NOT NULL` | |
| `taxId` | `string` | `tax_id` | `TEXT NOT NULL` | ✅ 6B.1/6B.2 đã đổi sang `tax_id` (F1); Zod kiểm `^[0-9]{10}(-?[0-9]{3})?$` |
| `status` | `OrderStatus` | `status` | `TEXT` + `chk_orders_status` | |
| `approvedBy` | `string \| null` | `approved_by` | `UUID NULL FK → users ON DELETE RESTRICT` | Ghi cả khi duyệt lẫn khi từ chối; `CONSTRAINT chk_orders_no_self_approve CHECK (approved_by IS NULL OR approved_by <> user_id)` |
| `paymentProofUrl` | `string \| null` | `payment_proof_url` | `TEXT NULL` | |
| `totalVnd` | `number` | `total_vnd` | `BIGINT CHECK (>= 0)` | ✅ 6B.1/6B.2 đã đổi sang `total_vnd` (F1) |
| `createdAt` | `string` | `created_at` | `TIMESTAMPTZ DEFAULT now()` | |
| `items` | `OrderItem[]` | bảng `order_items` | 1-N | |
| `gifts` | `OrderGift[]` | bảng `order_gifts` | 1-N | |

### 4.8. OrderItem ↔ `order_items`

| shared | Kiểu TS | Cột DB | Kiểu DB | Ghi chú |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `string` | `id` | `UUID PK` | |
| `orderId` | `string` | `order_id` | `UUID FK → orders ON DELETE CASCADE` | Có index `idx_order_items_order_id` |
| `productId` | `string` | `product_id` | `UUID FK → products ON DELETE RESTRICT` | |
| `sku` | `string` | — | — | Lấy qua JOIN `products` |
| `quantity` | `number` | `quantity` | `INT CHECK (>= 1)` | |
| `unitPrice` | `number` | `unit_price` | `BIGINT CHECK (> 0)` | Đơn giá chốt lúc đặt |
| `subTotal` | `number` | `sub_total` | `BIGINT GENERATED ALWAYS AS (quantity * unit_price) STORED` | |

### 4.9. OrderGift ↔ `order_gifts`

| shared | Kiểu TS | Cột DB | Kiểu DB | Ghi chú |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `string` | `id` | `UUID PK` | |
| `orderId` | `string` | `order_id` | `UUID FK → orders ON DELETE CASCADE` | Có index `idx_order_gifts_order_id` |
| `giftRuleId` | `string` | `gift_rule_id` | `UUID FK → gift_rules ON DELETE RESTRICT` | |
| `description` | `string` | — | — | Lấy qua JOIN `gift_rules` |
| `quantity` | `number` | `quantity` | `INT NOT NULL DEFAULT 1 CHECK (>= 1)` | ✅ 4.2 đã thêm trường này (F8) |

### 4.10. Bảng chỉ có ở server (không export sang `@tgh/shared`)

| Bảng | Cột | Ghi chú |
| :--- | :--- | :--- |
| `sessions` | `id TEXT PK` (SHA-256 của token), `user_id UUID FK → users ON DELETE CASCADE`, `expires_at TIMESTAMPTZ`, `created_at TIMESTAMPTZ` | 🕒 6D.1 thêm `user_agent`, `ip` bằng migration thứ hai (T3) |
| `oauth_accounts` | `provider TEXT`, `provider_user_id TEXT`, `user_id UUID FK → users ON DELETE CASCADE`, `created_at TIMESTAMPTZ`; `PRIMARY KEY (provider, provider_user_id)` | 🕒 6D.2 |

### 4.11. Zod (`shared/src/schemas.ts`, bài 4.3)

| Schema | Trường | Luật |
| :--- | :--- | :--- |
| `CreateOrderSchema` | `companyName`, `taxId`, `items[]: { productId, quantity }` | `companyName` trim 2–150 ký tự; `taxId` khớp regex 10/13 số; `items` ≥ 1 dòng; `quantity` là số nguyên dương. MOQ kiểm ở server vì mỗi sản phẩm một MOQ |
| `PricingTierSchema` | `productId`, `minQty`, `unitPrice` | Số nguyên dương |
| `GiftRuleSchema` | `productId`, `minQty`, `description`, `stock` | `description` trim ≥ 2; `stock` ≥ 0 |

---

## 5. Ma trận quyền và 2 lớp SoD

| Vai trò | Quyền (`ROLE_PERMISSIONS`) | Ghi chú |
| :--- | :--- | :--- |
| `buyer` (Maker) | `orders:create`, `orders:read_own`, `orders:cancel_own`, `orders:upload_proof` | |
| `manager` (Checker) | `orders:read_all`, `orders:approve`, `orders:reject` | **Không** có `orders:create`, `orders:cancel_own`, `orders:upload_proof` |
| `admin` | `[...MANAGER_PERMS]` + `catalog:manage`, `tiers:manage`, `gifts:manage`, `users:manage_roles` | Kế thừa manager bằng spread |

**Lớp 1 — tách vai:** manager và admin không có quyền tạo đơn.
**Lớp 2 — chống tự duyệt:** duyệt hoặc từ chối luôn kiểm `order.userId !== actor.id` và ghi `approved_by`.

| Nơi thực thi | Bài | Vai trò của nơi đó |
| :--- | :--- | :--- |
| `approveOrderPreview` (hàm thuần) | 4.2 ✅ | Học luật bằng TypeScript |
| Handler MSW | 4.3 ✅ | Giả lập đúng mã lỗi |
| `canCreateOrder` / `canApproveOrder` trong UI | 5.2 ✅, 5.4 ✅ | Chỉ để trải nghiệm người dùng, không phải bảo mật |
| `CHECK chk_orders_no_self_approve` trong PostgreSQL | 6B.1 ✅ | Tuyến phòng thủ cuối |
| `requirePermission` + chặn tự duyệt + chống IDOR trong Express | 🕒 6D.1 | Ranh giới bảo mật thật |

---

## 6. Hợp đồng API

### 6.1. Danh sách endpoint

| # | Endpoint | Quyền | Thành công | Lỗi | Mock (MSW) | Express thật |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `GET /health` | Công khai | `200 { status, uptimeSec }` | 🕒 `503` khi DB chết (7.1) | — | 6A.1 ✅ |
| 2 | `GET /api/products` | Công khai | `200 { data: Product[] }`, chỉ sản phẩm `deletedAt = null` | `500` | 4.3 ✅ | 6A.1 ✅ (RAM) → 🕒 6C.1 (DB, lọc, sắp xếp, phân trang) |
| 3 | `GET /api/categories` | Công khai | `200 { data: Category[] }` | `500` | — | 🕒 6C.1 💡 |
| 4 | `POST /api/orders` | `orders:create` | `201 { data: Order }` | `400`, `401`, `403`, 🕒 `409` (hết hàng hoặc hết quà lúc trừ kho, ROLLBACK) | 4.3 ✅ | 6A.1 ✅ (RAM) → 🕒 6C.1 (transaction) |
| 5 | `GET /api/orders` | `orders:read_own` (buyer: đơn mình) / `orders:read_all` | `200 { data: Order[] }` | `401` | 4.3 ✅ | 🕒 6C.1 hoặc 6D.1 (T1) |
| 6 | `GET /api/orders/:id` | `orders:read_own` (chủ đơn) / `orders:read_all` | `200 { data: Order }` | `401`, `403` (IDOR), `404` | 4.3 ✅ | 🕒 6D.1 |
| 7 | `PATCH /api/orders/:id/approve` | `orders:approve` + không tự duyệt | `200 { data: Order }` | `401`, `403`, `404`, `409` | 4.3 ✅ | 🕒 6D.1 |
| 8 | `PATCH /api/orders/:id/reject` | `orders:reject` + không tự từ chối | `200 { data: Order }` | `401`, `403`, `404`, `409` | 4.3 ✅ (chỉ dòng hợp đồng) | 🕒 6D.1 |
| 9 | `PATCH /api/orders/:id/cancel` | `orders:cancel_own` (chủ đơn) | `200 { data: Order }` | `401`, `403`, `404`, `409` | 4.3 ✅ (chỉ dòng hợp đồng) | 🕒 6D.1 |
| 10 | `POST /api/orders/:id/proof` | `orders:upload_proof` (chủ đơn, đơn pending) | `201 { data: { paymentProofUrl } }` | `400`, `401`, `403`, `404`, `409`, `413` | 4.3 ✅ | 🕒 6C.2 (R2) |
| 11 | `POST /api/products` | `catalog:manage` | `201 { data: Product }` | `400`, `401`, `403`, `409` (trùng SKU) | — | 🕒 6C.1 💡 |
| 12 | `PATCH /api/products/:id` | `catalog:manage` | `200 { data: Product }` | `400`, `401`, `403`, `404` | — | 🕒 6C.1 💡 |
| 13 | `DELETE /api/products/:id` (xóa mềm) | `catalog:manage` | `200 { data: Product }` | `401`, `403`, `404` | 4.3 ✅ (chỉ dòng hợp đồng) | 🕒 6C.1 |
| 14 | `POST /api/products/:id/image` | `catalog:manage` | `201 { data: { imageUrl } }` | `400`, `401`, `403`, `404`, `413` | — | 🕒 6C.2 💡 |
| 15 | `PUT /api/products/:id/tiers` | `tiers:manage` | `200 { data: PricingTier[] }` | `400`, `401`, `403`, `404` | — | 🕒 6C.1 💡 |
| 16 | `PUT /api/products/:id/gift-rule` | `gifts:manage` | `200 { data: GiftRule }` | `400`, `401`, `403`, `404` | — | 🕒 6C.1 💡 |
| 17 | `PATCH /api/users/:id/role` | `users:manage_roles` | `200 { data: User }` | `400`, `401`, `403`, `404` | — | 🕒 6D.1 💡 |
| 18 | `POST /api/auth/login` | Công khai | `200 { data: User }` + `Set-Cookie: tgh_session` | `400`, `401`, `429` | — | 🕒 6D.1 |
| 19 | `POST /api/auth/logout` | Đã đăng nhập | `204`, xóa cookie | `401` | — | 🕒 6D.1 |
| 20 | `GET /api/auth/me` | Đã đăng nhập | `200 { data: User }` | `401` | — | 🕒 6D.1 |
| 21 | `GET /api/auth/google` | Công khai | `302` sang Google | — | — | 🕒 6D.2 |
| 22 | `GET /api/auth/google/callback` | Công khai | `302` về web + `Set-Cookie: tgh_session` | `400` (state sai) | — | 🕒 6D.2 |

### 6.2. Thứ tự kiểm (khóa từ 4.3 — MSW và Express phải giống nhau)

| Endpoint | Thứ tự |
| :--- | :--- |
| `POST /api/orders` | `401` → `403` (không phải buyer) → `400` (Zod) → `400` (sản phẩm không tồn tại, đã xóa mềm hoặc dưới MOQ) → 🕒 `409` (hết hàng hoặc hết quà) → `201` |
| `PATCH .../approve`, `.../reject` | `401` → `403` (thiếu quyền) → `404` → `403` (tự duyệt hoặc tự từ chối) → `409` (không còn pending) → `200` |
| `PATCH .../cancel` | `401` → `403` (thiếu quyền) → `404` → `403` (không phải chủ đơn) → `409` → `200` |
| `GET /api/orders/:id` | `401` → `404` → `403` (buyer xem đơn người khác) → `200` |
| `POST .../proof` | `401` → `403` (thiếu quyền) → `404` → `403` (không phải chủ đơn) → `409` (không còn pending) → lỗi file: `400` (sai loại), `413` (quá 5 MB) → `201` |

### 6.3. Thân request

| Endpoint | Thân request |
| :--- | :--- |
| `POST /api/orders` | JSON `{ companyName, taxId, items: [{ productId, quantity }] }` theo `CreateOrderSchema`; server tự tính `unitPrice`, `subTotal`, `totalVnd` và quà |
| `POST /api/orders/:id/proof` | `multipart/form-data`, trường `file`; nhận `image/jpeg`, `image/png`, `application/pdf`; tối đa 5 MB; server tự kiểm loại file (không tin `file.type` từ trình duyệt) |
| `GET /api/products` (🕒 6C.1) 💡 | Query `category` (slug), `sort` (`price_asc` \| `price_desc` \| `newest`), `page` (≥ 1), `limit` (1–50); trả thêm `meta: { page, limit, total }` |

---

## 7. Bản đồ màn hình (`web/`)

| Route | Ai vào | Thành phần chính | Dữ liệu | Dựng ở | Nâng cấp |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `/` | Mọi người | `page.tsx` (Server) → `CatalogView` (Client) → thẻ sản phẩm + `QuantityTierPreview`; `QuickOrderForm` (chỉ buyer gửi được) | `GET /api/products` | 5.1 ✅ (đọc fixtures) | 5.3 ✅ tách `CatalogView` (F5); 5.4 ✅ `QuickOrderForm` (F10 nhận `products` từ `CatalogView`); 🕒 6C.1 lọc, sắp xếp, phân trang; 🕒 6C.2 API thật |
| `/login` | Chưa đăng nhập | Nút đặt cookie demo | — | 5.2 ✅ | 🕒 6D.1 form email/mật khẩu; 🕒 6D.2 nút Google |
| `/orders` | Có cookie (qua `proxy.ts`) | `OrdersTable`: buyer thấy đơn mình; manager/admin thấy tất cả + nút Duyệt | `GET /api/orders`, `PATCH .../approve` | 5.2 (khung trống) | 5.3 ✅ bảng + nút Duyệt (F5); 🕒 6D.1 nút Từ chối, dữ liệu và quyền thật |
| `/orders/[id]` | Chủ đơn, manager, admin | Chi tiết đơn + `ProofDropzone` (buyer chủ đơn, đơn pending) | `GET /api/orders/:id`, `POST .../proof` | 5.2 (chỉ in mã đơn) | 5.3 ✅ dữ liệu (F5); 5.4 ✅ nộp chứng từ (F10); 🕒 6C.2 R2; 🕒 6D.1 chặn IDOR |
| Header (`layout.tsx`) | Mọi người | Thanh chọn vai trò (mock) | `AuthContext` | 5.2 ✅ | 🕒 6D.1 thay bằng tên người dùng + Đăng xuất |
| `/admin/*` | Admin | Chưa có trong lộ trình | Endpoint #11–17 | — | 💡 Quyết định ở 6C.1: làm màn hình hay chỉ kiểm bằng `curl` (T11) |

---

## 8. Bộ dữ liệu mẫu chuẩn (dùng cho MSW, Express RAM và seed PostgreSQL)

### 8.1. Danh mục

| Id mock | `slug` | `name` | Ghi chú |
| :--- | :--- | :--- | :--- |
| `cat-laptop` | `laptop` | Laptop Doanh Nghiệp | |
| `cat-monitor` | `monitor` | Màn Hình Văn Phòng | |
| `cat-network` | `networking` | Thiết Bị Mạng | Cố ý không có sản phẩm → dùng thử trạng thái Empty |
| `cat-acc` | `accessory` | Phụ Kiện B2B | |

Nằm trong `MOCK_CATEGORIES` ở `shared/src/fixtures/products.ts` (✅ F7). Bản tĩnh `prototype/` (GĐ3) dùng id riêng và đã đóng băng, không cần sửa.

### 8.2. Sản phẩm (giữ nguyên như fixtures 4.3)

| Id mock | `sku` | `title` | Danh mục | `retailPrice` | `moq` | `stock` | Bậc giá (`minQty` → `unitPrice`) | Quà (`minQty`, `description`, `stock`) | `deletedAt` |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `prod-001` | `LAP-TP-L14-G4` | Laptop Lenovo ThinkPad L14 Gen 4 (i5/16GB/512GB) | `cat-laptop` | 19.900.000 | 5 | 45 | 5 → 18.500.000 · 10 → 17.900.000 · 30 → 17.200.000 (cố ý lưu lộn xộn 10/5/30) | 10, Đế tản nhiệt nhôm B2B, 20 | `null` |
| `prod-002` | `MON-DELL-P27` | Màn hình Dell Pro 27 inch USB-C Hub | `cat-monitor` | 6.900.000 | 5 | 80 | 5 → 6.200.000 · 20 → 5.850.000 | 10, Cáp DisplayPort 1.4 chuẩn 4K, 0 (hết quà) | `null` |
| `prod-003` | `OLD-MOUSE-01` | Chuột văn phòng mẫu cũ (Đã ngừng kinh doanh) | `cat-acc` | 450.000 | 10 | 0 | 10 → 380.000 | — | `2026-11-15T08:00:00.000Z` |

Ảnh: `imageUrl` là `/C0078T01.JPG` (laptop, chuột) và `/C0121T01.JPG` (màn hình), file nằm trong `web/public/` (✅ F7 đã thêm dấu `/` ở đầu).

### 8.3. Người dùng

| Id mock (4.3–5.x) | Email (DB, từ 6B.2) | Họ tên | Vai trò | Công ty | MST | Dùng cho |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `user-buyer-1` | `buyer@minhphat.vn` | Nguyễn Văn Mua | buyer | Công ty TNHH Minh Phát | 0123456789 | Maker chính |
| `user-buyer-2` | `buyer@hoabinh.vn` | Phạm Thị Đặt | buyer | Công ty CP Hòa Bình (chi nhánh) | 0312345678-001 | Kiểm tra IDOR, MST 13 số |
| `user-manager-1` | `manager@techhub.vn` | Trần Thị Duyệt | manager | Tech Gadget Hub | 0319876543 | Checker |
| `user-admin-1` | `admin@techhub.vn` | Lê Quản Trị | admin | Tech Gadget Hub | 0319876543 | Quản trị |

Thanh chọn vai trò ở 5.2 chỉ cần 3 người: `user-buyer-1`, `user-manager-1`, `user-admin-1`. Mật khẩu chỉ có từ 6D.1: seed băm argon2 từ biến `SEED_PASSWORD` trong `api/.env` 💡, không ghi mật khẩu vào repo.

### 8.4. Đơn hàng

| Id mock | Người đặt | Công ty / MST | Trạng thái | `approvedBy` | Dòng hàng | Quà | `totalVnd` | `createdAt` |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `ord-001` | `user-buyer-1` | Minh Phát / 0123456789 | pending | `null` | `item-001`: `LAP-TP-L14-G4` × 10 @ 17.900.000 = 179.000.000 | `og-001`: Đế tản nhiệt nhôm B2B × 1 (đạt ngưỡng 10, quà còn) | 179.000.000 | `2026-12-06T09:00:00.000Z` |
| `ord-002` | `user-buyer-1` | Minh Phát / 0123456789 | approved | `user-manager-1` | `item-002`: `LAP-TP-L14-G4` × 5 @ 18.500.000 = 92.500.000 | — (5 < 10) | 92.500.000 | `2026-12-05T14:00:00.000Z` |
| `ord-003` | `user-buyer-2` | Hòa Bình / 0312345678-001 | pending | `null` | `item-003`: `MON-DELL-P27` × 20 @ 5.850.000 = 117.000.000 | — (đạt ngưỡng nhưng quà hết) | 117.000.000 | `2026-12-07T10:30:00.000Z` |

Quy tắc khi seed DB: tìm UUID theo `email` và `sku`; ghi `created_at` theo bảng; **không trừ kho**, vì số tồn trong Mục 8.2 đã là tồn hiện tại sau các đơn mẫu.

### 8.5. Kịch bản kiểm tra dùng chung

| Kịch bản | Dữ liệu | Kết quả đúng | Kiểm ở bài |
| :--- | :--- | :--- | :--- |
| Giá bậc thang và tính bất biến | Bậc giá laptop lưu 10/5/30 | 3 → 19.900.000 (chưa đạt MOQ); 5 → 18.500.000; 10 → 17.900.000; 30 → 17.200.000; mảng gốc không đổi thứ tự | 3.1, 4.3, 5.1, 6A.2 |
| Mở quà | Laptop, số lượng ≥ 10 | Mở "Đế tản nhiệt nhôm B2B" | 3.2, 5.1 |
| Quà hết kho | Màn hình, số lượng ≥ 10 | Không mở quà | 3.2, 5.1 |
| Xóa mềm | `OLD-MOUSE-01` | Không xuất hiện ở danh mục và API | 4.3, 6A.1, 6B.2 |
| MST 13 số | `0312345678-001` | Hợp lệ | 2.2, 3.3, 4.3 |
| MST sai | `12345` | Lỗi ngay tại ô, không phát sinh request | 5.4 |
| Dưới MOQ | Số lượng 2 | `400` từ server, lỗi hiện tại ô số lượng | 4.3, 5.4, 6A.1 |
| Manager hoặc admin đặt hàng | `POST /api/orders` | `403` | 4.3, 🕒 6D.1 |
| Tự duyệt | Mock: vai trò manager + `x-mock-user-id: user-buyer-1` duyệt `ord-001`. DB: admin nâng `buyer@minhphat.vn` lên manager rồi người đó duyệt `ord-001` | `403` | 4.3, 🕒 6D.1 |
| Duyệt đơn đã duyệt | `ord-002` | `409` | 4.3, 5.3 ✅ |
| IDOR | `user-buyer-1` xem `ord-003` | Danh sách không có `ord-003`; mở chi tiết trả `403` | 4.3 ✅ (danh sách & chi tiết), 🕒 6D.1 |

---

## 9. Môi trường

### 9.1. Thư mục và cây repo đích

- GĐ1–GĐ3: Windows, `C:\Users\huyhu\hoc-lap-trinh-web`.
- Từ 4.1: WSL2, luôn là `~/projects/tech-gadget-hub-b2b`, **bất kể tên repo trên GitHub** (✅ F4).

```text
~/projects/tech-gadget-hub-b2b/
├── .github/workflows/ci.yml                     6A.2
├── .gitattributes .gitignore .prettierrc .prettierignore eslint.config.mjs    4.1
├── package.json                                 4.1 (workspaces: web, shared, api)
├── package-lock.json                            duy nhất, ở gốc
├── docker-compose.yml                           6B.1
├── docs/
│   ├── PROJECT_MAP.md                           file này
│   └── lessons/SAVE_POINT.md                    hồ sơ tiến độ thật
├── prototype/                                   GĐ2–3, git mv từ web/ ở 4.1, đóng băng
│   ├── DESIGN_SPEC.md  index.html  styles.css  products.json
│   └── pricing-engine.js  catalog-ui.js  order-form.js  catalog-loader.js
├── shared/                                      @tgh/shared (4.1)
│   └── src/
│       ├── types.ts                             4.2
│       ├── demo-types.ts                        4.2 (chạy thử)
│       ├── schemas.ts                           4.3
│       ├── fixtures/products.ts                 4.3 (MOCK_CATEGORIES, MOCK_PRODUCTS, MOCK_ORDERS)
│       ├── mocks/handlers.ts                    4.3
│       ├── mocks/node.ts                        4.3
│       ├── test-mock.ts                         4.3 (chạy thử)
│       └── pricing.ts                           4.3
├── web/                                         Next.js 16 (5.1)
│   ├── .env.example                             5.3
│   ├── next.config.ts                           5.1
│   ├── public/                                  ảnh .JPG (5.1), mockServiceWorker.js (5.3)
│   └── src/
│       ├── proxy.ts                             5.2
│       ├── app/layout.tsx                       5.1 → 5.2 (AuthProvider) → 5.3 (Providers)
│       ├── app/globals.css                      5.1 (@theme)
│       ├── app/page.tsx                         5.1 → 5.3
│       ├── app/login/page.tsx                   5.2
│       ├── app/orders/page.tsx                  5.2 → 5.3
│       ├── app/orders/[id]/page.tsx             5.2 → 5.3 → 5.4
│       ├── context/AuthContext.tsx              5.2
│       ├── lib/api-client.ts                    5.3
│       ├── mocks/browser.ts                     5.3
│       ├── hooks/useCatalogAndOrders.ts         5.3 (+ useOrderQuery 5.3, upload 5.4)
│       └── components/
│           ├── QuantityTierPreview.tsx          5.1
│           ├── SearchFocusBox.tsx               5.2
│           ├── Providers.tsx                    5.3
│           ├── CatalogView.tsx                  5.3
│           ├── OrdersTable.tsx                  5.3
│           ├── ProofDropzone.tsx                5.4
│           ├── QuickOrderForm.tsx               5.4
│           └── ui/                              5.4 (shadcn: button, input, card, badge)
└── api/                                         @tgh/api (6A.1)
    ├── .env.example                             6A.1 → 6B.2
    ├── tsconfig.json                            6A.1
    ├── migrations/<timestamp>_init-schema.sql   6B.2
    └── src/
        ├── server.ts                            6A.1 → 6A.2
        ├── app.ts                               6A.2 (createApp)
        ├── config/env.ts                        6A.1 → 6B.2 (DATABASE_URL)
        ├── routes/orders.routes.ts              6A.1 (đang chứa cả /products, T7)
        ├── routes/orders.api.test.ts            6A.2
        ├── controllers/orders.controller.ts     6A.1
        ├── services/orders.service.ts           6A.1 (RAM → 🕒 6C.1 DB)
        ├── services/pricing.service.test.ts     6A.2
        ├── middlewares/error-handler.ts         6A.1
        ├── db/pool.ts  db/seed.ts               6B.2
        └── repositories/products.repo.ts (+ .test.ts)   6B.2
```

`DESIGN_SPEC.md` nằm ở `prototype/DESIGN_SPEC.md` từ sau 4.1 (✅ 5.1 đã ghi rõ đường dẫn này, F9).

### 9.2. Cổng

| Cổng | Dịch vụ | Bài |
| :--- | :--- | :--- |
| 5500 | Live Server (GĐ2–3, Windows) | 2.x, 3.x |
| 3000 | Next.js dev (`web/`); cũng là cổng của drill cổng zombie | 5.1 (drill 4.1) |
| 4000 | Express (`api/`) | 6A.1 |
| 5432 | PostgreSQL container, chỉ mở trên `127.0.0.1` | 6B.1 |
| 5439 | Container của drill 6B.1, xóa ngay sau drill | 6B.1 |

### 9.3. Biến môi trường

| Biến | File | Giá trị dev | Từ bài | Ghi chú |
| :--- | :--- | :--- | :--- | :--- |
| `NEXT_PUBLIC_API_URL` | `web/.env.local` | `http://localhost:3000` | 5.3 | 🕒 6C.2 đổi thành `http://localhost:4000` |
| `NEXT_PUBLIC_API_MOCKING` | `web/.env.local` | `enabled` | 5.3 | 🕒 6C.2 đổi thành `disabled`; sửa xong phải chạy lại `npm run dev` |
| `PORT` | `api/.env` | `4000` | 6A.1 | |
| `WEB_ORIGIN` | `api/.env` | `http://localhost:3000` | 6A.1 | Dùng cho CORS |
| `LOG_LEVEL` | `api/.env` | `info` | 6A.1 | Test dùng `silent` |
| `DATABASE_URL` | `api/.env` | `postgres://tgh_user:tgh_secret_dev@127.0.0.1:5432/tech_hub` | 6B.2 | 🕒 7.2 Neon: thêm `?sslmode=require`, tách chuỗi pooled và direct |
| `POSTGRES_USER` / `POSTGRES_PASSWORD` / `POSTGRES_DB` | `.env` ở gốc (tùy chọn) | `tgh_user` / `tgh_secret_dev` / `tech_hub` | 6B.1 | Mặc định đã nằm trong `docker-compose.yml` |
| `SEED_PASSWORD` | `api/.env` | Tự đặt | 🕒 6D.1 💡 | Seed băm argon2 |
| `R2_*` | `api/.env` | — | 🕒 6C.2 | |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` / `GOOGLE_REDIRECT_URI` | `api/.env` | — | 🕒 6D.2 | |

Chỉ commit `.env.example`, không bao giờ commit `.env` hay `.env.local`.

### 9.4. Scripts và CI

| Nơi | Script | Lệnh | Từ bài |
| :--- | :--- | :--- | :--- |
| Gốc | `lint` | `eslint .` | 4.1 |
| Gốc | `format` / `format:check` | `prettier --write .` / `prettier --check .` | 4.1 |
| `shared` | `typecheck` | `tsc --noEmit` | 4.1 |
| `web` | `dev` / `build` / `start` / `lint` | Do `create-next-app` tạo | 5.1 |
| `api` | `typecheck` | `tsc --noEmit` | 6A.1 |
| `api` | `dev` | `tsx watch --env-file=.env src/server.ts` | 6A.1 ✅ (F13) |
| `api` | `test` | `vitest run` | 6A.2 |
| `api` | `db:migrate:up` / `db:migrate:down` | `node-pg-migrate up -m migrations` / `node-pg-migrate down -m migrations` | 6B.2 |
| `api` | `db:seed` | `tsx src/db/seed.ts` (cờ: `-- --reset`, `-- --help`) | 6B.2 |

CI (6A.2): `npm ci` → `npm run lint` → `npm run typecheck -w @tgh/shared` → `npm run typecheck -w @tgh/api` → `npm test -w @tgh/api`.
Luôn chạy lệnh ở thư mục gốc kèm `-w`; cờ riêng của script đặt sau `--`.

---

## 10. Bản đồ từng bài: nhận gì, tạo gì, giao gì

### Giai đoạn 2–3 (Windows, bản tĩnh)

**2.5 — BEM, căn thẳng thẻ, Git branch/PR, GitHub Pages**
- Nhận: `web/index.html`, `web/styles.css` (2.1–2.4)
- Tạo/sửa: `web/styles.css` (BEM `.product-card`), `web/index.html`
- Giao: thẻ sản phẩm chuẩn → 3.2 (DOM), 5.1 (dịch sang Tailwind); repo có `origin` → 4.1 (clone)
- Trạng thái: ✅ Đã soát đạt (F12)

**3.1 — Biến, hàm, closure, spread, `?.` `??`, 7 phương thức mảng**
- Tạo: `web/pricing-engine.js` (3 sản phẩm mẫu, tính giá bậc thang)
- Giao: luật giá → `shared/src/pricing.ts` (4.3); 3 sản phẩm → fixtures (4.3)
- Trạng thái: ✅ Đã soát đạt (F12)

**3.2 — DOM, event delegation, ES Modules**
- Tạo/sửa: `web/catalog-ui.js`, `web/index.html`, `web/pricing-engine.js` (export)
- Giao: cách hiển thị giá và mở quà → `QuantityTierPreview` (5.1)
- Trạng thái: ✅ Đã soát đạt (F12, F16)

**3.3 — Form, FormData, xem trước file, localStorage**
- Tạo: `web/order-form.js`
- Giao: luật form và regex MST → `CreateOrderSchema` (4.3); xem trước file → `ProofDropzone` (5.4); mô phỏng vai trò → `AuthContext` (5.2)
- Trạng thái: ✅ Đã soát đạt (F12, F16)

**3.4 — Event Loop, Promise, async/await, fetch**
- Tạo/sửa: `web/catalog-loader.js` (`HttpError`), `web/products.json`, `web/catalog-ui.js` (nút lọc)
- Giao: mẫu `fetch` + `try/catch` → `apiFetch` (5.3); ✅ lớp lỗi tự định nghĩa `HttpError` → `ApiHttpError` (5.3), `AppError` (6A.1)
- Trạng thái: ✅ Đã soát đạt (F11, F12, F16)

### Giai đoạn 4 (WSL2, TypeScript, hợp đồng)

**4.1 — WSL2, nvm, ESLint/Prettier, monorepo**
- Tạo: `.gitattributes`, `.gitignore`, `.prettierrc`, `.prettierignore`, `eslint.config.mjs`, `package.json` gốc, `shared/package.json`, `shared/tsconfig.json`; `git mv web prototype`
- Giao: thư mục cố định `~/projects/tech-gadget-hub-b2b`; workspace `@tgh/shared`
- Trạng thái: ✅ Đã soát đạt (F4, F12)

**4.2 — TypeScript cốt lõi**
- Tạo: `shared/src/types.ts`, `shared/src/demo-types.ts`
- Giao: toàn bộ kiểu ở Mục 4 → 4.3, 5.x, 6x
- Trạng thái: ✅ Đã soát đạt (F8, F12)

**4.3 — Hợp đồng REST, Zod, `pricing.ts`, MSW (node)**
- Tạo: `shared/src/schemas.ts`, `shared/src/pricing.ts`, `shared/src/fixtures/products.ts`, `shared/src/mocks/handlers.ts`, `shared/src/mocks/node.ts`, `shared/src/test-mock.ts`
- Giao: `CreateOrderSchema` → 5.4, 6A.1; `resolveUnitPrice` & `formatVnd` → 5.1, 6A.1, 6A.2, 6B.2; `MOCK_*` → 5.1, 6A.1, 6A.2, 6B.2; `handlers` → 5.3
- Trạng thái: ✅ Đã soát đạt (F6, F7, F12)

### Giai đoạn 5 (Next.js 16, mock bằng MSW)

**5.1 — App Router, Server/Client Component, Tailwind v4**
- Tạo: `web/` (create-next-app), `web/next.config.ts`, `web/src/app/globals.css`, `web/src/components/QuantityTierPreview.tsx`, `web/src/app/page.tsx`, ảnh trong `web/public/` (import sẵn `@tgh/shared/pricing` từ 4.3)
- Giao: trang danh mục & khung Next.js 16 → 5.2, 5.3
- Trạng thái: ✅ Đã soát đạt (F9, F12)

**5.2 — Routing, `proxy.ts`, hooks cốt lõi**
- Tạo: `web/src/proxy.ts`, `web/src/context/AuthContext.tsx`, `web/src/app/login/page.tsx`, `web/src/app/orders/page.tsx` (khung), `web/src/app/orders/[id]/page.tsx` (khung), `web/src/components/SearchFocusBox.tsx`; sửa `layout.tsx`
- Giao: cookie `tgh_session` → 6D.1 phải dùng đúng tên; `user`, `role` → `apiFetch` (5.3)
- Trạng thái: ✅ Đã soát đạt (F12)

**5.3 — Data fetching, TanStack Query, MSW browser**
- Tạo: `web/src/lib/api-client.ts`, `web/src/mocks/browser.ts`, `web/src/components/Providers.tsx`, `web/src/hooks/useCatalogAndOrders.ts`, `web/public/mockServiceWorker.js`, `web/.env.local`, `web/.env.example`, `CatalogView.tsx`, `OrdersTable.tsx`, dữ liệu cho `/orders/[id]`
- Giao: `apiFetch` và các hook → 5.4, 6C.2 (đổi URL)
- Trạng thái: ✅ Đã soát đạt (F5, F12)

**5.4 — React Hook Form + Zod, Shadcn UI, ProofDropzone**
- Tạo: `web/src/components/ui/*`, `ProofDropzone.tsx`, `QuickOrderForm.tsx`; nộp chứng từ ở `/orders/[id]`; bản demo cuối GĐ5
- Giao: form đặt hàng → 6C.2 (API thật); dropzone → 6C.2 (R2)
- Trạng thái: ✅ Đã soát đạt (F10, F12)

### Giai đoạn 6A–6B (Express, Docker, PostgreSQL)

**6A.1 — Express 5, pino, Zod, CORS, `/health`**
- Tạo: `api/package.json`, `api/tsconfig.json`, `api/.env.example`, `config/env.ts`, `services/orders.service.ts`, `controllers/orders.controller.ts`, `middlewares/error-handler.ts`, `routes/orders.routes.ts`, `server.ts`
- Giao: `GET /api/products`, `POST /api/orders` (RAM) → 6A.2 (test), 🕒 6C.1 (đổi sang DB)
- Trạng thái: ✅ Đã soát đạt (F12, F13)

**6A.2 — Vitest + Supertest, CI, Mini-Checkpoint 6A**
- Tạo: `api/src/app.ts` (`createApp`), sửa `server.ts`, `services/pricing.service.test.ts`, `routes/orders.api.test.ts`, `.github/workflows/ci.yml`
- Giao: khung test → `products.repo.test.ts` (6B.2); CI → mọi bài sau
- Trạng thái: ✅ Đã soát đạt (F12, F15)

**6B.1 — Docker, PostgreSQL, lược đồ 10 bảng**
- Tạo: `docker-compose.yml`, `api/db/schema.sql` (tạm)
- Giao: lược đồ → migration (6B.2)
- Trạng thái: ✅ Đã soát đạt (F1)

**6B.2 — Migration, Seed CLI, `pg` Pool, Mini-Checkpoint 6B**
- Tạo: `api/migrations/<timestamp>_init-schema.sql`, `db/pool.ts`, `db/seed.ts`, `repositories/products.repo.ts` (+ test); sửa `config/env.ts`, `.env.example`; xóa `api/db/schema.sql`
- Giao: `pool` + `products.repo` → 🕒 6C.1; seed → mọi bài sau
- Trạng thái: ✅ Đã soát đạt (F2, F3, F14)

### 🕒 Bài chưa viết (khung theo SKILL và bản đồ này)

| Bài | Phải đóng những sợi nào |
| :--- | :--- |
| 6C.1 | CRUD sản phẩm, lọc/sắp xếp/phân trang, xóa mềm; transaction tạo đơn (trừ kho, trừ quà, ROLLBACK); `orders.service` chuyển sang DB; `GET /api/categories`; T1, T7, T8, T11 |
| 6C.2 | R2 cho ảnh sản phẩm và chứng từ; Dockerfile cho `api/` (T2); tắt MSW, web gọi `:4000` (T6); T12 |
| 6D.1 | argon2, session `tgh_session`, `requirePermission`, chống tự duyệt, chống IDOR, login/logout/me, đổi vai trò, nút Từ chối và Hủy trên web; T3, T4 |
| 6D.2 | Google OAuth (`arctic`), rate limit, helmet, CSRF |
| 7.1 | Lighthouse, Dockerfile production, `/health` kiểm DB, `pg_dump`/restore, điểm cắm Redis và email; T9, T10 |
| 7.2 | Neon, Render (`trust proxy`), Vercel, cookie khác domain (T5) |
| 7.3 | Sentry hoặc webhook cảnh báo, diễn tập sự cố theo chuỗi 6 tầng |

---

## 11. Bản demo cuối mỗi giai đoạn (Definition of Done cấp giai đoạn)

### GĐ2 — cuối bài 2.5
- [ ] GitHub Pages mở được `web/index.html`: 2 thẻ sản phẩm thẳng hàng, ảnh `.JPG` trả `200`.

### GĐ3 — cuối bài 3.4
- [ ] Mở bản tĩnh bằng Live Server: lọc danh mục; đổi số lượng thấy giá bậc thang và quà; form báo lỗi MST và lưu localStorage; tải `products.json` có đủ trạng thái Loading/Error/Empty.

### GĐ4 — cuối bài 4.3
- [ ] Trong `shared/`, chạy `npx tsx src/test-mock.ts` in đủ các ca: danh mục ẩn chuột; buyer đặt `201`; manager và admin đặt `403`; vai trò rác `401`; duyệt: buyer `403`, tự duyệt `403`, `ord-002` trả `409`, manager duyệt `ord-001` trả `200`.
- [ ] `npm run typecheck -w @tgh/shared` xanh.

### GĐ5 — cuối bài 5.4 (MSW bật) ✅
Buyer:
- [ ] `/` có 2 sản phẩm (chuột bị ẩn); laptop số lượng 10 → 17.900.000 kèm quà; màn hình số lượng 20 → 5.850.000, không có quà vì hết.
- [ ] Đặt nhanh: MST `12345` → lỗi tại ô và tab Network không có request; số lượng 2 → lỗi MOQ từ server hiện tại ô số lượng; đơn hợp lệ → `201`, form tự reset.
- [ ] `/orders` thấy đơn vừa tạo cùng `ord-001`, `ord-002`; không thấy `ord-003`.
- [ ] `/orders/ord-001`: nộp ảnh chứng từ ≤ 5 MB → hiện link chứng từ (URL giả).

Manager:
- [ ] Ở `/`, form đặt hàng bị khóa.
- [ ] `/orders` thấy cả `ord-003`; bấm Duyệt `ord-001` → chuyển sang approved, người duyệt là `user-manager-1`, không cần tải lại trang.
- [ ] Bấm Duyệt `ord-002` → hiện thông báo lỗi `409`.

Chung:
- [ ] Xóa cookie `tgh_session` → vào `/orders` bị đẩy về `/login`.
- [ ] `npm run build -w web` không lỗi.

Lưu ý: kho đơn của MSW nằm trong RAM của tab trình duyệt, nhấn F5 tải lại trang là dữ liệu về như ban đầu.

### GĐ6A — cuối bài 6A.2
- [ ] `curl -i http://localhost:4000/health` trả `200`; `GET /api/products` trả `200` với 2 sản phẩm.
- [ ] `POST /api/orders` hợp lệ trả `201`, đơn giá đúng bậc; MST sai trả `400` kèm `issues`; số lượng dưới MOQ trả `400`.
- [ ] Preflight từ `http://localhost:3000` có `Access-Control-Allow-Origin`; Origin lạ thì không có.
- [ ] `npm test -w @tgh/api` xanh; CI trên GitHub xanh.
- [ ] Đạt Mini-Checkpoint 6A (thi cùng mentor).

### GĐ6B — cuối bài 6B.2
- [ ] `db:migrate:up` → `db:migrate:down` → `db:migrate:up` chạy sạch; `db:seed` và `db:seed -- --reset` thoát mã `0`.
- [ ] Câu SQL báo cáo dưới đây trả đúng 3 dòng như bảng kết quả.
- [ ] `npm test -w @tgh/api` xanh, gồm cả test repo (chuột bị ẩn, giá kiểu `number`).
- [ ] Đạt Mini-Checkpoint 6B.

```sql
SELECT o.company_name, o.status, p.sku, oi.quantity, oi.unit_price, oi.sub_total, o.total_vnd,
       gr.description AS qua_tang
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
JOIN products p ON p.id = oi.product_id
LEFT JOIN order_gifts og ON og.order_id = o.id
LEFT JOIN gift_rules gr ON gr.id = og.gift_rule_id
ORDER BY o.created_at;
```

| `company_name` | `status` | `sku` | `quantity` | `unit_price` | `sub_total` | `total_vnd` | `qua_tang` |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Công ty TNHH Minh Phát | approved | LAP-TP-L14-G4 | 5 | 18500000 | 92500000 | 92500000 | (trống) |
| Công ty TNHH Minh Phát | pending | LAP-TP-L14-G4 | 10 | 17900000 | 179000000 | 179000000 | Đế tản nhiệt nhôm B2B |
| Công ty CP Hòa Bình | pending | MON-DELL-P27 | 20 | 5850000 | 117000000 | 117000000 | (trống) |

### 🕒 GĐ6C, 6D, 7 (chi tiết khi viết bài)
- 6C: web tắt MSW, chạy lại hành trình buyer của GĐ5 trên API thật + PostgreSQL + R2; đơn và chứng từ vẫn còn sau khi khởi động lại.
- 6D: đăng nhập bằng mật khẩu và Google; hành trình manager chạy thật; 4 ca bảo mật bằng `curl` (buyer duyệt `403`, manager đặt `403`, tự duyệt `403`, xem đơn công ty khác `403`); spam đăng nhập nhận `429`.
- 7: URL Vercel + Render + Neon chạy đủ hành trình; `/health` kiểm DB; backup–restore thành công; có cảnh báo lỗi.

---

## 12. Danh sách sửa F1–F16

**Thứ tự làm (theo thứ tự bài để không vỡ tham chiếu):** F11 (3.4) → F4 (4.1) → F8 (4.2) → F6, F7 (4.3) → F9 (5.1) → F5 (5.3) → F10 (5.4) → F13 (6A.1) → F15 (6A.2) → F1 (6B.1) → F2, F3, F14 (6B.2) → F12, F16 (dọn chung).

| Mã | Mức | Bài | Việc cần làm | Xong |
| :--- | :--- | :--- | :--- | :--- |
| F1 | 🔴 | 6B.1 | Đổi tên cột theo Mục 4: `products.title`; `gift_rules.description`, `gift_rules.stock`; `orders.tax_id`, `orders.total_vnd`; `users.tax_id`; `users.company_name` NOT NULL. Sửa đồng bộ lệnh thử SoD (Chặng 1 bước 5), 4.B, câu hỏi, cheat sheet. Ghi chú: `gift_rules` là 1-N theo đặc tả, nhưng MVP chỉ tạo tối đa 1 quy tắc mỗi sản phẩm | [x] |
| F2 | 🔴 | 6B.2 | Migration theo lược đồ F1. `seed.ts` đọc `p.title`, `p.giftRule.description`, `p.giftRule.stock`; nạp đúng Mục 8 (4 danh mục từ `MOCK_CATEGORIES`, 3 sản phẩm, 4 người dùng, 3 đơn, `created_at` theo bảng); đơn giá tính bằng `resolveUnitPrice`; quà chỉ gắn khi đạt `min_qty` và còn quà; không trừ kho; `password_hash` để `NULL` tới 6D.1; SAVE POINT ghi "6A: [điền sau khi thi]" | [x] |
| F3 | 🔴 | 6B.2 | `products.repo.ts` trả kiểu `Product` của `@tgh/shared`, bỏ `ProductWithDetails`; đổi `deleted_at` bằng `toISOString()`; thêm bảng "pg trả kiểu gì" vào Mục 2.3 (BIGINT/NUMERIC → `string`, TIMESTAMPTZ → `Date`, INT → `number`); thêm 1 câu "6C.1 thay `listActiveProducts()` bằng repo" | [x] |
| F4 | 🔴 | 4.1 | Clone vào thư mục cố định: `git clone https://github.com/<user>/<repo>.git ~/projects/tech-gadget-hub-b2b`; mọi URL GitHub Pages dùng `<repo>` | [x] |
| F5 | 🔴 | 5.3 | (a) `page.tsx` giữ là Server Component, render `<CatalogView />` (Client) gọi `useProductsQuery()` + Skeleton/Error/Empty; (b) `OrdersTable` cho `/orders`: buyer thấy đơn mình, manager/admin thấy tất cả, nút Duyệt cho đơn pending không phải của mình, hiện lỗi `403`/`409` từ `ApiHttpError`; (c) `useOrderQuery(id)` và `/orders/[id]` hiện chi tiết đơn; (d) thêm `web/.env.example`. Phải có code khung + TODO, không chỉ một câu dặn | [x] |
| F6 | 🔴 | 4.3 | Handler dùng kho đơn trong RAM `ordersStore` (khởi tạo từ `MOCK_ORDERS`): POST thêm đơn, approve thay đơn (gán lại mảng mới, không sửa tại chỗ). Thiếu bước này thì ở GĐ5 tạo hay duyệt xong, danh sách vẫn không đổi. Cập nhật lời dặn của TODO 3 và TODO 4 | [x] |
| F7 | 🟠 | 4.3 | Hợp đồng thêm dòng #6, #8, #9, #10 và nhóm #11–22 (ghi rõ bài làm thật); handler viết sẵn cho `GET /api/orders/:id` và `POST /api/orders/:id/proof` (không tính vào 4 TODO); thêm `MOCK_CATEGORIES`; `MOCK_ORDERS` theo Mục 8.4 (`ord-001` tổng 179.000.000, có items và gifts; thêm `ord-003`); `imageUrl` đổi thành `/C0078T01.JPG` | [x] |
| F8 | 🟠 | 4.2 | `Product.imageUrl: string \| null`; `OrderGift` thêm `quantity: number`; ghi chú `fullName` sẽ thêm ở 6D.1 | [x] |
| F9 | 🟠 | 5.1 | Ảnh dùng thẳng `product.imageUrl` (không ghép `/`), nếu `null` thì hiện khung xám; ghi rõ đường dẫn `prototype/DESIGN_SPEC.md` | [x] |
| F10 | 🟠 | 5.4 | Chuyển `ProofDropzone` sang `/orders/[id]` (buyer chủ đơn, đơn pending); mutation gửi `FormData` (không tự đặt `Content-Type`), hiện trạng thái đang tải. `QuickOrderForm` chỉ gửi JSON, nhận `products` từ `CatalogView`, tạo xong gọi `invalidateQueries(['orders'])`. Thêm "Bản demo cuối GĐ5" (Mục 11) | [x] |
| F11 | 🟠 | 3.4 | Dạy `class`, `extends Error`, `constructor`/`super`, `instanceof` (ví dụ `class HttpError` khi `!res.ok`), vì 5.3 và 6A.1 dùng mà chưa bài nào dạy | [x] |
| F12 | 🟠 | 2.5 → 6A.2 (14 bài) | SAVE POINT theo luật R5: dòng commit là chỗ trống `[Dán kết quả git log --oneline -15 thực tế]`; mục 4 và 6 ghi "mục tiêu sau bài", điền số liệu thật khi nộp bài. Đã đạt đủ 14 bài (2.5 → 6A.2; 6B.1 và 6B.2 đã đúng luật R5) | [x] |
| F13 | 🟡 | 6A.1 | Thêm script `"dev": "tsx watch --env-file=.env src/server.ts"`; đơn tạo trong RAM dùng `userId: 'user-buyer-1'` thay cho `demo-buyer-6a` | [x] |
| F14 | 🟡 | 6B.2 | Giải thích vì sao thêm `dotenv`: node-pg-migrate và CLI seed đọc `.env` qua dotenv, khác cờ `--env-file` mà server dùng | [x] |
| F15 | 🟡 | 6A.2 | Hoặc thêm typescript-eslint cho `api/` và `shared/`, hoặc ghi rõ lint ở gốc chỉ quét JS, còn TypeScript được kiểm bằng typecheck | [x] |
| F16 | 🟡 | 3.2, 3.3, 3.4 | Ghi chú số Drill: bài 3.2 làm Drill 3.3 (TypeError); bài 3.4 làm Drill 3.2 (CORS, cần `fetch` trước); bài 3.3 làm drill localStorage. Đã đạt đủ 3.2, 3.3, 3.4 | [x] |

---

## 13. Sợi chỉ còn mở

| Mã | Sợi còn mở | Đóng ở bài | Ghi chú / đề xuất |
| :--- | :--- | :--- | :--- |
| T1 | Khoảng hở 6C.2 → 6D.1: web tắt MSW ở 6C.2, nhưng danh sách đơn, chi tiết và duyệt đơn thật chỉ có ở 6D.1, nên hành trình manager tạm gãy | 6C.1 | 💡 Từ 6C.1 dùng "danh tính tạm": middleware đọc `x-mock-user-id`/`x-mock-role`, chỉ bật khi phát triển; 6D.1 thay nguồn danh tính bằng session, thêm `requirePermission`, chống IDOR và bộ test bảo mật (giữ trọng tâm 6D) |
| T2 | `shared` xuất thẳng file `.ts` → chạy `api/` trong Docker/production thế nào | 6C.2 | Chọn: (a) chạy bằng `tsx`; (b) build `api` + `shared` bằng `tsc`/`tsup` ra `dist/` |
| T3 | `sessions` thiếu `user_agent`, `ip` (đặc tả có nhắc) | 6D.1 | Thêm bằng migration thứ hai, tiện dạy luôn quy trình thêm migration |
| T4 | `User` chưa có `fullName` | 6D.1 | Thêm khi làm `GET /api/auth/me` |
| T5 | Cookie `tgh_session` khi web (Vercel) và api (Render) khác domain: `proxy.ts` không thấy cookie | 7.2 | Dùng rewrites của Next.js hoặc chung domain gốc |
| T6 | Handler MSW ghi cứng `http://localhost:3000` | 6C.2 | 💡 Đổi sang `'*/api/...'` để không phụ thuộc cổng; tắt hẳn MSW ở 6C.2 |
| T7 | `GET /api/products` đang nằm trong `orders.routes.ts` | 6C.1 | Tách `products.routes.ts` khi thêm CRUD sản phẩm |
| T8 | Web chưa có bộ lọc, sắp xếp, phân trang | 6C.1 | Dùng `GET /api/categories` và `meta` |
| T9 | CI chưa chạy test DB (`describe.skipIf`) và chưa build web | 6C.1 hoặc 7.1 | 💡 Thêm `services: postgres` và `npm run build -w web` vào `ci.yml` |
| T10 | Redis (cache + kho đếm rate limit), email giao dịch | 7.1 | Theo SKILL |
| T11 | Màn hình admin: làm giao diện hay chỉ kiểm API bằng `curl` | 6C.1 | 💡 Quyết định khi viết 6C.1 |
| T12 | Nếu chuyển sang `next/image` thì cần khai báo domain R2 | 6C.2 | Giữ `<img>` thì không cần |

---

## 14. Luật viết bài (bắt buộc với agent)

1. **R1 — Bản đồ trước, bài sau.** Đọc file này trước khi viết. Mọi tên trường, endpoint, file, dữ liệu mẫu phải có trong bản đồ; cần cái mới thì sửa bản đồ trước và ghi Mục 16.
2. **R2 — Nhận/Giao.** Mỗi bài mở đầu bằng khối "Nhận từ bài trước" (file và hàm có sẵn) và kết thúc bằng khối "Giao cho bài sau" (2–3 dòng mỗi khối).
3. **R3 — Không viết rồi để đó.** Mọi hook, component, hàm mới phải được dùng ngay trong bài hoặc bài kế, và bản đồ ghi rõ nơi dùng.
4. **R4 — Bước lắp ráp có code.** Những bước như tách component, nối hook vào trang, chuyển file phải có code khung hoặc TODO, không được chỉ dặn một câu.
5. **R5 — SAVE POINT trong bài sinh trước là mẫu.** Mục 1, 2, 3 (trừ dòng commit), 5, 7 được viết sẵn; dòng commit là chỗ trống; mục 4 và 6 ghi "mục tiêu sau bài". Không ghi "Đạt" cho checkpoint chưa thi. Số liệu thật ghi vào `docs/lessons/SAVE_POINT.md` khi chấm bài.
6. **R6 — Kiến thức tiên quyết.** Cú pháp mới dùng trong code mẫu phải đã được dạy ở bài trước, hoặc dạy ngay trong Mục 2 của bài.
7. **R7 — Một bộ dữ liệu.** Chỉ dùng dữ liệu ở Mục 8. Mọi số tiền phải tính lại được bằng bảng giá bậc thang.
8. **R8 — Đường dẫn cố định.** Từ 4.1 luôn là `~/projects/tech-gadget-hub-b2b`; tên repo GitHub luôn viết là `<repo>`.

---

## 15. Soát chéo

### 15.1. Checklist của mentor và agent (chạy mỗi khi có bài mới hoặc bài sửa)

| Bước | Kiểm gì | Cách kiểm nhanh |
| :--- | :--- | :--- |
| C1 | Tên trường | Mọi tên trong code và SQL của bài có trong Mục 4; tìm tên lạ, ví dụ `grep -nE "\bname\b\|tax_code\|total_amount\|gift_name" bai.md` |
| C2 | Endpoint và mã lỗi | Khớp Mục 6, kể cả thứ tự kiểm ở 6.2 |
| C3 | File | File bài tạo/sửa có trong Mục 10 đúng bài; file "nhận từ bài trước" có thật |
| C4 | Dữ liệu mẫu | Khớp Mục 8; tính lại từng số tiền bằng bảng giá bậc thang |
| C5 | Nối mạch | Có khối Nhận/Giao; không có hook, component hay hàm nào viết xong mà không dùng |
| C6 | Kiến thức tiên quyết | Cú pháp mới đã được dạy trước đó, hoặc dạy ngay trong bài |
| C7 | SAVE POINT | Đúng luật R5: không có commit giả, không có "Đạt" trước khi thi |
| C8 | Cập nhật bản đồ | Đánh dấu việc đã xong ở Mục 12, ghi sợi mới vào Mục 13, ghi Mục 16 |

Ngoài 8 bước trên vẫn chạy bộ kiểm trong từng bài theo `SKILL.md`: dòng 📍, 8 mục, 3–4 TODO thật, bảng `[ ]`, 3–4 câu hỏi hoàn chỉnh, SAVE POINT 7 mục.
**Cách báo kết quả:** mỗi lần soát, mentor gửi bảng C1–C8 với ✅/❌ cho từng bước và ghi chú, để học viên biết rõ đã kiểm gì và chưa kiểm gì.

### 15.2. Năm phút đồng bộ của học viên (trước mỗi bài, từ GĐ4)

1. `git status` sạch; `git log --oneline -5` thấy commit của bài trước.
2. Đọc khối "Nhận từ bài trước"; kiểm từng file có thật bằng `ls <đường dẫn>`.
3. Nếu bài dùng kiểu dữ liệu: mở `shared/src/types.ts`, so tên trường với Mục 4.
4. Chạy kiểm tra cho xanh trước khi bắt đầu (`npm run typecheck -w @tgh/shared`, rồi `-w @tgh/api` từ GĐ6).
5. Lệch bất kỳ chỗ nào → dừng lại, nhờ mentor hoặc agent chỉnh bài trước khi học.

---

## 16. Nhật ký thay đổi

| Phiên bản | Ngày | Thay đổi |
| :--- | :--- | :--- |
| 1.0 | 08/12/2026 | Tạo bản đồ từ 16 bài 2.5 → 6B.2; chốt hợp đồng tên trường, API, màn hình, dữ liệu mẫu; mở F1–F16, T1–T12 |
| 1.1 | 08/12/2026 | Soạn bản sửa nháp F1–F16 cùng R2/R5 trên 16 bài 2.5 → 6B.2 (chờ mentor soát từng đợt) |
| 1.2 | 08/12/2026 | Soát đợt 1: chuyển `shared/src/pricing.ts` từ 5.1 sang 4.3 (gộp TODO 3A/3B, 5.1 còn 3 TODO); sửa sơ đồ ER & repository/6B.2 ở 4.2; sửa Event Loop, CORS mảng & `HttpError` ở 3.4; bổ sung `docs/` & `.agents/` vào `.prettierignore` ở 4.1; dọn bảng hợp đồng & SAVE POINT 4.3 |
| 1.3 | 08/12/2026 | Chốt đạt đợt 1 (`3.4`, `4.1`, `4.2`, `4.3`, `5.1` → `[x]` F4, F6, F7, F8, F9, F11); đồng bộ trạng thái thật trên `PROJECT_MAP.md` (gỡ `⚠️` cho việc đã đạt, trả `[ ]` các mã chờ soát đợt 2–4); thêm `4.3` vào Mục 8.5; sửa `HttpError` dòng 15 bài 3.4 và tính năng 5 SAVE POINT 4.3 |
| 1.4 | 08/12/2026 | Soát đợt 2–3: chốt đạt `5.4`, `6A.2`, `6B.1`, `6B.2`; sửa `TODO 1` `apiFetch` (`new Headers`, không tự đặt `Content-Type`, thu hẹp kiểu `unknown`, thêm Bẫy ghi đè headers) ở `5.3` và liệt kê đủ trường `Order`/`items`/`gifts` (luật 4.3 TODO 3B) ở `TODO 2` bài `6A.1`; đánh `[x]` F1, F2, F3, F5, F10, F13, F14, F15, cập nhật F12 và gỡ các dấu `⚠️` tương ứng ở Mục 2.2, 4, 7, 8.5, 9, 10, 11 |
| 1.5 | 08/12/2026 | Soát tổng hợp đợt cuối: chốt đạt `5.2`, `5.3`, `6A.1`, `2.5`, `3.1`, `3.2`, `3.3`; cập nhật `2.5` (`git branch`/`git branch -M main` + Bẫy `src refspec main`, sơ đồ ASCII dùng `MON-DELL-P27`/`LAP-TP-L14-G4`, bỏ nhắc monorepo sớm, sửa SAVE POINT Mục 6–7); đồng bộ MST mẫu ở `3.3` (`0312345678-001`) và `4.3` (`0123456789`); đánh `[x]` `F12`, `F16` — khép toàn bộ `F1–F16` và dọn Mục 10 |
