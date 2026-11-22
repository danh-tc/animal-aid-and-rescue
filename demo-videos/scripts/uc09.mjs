// Video UC-09. Chăm sóc, yêu cầu thú y. Cần dữ liệu mẫu vừa nạp lại.
import path from "node:path";
import { startDemo } from "./demo-lib.mjs";

const OUT = process.argv[2] ?? "./videos";
const d = await startDemo({ out: OUT });
const { page } = d;
d.uc = "UC-09";
d.total = 5;
const panel = (title) => page.locator(".panel").filter({ has: page.getByRole("heading", { name: title, exact: true }) });
const header = () => page.locator(".page-header").first();
const tab = (name) => page.getByRole("tab", { name: new RegExp(`^${name}`) });

const location = () => page.locator(".detail-list__item", { hasText: "Vị trí hiện tại" }).first();

async function createVetRequest(clinic, reason, { inpatient = false, note } = {}) {
  await d.click(d.btn("Tạo yêu cầu"), 1000);
  await d.select(d.field("Cơ sở thú y", d.dialog()), clinic);
  await d.type(d.field("Lý do", d.dialog()), reason);
  await d.select(d.field("Mức ưu tiên", d.dialog()), "Cần kiểm tra");
  if (note) await d.say(...note);
  if (inpatient) await d.select(d.field("Hình thức", d.dialog()), "Lưu trú tại cơ sở");
  else if (note) await d.highlight(d.field("Hình thức", d.dialog()), 2000);
  await d.click(d.btn("Tạo yêu cầu", d.dialog()), 1600);
}

try {
  await d.go("/login");
  await d.card("Use Case chính", "UC-09. Chăm sóc, yêu cầu thú y",
    "Nhân viên tạo yêu cầu thú y, ghi kết quả khám và đánh giá điều kiện nhận nuôi", 3800);
  await d.login("staff1@aar.local", "Nhân viên Trần Thị Lan");

  // ===== Bước 1 =====
  await d.stepCard(1, "Tạo yêu cầu thú y", "Mọi việc cần bác sĩ đều đi qua yêu cầu thú y");
  await d.go("/staff/pets/1");
  await d.say("Mực mới được cứu 3 ngày, đang ở khu cách ly và chưa khám lần nào");
  await d.highlight(header(), 2600);
  await d.click(tab("Nhật ký"), 1000);
  await d.say("Lan ghi nhật ký chăm sóc hằng ngày cho Mực");
  await d.select(d.field("Hoạt động"), "Ghi chú sức khỏe");
  await d.type(d.field("Ghi chú"), "Ho, chảy nước mũi, ăn ít hơn mọi ngày");
  await d.click(d.btn("Lưu nhật ký"), 1400);
  await d.say("Nhật ký có dấu hiệu cần bác sĩ, nên Lan tạo yêu cầu thú y");
  await d.highlight(panel("Nhật ký chăm sóc"), 2400);
  await d.click(tab("Thú y"), 1000);
  await createVetRequest("Phòng khám thú y An Bình", "Ho, chảy nước mũi, cần khám tổng quát",
    { note: ["Lần này khám ngoại trú, Mực vẫn ở trung tâm"] });
  await d.say("Có yêu cầu đang mở nên Mực tự chuyển sang Đang điều trị");
  await d.highlight(header().locator(".badge").first(), 3000);

  // ===== Bước 2 =====
  await d.stepCard(2, "Phòng khám dừng điều trị", "Hủy yêu cầu, ghi chi phí đã phát sinh rồi chuyển sang cơ sở khác");
  await d.click(page.locator("a.detail-page__link[href^='/staff/vet-requests/']").first(), 1800);
  await d.say("Phòng khám An Bình báo quá tải, không điều trị tiếp được");
  await d.pause(2000);
  await d.click(d.btn("Hủy yêu cầu"), 1200);
  await d.type(d.field("Lý do", d.dialog()), "Phòng khám quá tải, chuyển sang cơ sở khác");
  await d.say("Ghi chi phí đã phát sinh là 150.000 đồng", "Số tiền này vẫn được tính vào tổng chi phí điều trị");
  await d.type(d.field("Chi phí đã phát sinh", d.dialog()), "150000");
  await d.click(d.btn("Hủy yêu cầu", d.dialog()), 1800);
  await d.say("Yêu cầu chuyển sang Đã hủy, có lưu lý do và chi phí");
  await d.highlight(panel("Đã hủy"), 2800);
  await d.click(page.getByRole("link", { name: /Mở hồ sơ thú/ }), 1800);
  await d.say("Không còn yêu cầu nào mở nên Mực về lại Đang chăm sóc");
  await d.highlight(header().locator(".badge").first(), 2800);
  await d.say("Tạo yêu cầu mới với Bệnh viện thú y Bình Minh");
  await createVetRequest("Bệnh viện thú y Bình Minh", "Ho, chảy nước mũi, chuyển từ phòng khám An Bình",
    { inpatient: true, note: ["Bệnh viện cần giữ Mực lại theo dõi, nên chọn lưu trú"] });
  await d.say("Mực lại chuyển sang Đang điều trị");
  await d.highlight(header().locator(".badge").first(), 2000);
  await d.click(tab("Thông tin"), 1000);
  await d.say("Vì lưu trú nên vị trí hiện tại của Mực đổi thành Bệnh viện thú y Bình Minh");
  await d.highlight(location(), 2800);
  await d.click(tab("Thú y"), 1000);

  // ===== Bước 3 =====
  await d.stepCard(3, "Ghi kết quả khám", "Phòng khám báo kết quả, nhân viên nhập vào hệ thống");
  await d.click(page.locator("a.detail-page__link[href^='/staff/vet-requests/']", { hasText: "Bình Minh" }).first(), 1800);
  await d.click(d.btn("Ghi kết quả"), 1200);
  await d.say("Nhập chẩn đoán, cách điều trị và tổng chi phí");
  await d.type(d.field("Chẩn đoán", d.dialog()), "Viêm đường hô hấp nhẹ");
  await d.type(d.field("Điều trị", d.dialog()), "Kháng sinh 5 ngày, xông mũi");
  await d.type(d.field("Tổng chi phí", d.dialog()), "350000");
  await d.say("Kết luận sức khỏe là bắt buộc", "Kết luận này dùng cho mục sức khỏe trong checklist nhận nuôi");
  await d.click(d.dialog().getByText("Sức khỏe ổn", { exact: true }), 1500);
  await d.click(d.btn("Hoàn tất", d.dialog()), 1800);
  await d.say("Yêu cầu hoàn tất, kết quả khám được lưu lại");
  await d.highlight(panel("Kết quả khám"), 2800);
  await d.click(page.getByRole("link", { name: /Mở hồ sơ thú/ }), 1500);
  await d.say("Mực về Đang chăm sóc");
  await d.highlight(header().locator(".badge").first(), 2000);
  await d.click(tab("Thông tin"), 1000);
  await d.say("Hết yêu cầu mở nên vị trí hiện tại về lại Trung tâm");
  await d.highlight(location(), 2400);
  await d.say("Tổng chi phí điều trị là 500.000 đồng", "Gồm 350.000 đồng lần khám và 150.000 đồng của yêu cầu đã hủy");
  await d.highlight(panel("Chi phí và ủng hộ"), 3600);

  // ===== Bước 4 =====
  await d.stepCard(4, "Đánh giá điều kiện nhận nuôi", "Đạt đủ 6 mục thì thú tự chuyển Sẵn sàng nhận nuôi");
  await d.click(tab("Checklist"), 1500);
  await d.say("Mực đã khám ổn nhưng chưa tiêm phòng, chưa tẩy giun và chưa hết cách ly", "Thiếu mục nào thì chưa chuyển Sẵn sàng được");
  await d.highlight(page.locator(".checklist"), 4200);

  await d.go("/staff/pets/11?tab=checklist");
  await d.say("Bơ được cứu 25 ngày trước, đã khám ổn, tiêm phòng, tẩy giun và triệt sản");
  await d.highlight(header(), 2400);
  await d.say("Bơ chỉ còn thiếu xác nhận tính cách không hung dữ");
  await d.highlight(page.locator(".checklist__item--missing"), 3000);
  await d.say("Sau thời gian theo dõi, nhân viên xác nhận Bơ hiền");
  await d.click(d.field("Tính cách không hung dữ"), 900);
  await d.click(d.btn("Lưu và kiểm tra"), 2000);
  await d.say("Đủ 6 mục, Bơ tự chuyển sang Sẵn sàng nhận nuôi");
  await d.highlight(header().locator(".badge").first(), 2600);
  await d.highlight(page.locator(".checklist"), 2400);

  await d.go("/");
  await d.say("Bơ hiện trên trang nhận nuôi công khai");
  await d.highlight(page.locator(".pet-card", { hasText: "Bơ" }), 3000);

  // ===== Bước 5 =====
  await d.stepCard(5, "Thú đang chờ nhận nuôi bị bệnh", "Thú về Đang điều trị, các đơn nhận nuôi của thú bị hủy");
  await d.go("/staff/pets/3");
  await d.say("Vàng đang Sẵn sàng nhận nuôi và có 3 đơn chờ duyệt");
  await d.highlight(header(), 2400);
  await d.click(tab("Thú y"), 1000);
  await d.say("Vàng bị tiêu chảy, bỏ ăn, Lan tạo yêu cầu thú y");
  await createVetRequest("Phòng khám thú y An Bình", "Tiêu chảy, bỏ ăn 2 ngày");
  await d.say("Vàng chuyển sang Đang điều trị, hệ thống hủy cả 3 đơn nhận nuôi", "Thú đang bệnh thì không giao cho người nhận nuôi");
  await d.highlight(header().locator(".badge").first(), 3000);
  await d.go("/staff/applications/1");
  await d.say("Đơn chuyển sang Đã hủy, có ghi lý do", "Người nhận nuôi thấy kết quả này ở mục Đơn của tôi");
  await d.highlight(page.locator(".page-header .badge").first(), 1800);
  await d.highlight(page.locator(".detail-list__item", { hasText: "Lý do hủy" }).first(), 2800);

  await d.card("Hết UC-09", "Chăm sóc, yêu cầu thú y",
    "Ghi nhật ký, tạo yêu cầu thú y, hủy có chi phí, lưu trú, ghi kết quả khám, checklist, thú chờ nhận nuôi bị bệnh thì hủy đơn", 3800);
} catch (e) {
  console.error("LỖI:", e.message.split("\n")[0]);
  await page.screenshot({ path: path.join(OUT, "error.png") }).catch(() => {});
  process.exitCode = 1;
} finally {
  console.log("VIDEO:", await d.close());
}
