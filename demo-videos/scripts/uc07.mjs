// Video UC-07. Xử lý báo cáo, ca cứu hộ. Cần dữ liệu mẫu vừa nạp lại.
// Cách chạy: node uc07.mjs <thư mục video> <thư mục dev-photos>
import path from "node:path";
import { startDemo } from "./demo-lib.mjs";

const OUT = process.argv[2] ?? "./videos";
const PHOTOS = process.argv[3];
const DOG = path.join(PHOTOS, "pool-dog-6.jpg"); // cùng ảnh với báo cáo gốc BC-Q2W7EC của ca #4

// Gần cầu Ánh Sao, cạnh báo cáo gốc của ca #4.
const d = await startDemo({ out: OUT, geolocation: { latitude: 10.72455, longitude: 106.71845 } });
const { page } = d;
d.uc = "UC-07";
d.total = 6;
const PHONE = "0912345678";
const panel = (title) => page.locator(".panel").filter({ has: page.getByRole("heading", { name: title, exact: true }) });

try {
  await d.go("/");
  await d.card("Use Case chính", "UC-07. Xử lý báo cáo, ca cứu hộ",
    "Người báo gửi báo cáo, Nhân viên xử lý báo cáo và ca, Quản lý phân công người đi cứu", 3800);

  // ===== Bước 1 =====
  await d.stepCard(1, "Khách gửi báo cáo và tra cứu tiến độ", "Người báo không cần tài khoản");
  await d.say("Người báo bấm Báo cứu hộ ngay trên trang chủ");
  await d.click(page.locator("a.site-header__cta"), 1200);
  await d.say("Điền thông tin người báo, vị trí và tình trạng con vật");
  await d.type(d.field("Họ tên"), "Nguyễn Thị Hoa");
  await d.type(page.locator("#rescue-reporterPhone"), PHONE);
  await d.type(d.field("Địa chỉ, mô tả vị trí"), "Gầm cầu Ánh Sao, Quận 7");
  await d.say("Bấm Dùng vị trí hiện tại để gửi kèm tọa độ", "Không bắt buộc nhưng giúp đội cứu hộ tìm nhanh hơn");
  await d.click(d.btn("Dùng vị trí hiện tại"), 900);
  await d.highlight(page.locator(".rescue-form__coords"), 1800);
  await d.type(d.field("Tình trạng con vật"), "Chó vàng nằm dưới gầm cầu, chân trước bị thương, không hung dữ");
  await d.say("Đính kèm ảnh chụp tại hiện trường");
  await page.locator("input[type=file]").setInputFiles(DOG);
  await d.highlight(page.locator(".file-picker").first(), 2000);
  await d.click(d.btn("Gửi báo cáo"), 1500);
  const code = (await page.locator(".rescue-form__receipt-code").innerText()).trim();
  await d.say(`Hệ thống cấp mã báo cáo ${code}`, "Người báo dùng mã này cùng số điện thoại để tra cứu");
  await d.highlight(page.locator(".rescue-form__receipt-code"), 2600);
  await d.click(page.getByRole("link", { name: "tra cứu tiến độ" }), 1200);
  await d.say("Tra cứu phải khớp cả mã báo cáo và số điện thoại");
  await d.type(d.field("Số điện thoại"), PHONE);
  await d.click(d.btn("Tra cứu"), 1500);
  await d.say("Báo cáo đang ở trạng thái Mới, chờ trung tâm xử lý");
  await d.highlight(page.locator(".rescue-form__result"), 3000);

  // ===== Bước 2 =====
  await d.stepCard(2, "Kiểm tra trùng, gộp và loại báo cáo", "Đối chiếu với ca đang mở, loại báo cáo không hợp lệ");
  await d.login("staff1@aar.local", "Nhân viên Trần Thị Lan");
  await d.say("Nhân viên mở Bản đồ cứu hộ");
  await d.click(page.getByRole("link", { name: "Bản đồ cứu hộ" }), 2500);
  await d.say("Bản đồ hiện báo cáo mới và các ca đang mở theo vị trí");
  await d.pause(2500);
  await d.click(page.locator(".rescue-map-list__item", { hasText: code }), 2200);
  await d.say(`Báo cáo ${code} vừa gửi nằm sát ca #4 đang xử lý`, "Có thể là cùng một con vật, cần đối chiếu trước khi tạo ca mới");
  await d.pause(3200);
  await d.click(page.locator(".rescue-popup__action").filter({ hasText: "Xử lý báo cáo" }), 1800);
  await page.waitForURL(/\/staff\/reports\/\d+/);
  await page.waitForLoadState("networkidle");
  const reportUrl = new URL(page.url()).pathname;
  await d.say("Báo cáo mới: chó vàng dưới gầm cầu, chân trước bị thương");
  await d.highlight(panel("Thông tin báo cáo"), 2400);
  await d.highlight(panel("Ảnh hiện trường"), 2400);
  const case4Row = page.locator("li.detail-page__link").filter({ has: page.locator("a[href='/staff/cases/4']") });
  await d.say("Khung kiểm tra trùng cho thấy ca #4 cách báo cáo này chỉ vài chục mét");
  await d.highlight(case4Row, 3000);

  await d.say("Mở báo cáo gốc BC-Q2W7EC của ca #4 để đối chiếu");
  await d.go("/staff/reports/6");
  await d.say("Báo cáo gốc cũng là chó vàng trốn dưới gầm cầu Ánh Sao", "Ảnh hiện trường cùng một con chó");
  await d.highlight(panel("Thông tin báo cáo"), 2600);
  await d.highlight(panel("Ảnh hiện trường"), 2600);
  await d.say("Cùng vị trí, cùng mô tả, cùng ảnh, ca #4 lại chưa cứu được", "Vì vậy gộp vào ca #4 thay vì tạo ca mới");
  await d.pause(3400);

  await d.go(reportUrl);
  await d.click(d.btn("Gộp vào ca này", case4Row), 1200);
  await d.say("Gộp báo cáo vào ca #4");
  await d.pause(1600);
  await d.click(d.btn("Gộp báo cáo", d.dialog()), 1800);
  await d.say("Báo cáo chuyển sang Trùng và được gắn vào ca #4");
  await d.highlight(page.locator(".page-header .badge").first(), 2800);

  await d.go("/staff/cases/4");
  await d.say("Mở ca #4, báo cáo vừa gộp đã nằm trong Báo cáo nguồn");
  await d.highlight(panel("Báo cáo nguồn"), 2600);
  await d.say("Ca #4 đã phân công cho Lê Minh Tuấn nên Lan chỉ xem được",
    "Chỉ người phụ trách hoặc Quản lý được ghi kết quả thành công hay thất bại");
  await d.highlight(page.locator(".notice").filter({ hasText: "phân công cho nhân viên khác" }), 3600);

  await d.say("Trong danh sách còn một báo cáo mới khác");
  await d.click(page.getByRole("link", { name: "Báo cáo cứu hộ" }).first(), 1800);
  await d.click(page.locator("a.data-table__link", { hasText: "BC-X4TQ7E" }).first(), 1800);
  await d.say("Người báo tên Test, địa chỉ asdf, không có ảnh và không có thông tin con vật", "Đây là báo cáo gửi thử");
  await d.highlight(panel("Thông tin báo cáo"), 3000);
  await d.click(d.btn("Không hợp lệ"), 1200);
  await d.say("Lý do là bắt buộc");
  await d.type(d.field("Lý do", d.dialog()), "Báo cáo gửi thử, không có thông tin con vật cần cứu");
  await d.click(d.btn("Xác nhận", d.dialog()), 1800);
  await d.say("Báo cáo chuyển sang Không hợp lệ, không tạo ca cứu hộ");
  await d.highlight(page.locator(".page-header .badge").first(), 2600);

  // ===== Bước 3 =====
  await d.stepCard(3, "Tách nhiều ca, chỉ Quản lý phân công", "Mỗi con vật một ca, người đi cứu do Quản lý chọn");
  await d.go("/staff/reports/2");
  await d.say("Báo cáo BC-H4T8WX ở công viên Gia Định");
  await d.pause(1500);
  await d.say("Mô tả ghi hai mèo con bị bỏ trong thùng giấy, ảnh cũng có 2 con");
  await d.highlight(panel("Thông tin báo cáo"), 2600);
  await d.highlight(panel("Ảnh hiện trường"), 2600);
  await d.click(d.btn("Tạo ca cứu hộ"), 1200);
  await d.say("Mỗi con vật là một ca, nên nhập số con vật là 2");
  await d.type(d.field("Số con vật", d.dialog()), "2");
  await d.say("Nhân viên không có ô chọn người phụ trách", "Ca mới ở trạng thái Chưa phân công, chờ Quản lý");
  await d.highlight(d.dialog().locator(".notice"), 3200);
  await d.click(d.btn("Tạo ca", d.dialog()), 1800);
  const caseLinks = page.locator("a.detail-page__link[href^='/staff/cases/']");
  const caseIds = await caseLinks.evaluateAll((as) => as.map((a) => a.getAttribute("href").split("/").pop()));
  await d.say(`Hệ thống tạo 2 ca #${caseIds[0]} và #${caseIds[1]}, cả hai đang Chưa phân công`);
  await d.highlight(caseLinks.first(), 1300);
  await d.highlight(caseLinks.nth(1), 1700);
  await d.say("Báo cáo BC-H4T8WX chuyển sang Đã xử lý");
  await d.highlight(page.locator(".page-header .badge").first(), 2200);
  await d.click(page.locator(`a[href='/staff/cases/${caseIds[0]}']`), 1500);
  await d.say("Mở ca thì thấy thông báo chờ Quản lý phân công, không có nút Phân công");
  await d.highlight(page.locator(".notice").first(), 3200);

  await d.login("manager@aar.local", "Quản lý Nguyễn Văn Quân");
  await d.say("Quản lý mở Báo cáo thống kê, xem tab Ngoại lệ");
  await d.click(page.getByRole("link", { name: "Báo cáo thống kê" }).first(), 1500);
  await d.click(page.getByRole("tab", { name: "Ngoại lệ" }), 1800);
  await d.say("Ca #11 ở ngã tư Hàng Xanh đã chờ 4 giờ mà chưa có người đi cứu",
    "Ca chưa phân công quá 2 giờ được đưa vào báo cáo ngoại lệ để nhắc Quản lý");
  await d.highlight(page.locator(".panel").filter({ hasText: "Ca cứu hộ chưa phân công quá" }).first(), 3800);
  for (const [i, id] of caseIds.entries()) {
    await d.go(`/staff/cases/${id}`);
    await d.say(i === 0 ? `Quản lý mở ca #${id} và phân công người đi cứu` : `Phân công tiếp ca #${id}`);
    await d.click(d.btn("Phân công"), 1000);
    await d.select(d.field("Nhân viên phụ trách", d.dialog()), "Lê Minh Tuấn");
    await d.click(d.btn("Phân công", d.dialog()), 1500);
    await d.say(`Ca #${id} chuyển sang Đang xử lý, người phụ trách là Lê Minh Tuấn`);
    await d.pause(i === 0 ? 2400 : 1600);
  }

  // ===== Bước 4 =====
  await d.stepCard(4, "Cứu thành công, tạo hồ sơ thú", "Hệ thống tạo hồ sơ thú và lượt tiếp nhận");
  await d.login("staff2@aar.local", "Nhân viên Lê Minh Tuấn");
  await d.go("/staff/cases/4");
  await d.say("Lê Minh Tuấn phụ trách ca #4 nên có nút ghi kết quả");
  await d.pause(1800);
  await d.click(d.btn("Cứu thành công"), 1300);
  await d.say("Nếu đối chiếu thấy đây là thú thất lạc của trung tâm thì chọn mục này",
    "Hệ thống tạo lượt tiếp nhận tìm lại trên hồ sơ cũ, không tạo hồ sơ mới");
  await d.click(d.dialog().getByText("Thú thất lạc của trung tâm", { exact: true }), 1000);
  await d.highlight(d.field("Hồ sơ thú thất lạc", d.dialog()), 3200);
  await d.say("Chó vàng này chưa từng ở trung tâm, nên chọn Thú mới và nhập thông tin");
  await d.click(d.dialog().getByText("Thú mới", { exact: true }), 1200);
  await d.select(d.field("Loài", d.dialog()), "Chó");
  await d.type(d.field("Màu lông", d.dialog()), "Vàng");
  await d.dialog().locator("input[type=file]").setInputFiles(DOG);
  await d.pause(1200);
  await d.say("Đánh giá ban đầu là Khẩn cấp vì chân trước bị thương");
  await d.select(d.field("Mức ưu tiên", d.dialog()), "Khẩn cấp");
  await d.type(d.field("Lý do tiếp nhận", d.dialog()), "Bị thương ở chân trước");
  await d.click(d.btn("Tạo hồ sơ", d.dialog()), 2200);
  await d.say("Ca đóng Thành công, hệ thống tạo hồ sơ thú và lượt tiếp nhận");
  await d.highlight(page.getByRole("link", { name: /Mở hồ sơ/ }), 2600);
  await d.say("Mức Khẩn cấp nên hệ thống nhắc tạo yêu cầu thú y ngay");
  await d.highlight(page.locator(".notice").filter({ hasText: "Khẩn cấp" }), 3000);
  await d.click(page.getByRole("link", { name: /Mở hồ sơ/ }), 2000);
  await d.say("Thú mới ở trạng thái Đang chăm sóc, trong khu cách ly");
  await d.highlight(page.locator(".page-header").first(), 3000);

  // ===== Bước 5 =====
  await d.stepCard(5, "Cứu thất bại", "Bắt buộc ghi lý do, không tạo hồ sơ thú");
  await d.go(`/staff/cases/${caseIds[1]}`);
  await d.say(`Ca #${caseIds[1]} là mèo con thứ hai ở công viên Gia Định`, "Mèo con chạy vào cống, đội cứu hộ không tiếp cận được");
  await d.pause(2600);
  await d.click(d.btn("Thất bại"), 1200);
  await d.say("Lý do là bắt buộc");
  await d.type(d.field("Lý do", d.dialog()), "Mèo con thứ hai chạy vào cống, không tiếp cận được");
  await d.click(d.btn("Xác nhận", d.dialog()), 1800);
  await d.say("Ca đóng Thất bại, có lưu lý do và không tạo hồ sơ thú");
  await d.highlight(page.locator(".panel").filter({ hasText: "Lý do thất bại" }), 3200);

  // ===== Bước 6 =====
  await d.stepCard(6, "Người báo theo dõi kết quả", "Tra cứu bằng mã và số điện thoại, không cần tài khoản");
  await page.evaluate(() => {
    localStorage.clear();
    document.cookie.split(";").forEach((c) => {
      document.cookie = c.split("=")[0].trim() + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/";
    });
  });
  await d.go(`/rescue/lookup?code=${code}`);
  await d.say(`Chị Hoa tra cứu lại báo cáo ${code}`);
  await d.type(d.field("Số điện thoại"), PHONE);
  await d.click(d.btn("Tra cứu"), 1500);
  await d.say("Báo cáo của chị Hoa đã được gộp vào ca đang xử lý");
  await d.highlight(page.locator(".rescue-form__receipt"), 2600);
  await page.locator(".rescue-form__pet").first().evaluate((e) => e.scrollIntoView({ block: "center" }));
  await d.say("Ca cứu hộ đã thành công và con vật đang được chăm sóc", "Người báo không thấy chi tiết điều trị");
  await d.highlight(page.locator(".timeline").or(page.locator(".rescue-form__pet")).first(), 4200);

  await d.card("Hết UC-07", "Xử lý báo cáo, ca cứu hộ",
    "Gửi và tra cứu báo cáo, gộp trùng, loại báo cáo không hợp lệ, tách ca, Quản lý phân công, cứu thành công và thất bại, người báo theo dõi kết quả", 3800);
} catch (e) {
  console.error("LỖI:", e.message.split("\n")[0]);
  await page.screenshot({ path: path.join(OUT, "error.png") }).catch(() => {});
  process.exitCode = 1;
} finally {
  console.log("VIDEO:", await d.close());
}
