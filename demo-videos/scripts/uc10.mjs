// Video UC-10. Xét duyệt đơn. Cần dữ liệu mẫu vừa nạp lại.
// Quay 3 đoạn: A (màn hình đầy đủ), B (hai cửa sổ cạnh nhau, ghép bằng ffmpeg), C (màn hình đầy đủ).
import path from "node:path";
import { chromium, startDemo } from "./demo-lib.mjs";

const OUT = process.argv[2] ?? "./videos";
const browser = await chromium.launch({ channel: "msedge" });
const result = {};

const panelOf = (page, title) => page.locator(".panel").filter({ has: page.getByRole("heading", { name: title, exact: true }) });

async function partA() {
  const d = await startDemo({ out: path.join(OUT, "a"), browser });
  const { page } = d;
  d.uc = "UC-10"; d.total = 3;
  try {
    await d.go("/");
    await d.card("Use Case chính", "UC-10. Xét duyệt đơn",
      "Nhân viên thẩm định đơn nhận nuôi, duyệt hoặc từ chối, mỗi bé chỉ có một đơn được duyệt", 3800);

    // ===== Bước 1 =====
    await d.stepCard(1, "Nộp đơn và từ chối đơn", "Nhân viên thẩm định đơn theo 5 tiêu chí");
    await d.login("adopter1@aar.local", "người nhận nuôi Phạm Thu Hà");
    await d.go("/pets/4");
    await d.say("Phạm Thu Hà muốn nhận nuôi Mướp");
    await d.pause(2000);
    await d.click(page.getByRole("link", { name: "Nộp đơn nhận nuôi" }).first(), 1500);
    await d.say("Điền thông tin chỗ ở, kinh nghiệm nuôi và lý do nhận nuôi");
    await d.click(page.getByText("Chung cư", { exact: true }), 600);
    await d.click(page.getByText("Chưa từng nuôi", { exact: true }), 600);
    await d.type(d.field("Vì sao bạn muốn nhận nuôi bé?"), "Mình đi làm cả ngày và hay đi công tác, muốn có bé mèo bầu bạn mỗi khi về nhà");
    await d.click(d.btn("Gửi đơn nhận nuôi"), 2000);
    await d.say("Đơn đang chờ xét duyệt, người nộp theo dõi được ở mục Đơn của tôi");
    await d.highlight(page.locator(".my-applications__item").first(), 3000);

    await d.login("staff1@aar.local", "Nhân viên Trần Thị Lan");
    await d.click(page.getByRole("link", { name: "Đơn nhận nuôi" }), 1500);
    await d.say("Nhân viên mở danh sách đơn chờ xét duyệt");
    await d.pause(1500);
    await d.click(page.locator("a.data-table__link", { hasText: "Mướp" }).first(), 1800);
    await d.say("Thẩm định theo 5 tiêu chí: liên lạc được, chỗ ở phù hợp, có người chăm sóc hằng ngày, đồng ý hậu kiểm, chưa từng hậu kiểm Không đạt");
    await d.highlight(panelOf(page, "Người nộp đơn"), 2400);
    await d.highlight(panelOf(page, "Nội dung đơn"), 2800);
    await d.say("Người nộp đi làm cả ngày và hay đi công tác, không có người chăm sóc bé hằng ngày", "Đơn không đạt tiêu chí nên nhân viên từ chối");
    await d.pause(2800);
    await d.click(d.btn("Từ chối"), 1200);
    await d.type(d.field("Lý do", d.dialog()), "Chưa có người chăm sóc bé hằng ngày vì bạn thường xuyên đi công tác");
    await d.click(d.btn("Từ chối", d.dialog()), 1800);
    await d.say("Đơn chuyển sang Từ chối, người nộp sẽ thấy lý do");
    await d.highlight(page.locator(".page-header .badge").first(), 2800);

    // ===== Bước 2 =====
    await d.stepCard(2, "Cảnh báo lịch sử người nộp", "Hệ thống chỉ cảnh báo, không chặn đơn");
    await d.go("/staff/applications/1");
    await d.say("Vàng đang có 3 đơn chờ duyệt, đây là đơn của Phạm Thu Hà");
    await d.highlight(panelOf(page, "Các đơn khác cho bé này"), 2400);
    await d.say("Hệ thống cảnh báo Thu Hà từng trả lại bé Lu", "Trả thú không làm trượt tiêu chí nào, nhân viên chỉ cần lưu ý");
    await d.highlight(page.locator(".notice", { hasText: "từng trả lại thú" }).first(), 3200);
    await d.go("/staff/applications/2");
    await d.say("Đơn của Võ Quốc Bảo: từng hậu kiểm Không đạt với bé Na",
      "Bảo trượt tiêu chí chưa từng hậu kiểm Không đạt, nên đơn này không được duyệt");
    await d.highlight(page.locator(".notice", { hasText: "từng bị thu hồi thú" }).first(), 3600);
    await d.go("/staff/applications/9");
    await d.say("Đơn của Lý Thanh Tâm không có cảnh báo",
      "Hệ thống chỉ cảnh báo, không chặn. Đơn của Thu Hà và Tâm đều đạt đủ 5 tiêu chí");
    await d.highlight(panelOf(page, "Người nộp đơn"), 3200);
  } finally {
    await d.close();
  }
}

async function partB() {
  const L = await startDemo({ out: path.join(OUT, "b-left"), browser, width: 720, height: 900 });
  const R = await startDemo({ out: path.join(OUT, "b-right"), browser, width: 720, height: 900 });
  for (const x of [L, R]) { x.uc = "UC-10"; x.total = 3; }
  try {
    await Promise.all([L.go("/login"), R.go("/login")]);
    await Promise.all([
      L.stepCard(3, "Hai nhân viên duyệt cùng lúc", "Chỉ một người thành công"),
      R.stepCard(3, "Hai nhân viên duyệt cùng lúc", "Chỉ một người thành công"),
    ]);
    await Promise.all([
      L.login("staff1@aar.local", "Trần Thị Lan"),
      R.login("staff2@aar.local", "Lê Minh Tuấn"),
    ]);
    await Promise.all([L.go("/staff/applications/1"), R.go("/staff/applications/9")]);
    await Promise.all([
      L.say("Trần Thị Lan duyệt đơn của Phạm Thu Hà"),
      R.say("Lê Minh Tuấn duyệt đơn của Lý Thanh Tâm"),
    ]);
    await Promise.all([L.pause(2200), R.pause(2200)]);
    await Promise.all([L.click(L.btn("Duyệt đơn"), 1200), R.click(R.btn("Duyệt đơn"), 1200)]);
    await Promise.all([
      L.say("Chọn ngày hẹn bàn giao rồi xác nhận"),
      R.say("Chọn ngày hẹn bàn giao rồi xác nhận"),
    ]);
    await Promise.all([L.pause(2200), R.pause(2200)]);
    await Promise.all([
      L.say("Hai người bấm Duyệt đơn gần như cùng lúc"),
      R.say("Hai người bấm Duyệt đơn gần như cùng lúc"),
    ]);
    await Promise.all([L.moveTo(L.btn("Duyệt đơn", L.dialog())), R.moveTo(R.btn("Duyệt đơn", R.dialog()))]);
    await Promise.all([L.pause(900), R.pause(900)]);
    await Promise.all([L.btn("Duyệt đơn", L.dialog()).click(), R.btn("Duyệt đơn", R.dialog()).click()]);
    await Promise.all([L.pause(2500), R.pause(2500)]);

    const leftWon = (await L.page.locator("dialog[open]").count()) === 0;
    const [win, lose] = leftWon ? [L, R] : [R, L];
    result.winner = leftWon ? "Phạm Thu Hà" : "Lý Thanh Tâm";
    await Promise.all([
      win.say("Thành công, đơn chuyển sang Đã duyệt", "Bé chuyển sang Chờ bàn giao"),
      lose.say("Bị chặn, hệ thống báo bé đã có đơn khác được duyệt trước đó"),
    ]);
    await Promise.all([
      win.highlight(win.page.locator(".page-header .badge").first(), 3600),
      lose.highlight(lose.dialog().locator(".notice"), 3600),
    ]);
    await lose.click(lose.btn("Hủy", lose.dialog()), 1500);
    await Promise.all([
      win.say("Mỗi bé chỉ có tối đa một đơn được duyệt"),
      lose.say("Các đơn còn lại, kể cả đơn của Bảo, tự đóng vì bé đã có đơn khác được duyệt"),
    ]);
    await Promise.all([
      win.pause(3800),
      lose.highlight(lose.page.locator(".page-header .badge").first(), 1800)
        .then(() => lose.highlight(panelOf(lose.page, "Nội dung đơn"), 2000)),
    ]);
  } finally {
    await L.close();
    await R.close();
  }
}

async function partC() {
  const d = await startDemo({ out: path.join(OUT, "c"), browser });
  const { page } = d;
  d.uc = "UC-10"; d.total = 3;
  try {
    await d.go("/login");
    await d.login("adopter1@aar.local", "người nhận nuôi Phạm Thu Hà");
    await d.click(page.getByRole("link", { name: "Đơn của tôi" }).first(), 1800);
    await d.say("Người nộp theo dõi kết quả ở mục Đơn của tôi");
    await d.pause(1800);
    for (const name of ["Mướp", "Vàng"]) {
      const item = page.locator(".my-applications__item", { hasText: name }).first();
      await d.say(name === "Mướp" ? "Đơn nhận nuôi Mướp bị từ chối, có ghi lý do"
        : result.winner === "Phạm Thu Hà" ? "Đơn nhận nuôi Vàng đã được duyệt, có ngày hẹn bàn giao"
        : "Đơn nhận nuôi Vàng đã tự đóng vì bé có đơn khác được duyệt");
      await d.highlight(item, 3400);
    }
    await d.card("Hết UC-10", "Xét duyệt đơn",
      "Thẩm định và từ chối đơn, cảnh báo lịch sử người nộp, hai nhân viên duyệt cùng lúc chỉ một người thành công", 3800);
  } finally {
    await d.close();
  }
}

try {
  await partA();
  await partB();
  await partC();
  console.log("WINNER:", result.winner);
} catch (e) {
  console.error("LỖI:", e.message.split("\n")[0]);
  process.exitCode = 1;
} finally {
  await browser.close();
}
