=== [SAVE POINT - HỒ SƠ TIẾN ĐỘ HỌC TẬP] ===
1. Vị trí hiện tại: [Giai đoạn 2 - HTML5/CSS3] > [Bài 2.5: BEM Naming, Card Alignment (flex: 1), Git Branch/PR & GitHub Pages (Đang học — chưa commit/push, chưa cấu hình remote origin)] → kế tiếp [Giai đoạn 3] > [Bài 3.1]
2. Trạng thái Checkpoint GĐ 6: [6A: Chưa | 6B: Chưa | 6C: Chưa | 6D: Chưa]
3. Dự án Xuyên suốt & Lịch sử Git Commits đã chốt:
   - Đề tài: Tech Gadget Hub B2B (Sàn Cung Ứng Thiết Bị Công Nghệ Giá Sỉ Doanh Nghiệp - 10 Bảng CSDL: users, sessions, oauth_accounts, categories, products, pricing_tiers, gift_rules, orders, order_items, order_gifts)
   - Ngăn xếp & Cấu hình đã khóa: Monorepo (web/ Next.js 16 proxy.ts + api/ Express + Pino + PostgreSQL Docker trên WSL2 + Zod + MSW + Cloudflare R2 + Argon2/Arctic OAuth + 3-Tier RBAC Permission Matrix buyer/manager/admin với Maker-Checker SoD)
   - Lịch sử Git Commits: 3b8c595 -> 890b731 -> 163348e -> 8cac2a9 -> cc7dd7e
4. Bảng Tiến độ 6 Tính năng MVP & Kỹ năng Hệ thống:
   - [1. Danh mục, Lọc, Sắp xếp, Phân trang & Soft Delete (deleted_at)]: Wireframe DESIGN_SPEC.md xong; CSS Grid 2 cột & .product-card tĩnh (GĐ2). Logic lọc/sắp xếp chờ GĐ3.
   - [2. Giá sỉ Bậc thang MOQ]: Khung UI .product-card__tier-box & input min="5" tĩnh (GĐ2). Tính giá động chờ Bài 3.2.
   - [3. Quà tặng Khuyến mãi B2B]: Callout quà tặng tĩnh trong card (GĐ2). Tự mở khóa quà khi số lượng >= 10 chờ Bài 3.2.
   - [4. Đặt hàng Nhanh & Regex MST 10/13 số]: Form + pattern ^[0-9]{10}(-?[0-9]{3})?$ (Bài 2.2 xong). Xử lý submit & localStorage chờ Bài 3.3.
   - [5. Upload Ảnh & Chứng từ Cloudflare R2]: Ảnh tĩnh local (C0078T01.JPG). Phần upload chờ GĐ3+/6C.
   - [6. Auth (Argon2 + Google OAuth) & Phân cấp Phân quyền 3 Tầng (buyer Maker / manager Checker / admin + Permission Matrix SoD + Chống IDOR)]: Semantic nav & a11y form (GĐ2). Phần còn lại chờ GĐ4–6D.
   - [7. System-First 6-Layer Chain]: Drill 1.1–1.3 (GĐ1). Các Drill GĐ2 — 2.1 (netstat/tasklist :5500), 2.2 (curl.exe -I), 2.3 (case-sensitive .JPG trên GitHub Pages) — đã quên, cần ôn và thực hành lại.
5. Bài tập đang chờ (Pending Exercise & System Drill): Hoàn tất Bài 2.5 — BEM & căn đều card (flex: 1, object-fit: cover, min-height), cấu hình remote origin, tạo branch → PR → merge, deploy GitHub Pages và thực hành lại Drill 2.1–2.3. Sau đó vào Bài 3.1.
6. Điểm yếu / Lưu ý cá nhân hóa cần nhớ: Chưa ghi nhận thêm điểm yếu về code; đã quên các lệnh System Drill GĐ2 (netstat/tasklist :5500, curl.exe -I, case-sensitive .JPG) nên cần lồng ôn lại ở GĐ3. Lưu ý thiết lập: khi chép SKILL.md từ giao diện Project, phần frontmatter (---/name/description) bị mất và tên file bị thành SKILL.MD viết hoa; Windows không phân biệt hoa/thường, đổi tên phải qua tên trung gian. Workflow đã chuyển thành skill trong .agents/skills/; luật bảo vệ nằm ở AGENTS.md.
7. Bước tiếp theo: Hoàn tất commit & push Bài 2.5 lên GitHub, sau đó chạy /soan-giai-doan 3 để soạn sẵn Giai đoạn 3 (3.1–3.4).
============================================
