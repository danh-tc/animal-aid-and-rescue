// Hàm dùng chung để quay video demo bằng Playwright.
import { chromium } from "playwright";
export { chromium };

export const BASE = "http://localhost:3000";
const W = 1440, H = 900;

const OVERLAY = () => {
  const mount = () => {
    if (document.getElementById("__d_cap")) return;
    const st = document.createElement("style");
    st.textContent = `
      nextjs-portal{display:none!important}
      .__d_layer{position:fixed;inset:0;margin:0;padding:0;border:0;background:transparent;width:100vw;height:100vh;
        max-width:none;max-height:none;overflow:visible;pointer-events:none}
      #__d_cursor{position:fixed;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;
        background:rgba(239,68,68,.3);border:2px solid #ef4444;transition:transform .1s}
      #__d_cursor.down{transform:scale(.6)}
      #__d_cap{position:fixed;bottom:26px;left:50%;transform:translateX(-50%);max-width:62%;
        background:rgba(15,23,42,.94);color:#fff;font:600 21px/1.45 system-ui,"Segoe UI",sans-serif;
        padding:12px 24px 13px;border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.3);text-align:center}
      #__d_cap:empty{display:none}
      #__d_cap.top{bottom:auto;top:18px}
      #__d_dd{position:fixed;background:#fff;border:1px solid #cbd5e1;border-radius:10px;box-shadow:0 12px 32px rgba(15,23,42,.25);
        padding:4px;font:15px/1.3 system-ui,"Segoe UI",sans-serif;color:#0f172a;display:none}
      #__d_dd.on{display:block}
      #__d_dd div{padding:8px 12px;border-radius:6px;white-space:nowrap}
      #__d_dd div.cur{background:#e2e8f0}
      #__d_dd div.pick{background:#0f766e;color:#fff}
      #__d_cap .p{display:block;font:700 13px/1.2 system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;
        color:#5eead4;margin-bottom:4px}
      #__d_cap .s{display:block;font-weight:400;font-size:16px;opacity:.85;margin-top:3px}
      #__d_card{position:fixed;inset:0;display:none;align-items:center;justify-content:center;
        background:rgba(15,23,42,.9);color:#fff;font-family:system-ui,"Segoe UI",sans-serif;text-align:center}
      #__d_card.on{display:flex}
      #__d_card .k{font:700 18px/1 system-ui;letter-spacing:.08em;color:#5eead4;text-transform:uppercase}
      #__d_card .t{font:700 44px/1.25 system-ui;margin:14px 0 10px}
      #__d_card .s{font:400 22px/1.5 system-ui;opacity:.85;max-width:900px}
      .__d_hl{outline:3px solid #f59e0b!important;outline-offset:3px!important;border-radius:8px;
        box-shadow:0 0 0 8px rgba(245,158,11,.25)!important;transition:outline-color .2s}`;
    document.head.appendChild(st);
    // Lớp phủ là popover để nằm trên cả hộp thoại showModal.
    const layer = document.createElement("div");
    layer.className = "__d_layer"; layer.id = "__d_layer";
    layer.setAttribute("popover", "manual");
    layer.innerHTML = `<div id="__d_card"></div><div id="__d_dd"></div><div id="__d_cap"></div><div id="__d_cursor"></div>`;
    document.body.appendChild(layer);
    const raise = () => { try { layer.hidePopover(); } catch {} try { layer.showPopover(); } catch {} };
    raise();
    new MutationObserver((ms) => {
      if (ms.some((m) => m.target instanceof HTMLDialogElement && m.attributeName === "open")) raise();
    }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ["open"] });
    const cap = document.getElementById("__d_cap");
    cap.innerHTML = sessionStorage.getItem("__d_cap") ?? "";
    // Hộp thoại cao chạm đáy màn hình thì đưa phụ đề lên trên.
    setInterval(() => {
      const dlg = document.querySelector("dialog[open] .dialog__panel");
      const low = dlg ? dlg.getBoundingClientRect().bottom > innerHeight - 140 : false;
      cap.classList.toggle("top", low);
    }, 150);
    const c = document.getElementById("__d_cursor");
    const pos = sessionStorage.getItem("__d_pos");
    if (pos) { const [x, y] = pos.split(","); c.style.left = x + "px"; c.style.top = y + "px"; }
    addEventListener("mousemove", (e) => { c.style.left = e.clientX + "px"; c.style.top = e.clientY + "px";
      sessionStorage.setItem("__d_pos", e.clientX + "," + e.clientY); }, true);
    addEventListener("mousedown", () => c.classList.add("down"), true);
    addEventListener("mouseup", () => c.classList.remove("down"), true);
  };
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", mount); else mount();
};

export async function startDemo({ out, geolocation, width = W, height = H, browser: shared } = {}) {
  const browser = shared ?? await chromium.launch({ channel: "msedge" });
  const ctx = await browser.newContext({
    viewport: { width, height },
    recordVideo: { dir: out, size: { width, height } },
    locale: "vi-VN",
    colorScheme: "light",
    ...(geolocation ? { geolocation, permissions: ["geolocation"] } : {}),
  });
  await ctx.addInitScript(OVERLAY);
  const page = await ctx.newPage();
  const d = new Demo(page);
  d.close = async () => {
    const v = page.video();
    await ctx.close();
    if (!shared) await browser.close();
    return v ? await v.path() : null;
  };
  return d;
}

class Demo {
  constructor(page) { this.page = page; this.uc = ""; this.total = 0; this.step = 0; }

  pause(ms = 1200) { return this.page.waitForTimeout(ms); }

  async go(url) {
    await this.page.goto(BASE + url);
    await this.page.waitForLoadState("networkidle");
    await this.pause(700);
  }

  async ensureOverlay() {
    await this.page.waitForFunction(() => !!document.getElementById("__d_cap"));
  }

  /** Phụ đề ở góc trên. */
  async say(text, sub = "") {
    await this.ensureOverlay();
    const prog = this.step ? `${this.uc}, bước ${this.step}/${this.total}` : this.uc;
    const html = `<span class="p">${prog}</span>${text}${sub ? `<span class="s">${sub}</span>` : ""}`;
    await this.page.evaluate((h) => {
      sessionStorage.setItem("__d_cap", h);
      document.getElementById("__d_cap").innerHTML = h;
    }, html);
  }

  /** Khung tiêu đề toàn màn hình. */
  async card(kicker, title, sub = "", ms = 2600) {
    await this.ensureOverlay();
    await this.page.evaluate(([k, t, s]) => {
      const el = document.getElementById("__d_card");
      el.innerHTML = `<div><div class="k">${k}</div><div class="t">${t}</div>${s ? `<div class="s">${s}</div>` : ""}</div>`;
      el.classList.add("on");
    }, [kicker, title, sub]);
    await this.pause(ms);
    await this.page.evaluate(() => document.getElementById("__d_card").classList.remove("on"));
    await this.pause(300);
  }

  async stepCard(n, title, sub = "") {
    this.step = n;
    await this.card(`${this.uc}, bước ${n}/${this.total}`, title, sub, 2400);
  }

  async moveTo(locator) {
    const l = locator.first();
    await l.scrollIntoViewIfNeeded();
    const b = await l.boundingBox();
    if (b) await this.page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 18 });
    return l;
  }

  /** Tô viền một phần tử để người xem chú ý. */
  async highlight(locator, ms = 1800) {
    const l = await this.moveTo(locator);
    await l.evaluate((e) => e.classList.add("__d_hl"));
    await this.pause(ms);
    await l.evaluate((e) => e.classList.remove("__d_hl")).catch(() => {});
  }

  async click(locator, wait = 900) {
    const l = await this.moveTo(locator);
    await l.evaluate((e) => e.classList.add("__d_hl")).catch(() => {});
    await this.pause(550);
    await l.evaluate((e) => e.classList.remove("__d_hl")).catch(() => {});
    await l.click();
    await this.pause(wait);
  }

  async type(locator, text) {
    await this.click(locator, 150);
    await locator.first().fill("");
    await locator.first().pressSequentially(text, { delay: 32 });
    await this.pause(250);
  }

  /** Chọn trong ô select, vẽ danh sách giả vì video không quay được danh sách gốc của trình duyệt. */
  async select(locator, label) {
    const l = await this.moveTo(locator);
    await this.pause(350);
    const target = await l.evaluate((sel, want) => {
      const opts = [...sel.options].map((o) => o.text);
      const idx = typeof want === "number" ? want : opts.indexOf(want);
      const r = sel.getBoundingClientRect();
      const dd = document.getElementById("__d_dd");
      dd.innerHTML = opts.map((t, i) => `<div data-i="${i}"${i === sel.selectedIndex ? ' class="cur"' : ""}>${t}</div>`).join("");
      dd.style.left = r.left + "px";
      dd.style.minWidth = r.width + "px";
      const below = r.bottom + 4 + opts.length * 36 < innerHeight;
      dd.style.top = below ? r.bottom + 4 + "px" : "";
      dd.style.bottom = below ? "" : innerHeight - r.top + 4 + "px";
      dd.classList.add("on");
      const o = dd.querySelector(`[data-i="${idx}"]`).getBoundingClientRect();
      return { idx, x: o.left + Math.min(o.width / 2, 90), y: o.top + o.height / 2 };
    }, label);
    await this.page.evaluate(() => { const c = document.getElementById("__d_cursor"); c.classList.add("down");
      setTimeout(() => c.classList.remove("down"), 150); });
    await this.pause(700);
    await this.page.mouse.move(target.x, target.y, { steps: 16 });
    await this.page.evaluate((i) => {
      const dd = document.getElementById("__d_dd");
      dd.querySelectorAll("div").forEach((d) => d.classList.remove("cur"));
      dd.querySelector(`[data-i="${i}"]`).classList.add("pick");
    }, target.idx);
    await this.pause(650);
    await this.page.evaluate(() => document.getElementById("__d_dd").classList.remove("on"));
    await l.selectOption({ index: target.idx });
    await this.pause(700);
  }

  field(label, scope) { return (scope ?? this.page).getByLabel(label, { exact: false }); }
  btn(name, scope) { return (scope ?? this.page).getByRole("button", { name, exact: true }); }
  dialog() { return this.page.locator("dialog[open] form.dialog__panel"); }

  async login(email, who) {
    await this.page.evaluate(() => {
      localStorage.clear();
      document.cookie.split(";").forEach((c) => {
        document.cookie = c.split("=")[0].trim() + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/";
      });
    });
    await this.go("/login");
    await this.say(`Đăng nhập bằng tài khoản ${who}`, email);
    await this.type(this.field("Email"), email);
    await this.type(this.page.locator("input[type=password]"), "Password@123");
    await this.click(this.btn("Đăng nhập"), 300);
    await this.page.waitForURL(/\/(staff|admin|me|$)/);
    await this.page.waitForLoadState("networkidle");
    await this.pause(1200);
  }
}
