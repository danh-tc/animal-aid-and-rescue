// Video UC-11. Bàn giao, hậu kiểm và trả lại. Cần dữ liệu mẫu vừa nạp lại.
import path from "node:path";
import { startDemo } from "./demo-lib.mjs";

const OUT = process.argv[2] ?? "./videos";
const d = await startDemo({ out: OUT });
const { page } = d;
d.uc = "UC-11";
d.total = 5;
const panel = (title) => page.locator(".panel").filter({ has: page.getByRole("heading", { name: title, exact: true }) });
const header = () => page.locator(".page-header").first();
const card = (pet, text) => page.locator(".follow-up-board__card").filter({ hasText: pet }).filter({ hasText: text });

async function openAllFollowUps() {
  await d.click(page.getByRole("link", { name: "Hậu kiểm" }).first(), 1500);
  await d.click(page.getByRole("radio", { name: "Tất cả đã lên lịch" }).or(page.getByRole("button", { name: "Tất cả đã lên lịch" })).first(), 1500);
}

try {
  await d.go("/login");
  await d.card("Use Case chính", "UC-11. Bàn giao, hậu kiểm và trả lại",
    "Bàn giao thú, theo dõi qua các lần hậu kiểm, tiếp nhận lại khi thú bị trả hoặc thu hồi", 3800);
  await d.login("staff1@aar.local", "Nhân viên Trần Thị Lan");

  // ===== Bước 1 =====
  await d.stepCard(1, "Bàn giao thú", "Người nhận xem chi phí điều trị và có thể ủng hộ");
  await d.go("/staff/applications/3");
  await d.say("Đơn nhận nuôi Đốm của Đặng Ngọc Mai đã được duyệt, hôm nay người nhận đến đón bé");
  await d.highlight(page.locator(".notice", { hasText: "Hẹn bàn giao" }).first(), 2800);
  await d.click(d.btn("Bàn giao"), 1500);
  await d.say("Hệ thống hiện tổng chi phí điều trị, số tiền đã được ủng hộ và phần còn thiếu");
  await d.highlight(d.dialog().locator(".cost-summary"), 3000);
  await d.say("Người nhận ủng hộ 500.000 đồng, nhân viên ghi lại số tiền", "Hệ thống chỉ ghi nhận, không xử lý thanh toán");
  await d.type(d.field("Khoản ủng hộ", d.dialog()), "500000");
  await d.click(d.btn("Xác nhận bàn giao", d.dialog()), 2000);
  await d.say("Đốm chuyển sang Đã nhận nuôi, hệ thống tạo 2 lịch hậu kiểm", "Khoảng 2 tuần và 2 tháng sau ngày bàn giao");
  await d.highlight(page.locator(".notice").filter({ hasText: "Đã bàn giao" }), 3200);

  // ===== Bước 2 =====
  await d.stepCard(2, "Hậu kiểm: Đạt và Cần theo dõi", "Đạt cả 2 lần thì kết thúc, Cần theo dõi thì thêm lần bổ sung");
  await openAllFollowUps();
  await d.say("Danh sách hậu kiểm có cả 2 lịch vừa tạo cho Đốm");
  await d.highlight(card("Đốm", "Lần 1"), 2200);

  const bin2 = card("Bin", "Lần 2");
  await d.say("Bin của chị Mai, nhận nuôi 2 tháng trước, lần 1 đã Đạt", "Hôm nay đến lần 2, nhân viên gọi video cho chủ nuôi");
  await d.highlight(bin2, 2400);
  await d.click(d.btn("Ghi kết quả", bin2), 1300);
  await d.click(d.dialog().getByText("Gọi video", { exact: true }), 700);
  await d.say("Bin khỏe, chỗ ở tốt, tiêm nhắc đúng lịch, đủ 5 tiêu chí nên chọn Đạt");
  await d.click(d.dialog().getByText("Đạt", { exact: true }), 1200);
  await d.click(d.btn("Lưu kết quả", d.dialog()), 1600);
  await d.go("/staff/pets/12?tab=handovers");
  await d.say("Đạt cả 2 lần nên bàn giao của Bin chuyển sang Hoàn tất, kết thúc hậu kiểm");
  await d.highlight(panel("Bàn giao và hậu kiểm"), 3200);

  await openAllFollowUps();
  await d.say("Đến lần hậu kiểm thứ 2 của Miu, nhân viên đến thăm nhà chủ nuôi");
  const miu2 = card("Miu", "Lần 2");
  await d.highlight(miu2, 2400);
  await d.click(d.btn("Ghi kết quả", miu2), 1500);
  await d.say("Đánh giá 5 tiêu chí, Miu chưa được tiêm nhắc đúng lịch");
  await d.click(d.dialog().getByText("Thăm nhà", { exact: true }), 700);
  await d.click(d.field("Tiêm nhắc đúng lịch", d.dialog()), 1200);
  await d.say("Chưa đạt đủ 5 tiêu chí nhưng không nghiêm trọng, nhân viên chọn Cần theo dõi");
  await d.click(d.dialog().getByText("Cần theo dõi", { exact: true }), 1200);
  await d.type(d.field("Nhận xét", d.dialog()), "Chưa tiêm nhắc dại, chủ hẹn đưa bé đi tiêm trong tuần này");
  await d.click(d.btn("Lưu kết quả", d.dialog()), 2000);
  await d.say("Hệ thống thêm một lần hậu kiểm bổ sung cho Miu");
  await d.highlight(card("Miu", "bổ sung"), 2800);

  // ===== Bước 3 =====
  await d.stepCard(3, "Lần bổ sung, kết quả Không đạt", "Bàn giao chuyển sang Chờ thu hồi");
  const extra = card("Miu", "bổ sung");
  await d.click(d.btn("Ghi kết quả", extra), 1500);
  await d.say("Ở lần bổ sung chỉ còn Đạt hoặc Không đạt, không chọn Cần theo dõi được nữa");
  await d.highlight(d.dialog().locator("fieldset").filter({ hasText: "Kết quả" }).last(), 2800);
  await d.say("Gọi video thì thấy Miu không còn ở với chủ, chủ đã gửi bé cho người khác");
  await d.click(d.dialog().getByText("Gọi video", { exact: true }), 700);
  await d.click(d.field("Bé vẫn ở với chủ nuôi", d.dialog()), 900);
  await d.click(d.dialog().getByText("Không đạt", { exact: true }), 1000);
  await d.type(d.field("Nhận xét", d.dialog()), "Chủ đã gửi Miu cho người quen nuôi, bé không còn ở với chủ");
  await d.click(d.btn("Lưu kết quả", d.dialog()), 2000);
  await d.go("/staff/follow-ups?range=all");
  await d.say("Bàn giao của Miu chuyển sang Chờ thu hồi, các lịch còn lại bị hủy");
  const recall = panel("Bàn giao chờ thu hồi");
  await recall.scrollIntoViewIfNeeded();
  await d.highlight(recall.locator("tr", { hasText: "Miu" }), 2800);

  // ===== Bước 4 =====
  await d.stepCard(4, "Tiếp nhận thú trả lại", "Thu hồi hay chủ tự trả thú bất kỳ lúc nào đều tiếp nhận theo cách này");
  await d.go("/staff/pets/6?tab=handovers");
  await d.say("Nhân viên liên hệ và nhận lại được Miu, mở tab Bàn giao trong hồ sơ");
  await d.highlight(page.locator(".notice", { hasText: "đang chờ thu hồi" }).first(), 2600);
  await d.click(d.btn("Tiếp nhận trả lại"), 1300);
  await d.type(d.field("Lý do", d.dialog()), "Thu hồi do hậu kiểm không đạt, bé không còn ở với chủ");
  await d.select(d.field("Mức ưu tiên", d.dialog()), "Cần kiểm tra");
  await d.click(d.btn("Tiếp nhận", d.dialog()), 2200);
  await d.say("Miu về Đang chăm sóc, vào khu cách ly để theo dõi lại");
  await d.highlight(header(), 3000);
  await d.say("Lịch sử nhận nuôi và các lần hậu kiểm của Miu vẫn được giữ");
  await d.highlight(panel("Bàn giao và hậu kiểm"), 2800);

  // ===== Bước 5 =====
  await d.stepCard(5, "Quản lý đóng thu hồi", "Chờ thu hồi quá 30 ngày mà không nhận lại được thú");
  await openAllFollowUps();
  const recall2 = panel("Bàn giao chờ thu hồi");
  await recall2.scrollIntoViewIfNeeded();
  await d.say("Na chờ thu hồi đã quá 30 ngày, nhân viên chỉ được báo Quản lý");
  await d.highlight(recall2.locator("tr", { hasText: "Na" }), 2800);

  await d.login("manager@aar.local", "Quản lý Nguyễn Văn Quân");
  await openAllFollowUps();
  const recall3 = panel("Bàn giao chờ thu hồi");
  await recall3.scrollIntoViewIfNeeded();
  await d.say("Quản lý thấy nút Đóng thu hồi");
  const naRow = recall3.locator("tr", { hasText: "Na" });
  await d.highlight(naRow, 2400);
  await d.click(d.btn("Đóng thu hồi", naRow), 1200);
  await d.say("Lý do là bắt buộc");
  await d.type(d.field("Lý do", d.dialog()), "Đã liên hệ nhiều lần, người đang giữ bé không đồng ý trả lại");
  await d.click(d.btn("Đóng thu hồi", d.dialog()), 2000);
  await d.go("/staff/pets/9?tab=handovers");
  await d.say("Bàn giao của Na chuyển sang Đã đóng, Na vẫn giữ trạng thái Đã nhận nuôi");
  await d.highlight(header(), 2600);
  await d.highlight(panel("Bàn giao và hậu kiểm"), 3000);

  await d.card("Hết UC-11", "Bàn giao, hậu kiểm và trả lại",
    "Bàn giao có ủng hộ, hậu kiểm Đạt thì hoàn tất, Cần theo dõi rồi Không đạt, tiếp nhận trả lại, Quản lý đóng thu hồi", 3800);
} catch (e) {
  console.error("LỖI:", e.message.split("\n")[0]);
  await page.screenshot({ path: path.join(OUT, "error.png") }).catch(() => {});
  process.exitCode = 1;
} finally {
  console.log("VIDEO:", await d.close());
}
