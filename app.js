const $ = (s) => document.querySelector(s),
  modal = $("dialog");
const key = "saldo.v1";
let data = JSON.parse(localStorage.getItem(key)) || seed(),
  page = 0,
  filter = 0,
  q = "",
  order = "cost";
const rub = (n) => n.toLocaleString("ru-RU") + " ₽";
const date = (s) =>
  new Date(s + "T12:00")
    .toLocaleDateString("ru", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })
    .replace(" г.", "");
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
const svg = {
  grid: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  stack: "M2 7l10-5 10 5-10 5z M2 12l10 5 10-5 M2 17l10 5 10-5",
  clock: "M3 11a9 9 0 1 1 2 7 M3 5v6h6 M12 7v5l4 2",
  plus: "M12 5v14 M5 12h14",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0 M15 15l6 6",
  close: "M6 6l12 12M18 6L6 18",
  wallet: "M21 8H5a2 2 0 0 1 0-4h13v4M3 6v12q0 2 2 2h16z M21 12h-6v4h6",
  check: "M9 12l2 2 5-5 M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0",
  bolt: "M14 2L4 14h7l-1 8 10-12h-7z",
  sort: "M8 20V4L4 8 M16 4v16l4-4",
  edit: "M4 16L17 3l4 4L8 20l-5 1z M14 6l4 4",
  users:
    "M15 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M3 21v-2a6 6 0 0 1 6-5h4a6 6 0 0 1 6 5v2",
};
function icon(i) {
  return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${svg[i]}"/></svg>`;
}
function logo(x) {
  const name = x.name.trim().toLowerCase().replace(/[ \-]/g, "");
  if (Object.hasOwn(brands, name))
    return `<img class="brandIcon" src="${brands[name]}" alt="" width="36" height="36">`;
  return `<span class="tile" aria-hidden="true">${icon("stack")}</span>`;
}
function go(p, f = 0) {
  page = p;
  filter = f;
  q = "";
  order = "cost";
  render();
}
const names = ["Обзор", "Подписки", "История"];
function render() {
  $("nav").innerHTML = names
    .map(
      (n, i) =>
        `<button class="${i === page ? "active" : ""}" onclick="go(${i})">${icon(["grid", "stack", "clock"][i])}${n}</button>`,
    )
    .join("");
  const { active, spend, potential, saved } = totals(data.items);
  const wave = Array.from(
    { length: 19 },
    (_, i) =>
      `<path d="M0 ${142 + i * 4} C90 ${95 + i * 5} 103 ${205 - i * 8} 215 ${10 + i * 4}"/>`,
  ).join("");
  $("main").innerHTML =
    `<section><div><h1>${["Обзор расходов", "Все подписки", "История решений"][page]}</h1><p>${["ООО «Вектор» · 80 сотрудников", "Ежемесячные расходы и ответственные", "Изменения в этом браузере"][page]}</p></div><div class="actions">${page === 1 ? `<button onclick="leave()">${icon("users")}Увольнение</button>` : ""}${page !== 2 ? `<button class="primary" onclick="edit()">${icon("plus")}Добавить подписку</button>` : ""}</div></section>
 ${
   page === 0
     ? `<div class="cards">
 <article><label>${icon("wallet")}Расходы в месяц</label><strong>${rub(spend)}</strong><small>${active.length} активных из ${data.items.length} подписок</small></article>
 <article class="blue"><svg viewBox="0 0 200 160" fill="none" stroke="#90d5ff" stroke-width="1">${wave}</svg><label>${icon("bolt")}Возможная экономия</label><strong>${rub(potential)}</strong><small>${rub(potential * 12)} в год при отмене</small></article>
 <article><label>${icon("check")}Сэкономлено в месяц</label><strong>${rub(saved)}</strong><small>Отключено подписок · ${data.items.length - active.length}</small></article></div>`
     : ""
 }
 ${page === 2 ? historyList() : `<div class="panel">${page === 0 ? "<h2>Требуют внимания</h2>" : ""}<div class="tools"><div id="tabs"></div><div class="search">${icon("search")}<input type="search" aria-label="Поиск" placeholder="Поиск" value="${esc(q)}" oninput="q=this.value;rows()"></div></div><div id="list"></div></div>`}`;
  if (page !== 2) rows();
}
function badge(x) {
  return `<span class="badge s${x.state}">${flags[x.state]}</span>`;
}
function rows() {
  const tests = page
    ? [() => true, (x) => x.state !== 6, (x) => x.state === 6]
    : [risk, (x) => x.state === 4, (x) => x.state === 5];
  $("#tabs").innerHTML = (
    page
      ? ["Все", "Активные", "Отключённые"]
      : ["Можно отключить", "Без владельца", "На отключении"]
  )
    .map(
      (n, i) =>
        `<button class="${filter === i ? "on" : ""}" onclick="go(page,${i})">${n} <b>${data.items.filter(tests[i]).length}</b></button>`,
    )
    .join("");
  let list = data.items
    .filter(tests[filter])
    .filter((x) =>
      [x.name, x.owner, x.team, flags[x.state]]
        .join(" ")
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
    );
  list.sort((a, b) =>
    order === "cost" ? b.cost - a.cost : a.date.localeCompare(b.date),
  );
  $("#list").innerHTML = list.length
    ? `<div class="row heading"><span>Сервис</span><span>Причина${page ? " / статус" : ""}</span><span>Владелец</span><button onclick="order='date';rows()">Списание ${icon("sort")}</button><button onclick="order='cost';rows()">В месяц ${icon("sort")}</button><span></span></div>` +
      list
        .map(
          (x) =>
            `<button class="row entry" onclick="detail(${x.id})"><b>${logo(x)}${esc(x.name)}</b><span>${badge(x)}</span><span class="owner">${esc(x.owner || "—")}</span><span class="when">${x.state === 6 ? "—" : date(x.date)}</span><b>${rub(x.cost)}</b><span class="inspect">Открыть</span></button>`,
        )
        .join("")
    : '<p class="empty">' +
      (q ? "По этому запросу ничего не найдено" : "Здесь пока нет подписок") +
      "</p>";
}
function historyList() {
  return (
    '<div class="panel">' +
    (data.log
      .map(
        (l) =>
          `<div class="log"><small>${l.time}</small><b>${esc(l.name)}</b><span>${esc(l.msg)}</span><b>${rub(l.cost)} / мес.</b></div>`,
      )
      .join("") ||
      '<p class="empty">Здесь появятся добавленные подписки и ваши решения.</p>') +
    "</div>"
  );
}
function show(html) {
  modal.innerHTML =
    `<button aria-label="Закрыть" class="close" onclick="modal.close()">${icon("close")}</button>` +
    html;
  modal.showModal();
  modal.scrollTop = 0;
}
function save(msg) {
  localStorage.setItem(key, JSON.stringify(data));
  modal.close();
  render();
  const toast = $("[role=status]");
  toast.textContent = msg;
  clearTimeout(window.timer);
  window.timer = setTimeout(() => (toast.textContent = ""), 2600);
}
function log(x, msg) {
  data.log.unshift({
    name: x.name,
    cost: x.cost,
    msg,
    time: new Date().toLocaleString("ru"),
  });
}
function detail(id) {
  let x = data.items[id],
    s = x.state;
  show(`<h2>${logo(x)}${esc(x.name)}</h2>${badge(x)}
 <strong>${rub(x.cost)} <small>/ месяц</small></strong>
 <p>${rub(x.cost * 12)} в год</p>
 <dl><dt>Отдел</dt><dd>${esc(x.team)}</dd><dt>Владелец</dt><dd>${esc(x.owner || "Не назначен")}</dd><dt>Списание</dt><dd>${s === 6 ? "—" : date(x.date)}</dd></dl>
 ${x.note ? `<p class="note">${esc(x.note)}</p>` : ""}
 ${
   s === 6
     ? "<p>Отмена подтверждена. Сумма исключена из расходов.</p>"
     : s === 5
       ? `<p>Отключите продление у поставщика. Пока вы не подтвердите отмену, сумма останется в расходах.</p><button class="primary" onclick="change(${id},6)">Подтвердить отмену у поставщика</button><button onclick="change(${id},${x.prev})">Вернуть из очереди</button>`
       : `
 ${s === 4 || s === 2 ? "<p>Уточните назначение платежа и выберите действующего владельца.</p>" : ""}
 <button class="${s === 4 || s === 2 ? "primary" : ""}" onclick="edit(${id})">${icon("edit")}${s === 4 || s === 2 ? "Назначить владельца" : "Изменить подписку"}</button>
 ${s !== 4 ? `<button class="primary" onclick="change(${id},5)">Поставить на отключение</button>` : ""}
 ${risk(x) && s !== 2 ? `<button onclick="change(${id},0)">Оставить подписку</button>` : ""}`
 }`);
}
function change(id, s) {
  let x = data.items[id],
    msg =
      x.state === 5 && s !== 6
        ? "Возвращено из очереди"
        : s === 6
          ? "Отмена подтверждена"
          : s === 5
            ? "В очереди на отключение"
            : "Решено оставить";
  if (s === 5) x.prev = x.state;
  if (s === 0) x.note = "";
  if (s !== 5) delete x.prev;
  x.state = s;
  log(x, msg);
  save(msg);
}
function edit(id) {
  const x = data.items[id],
    today = new Date().toLocaleDateString("sv-SE");
  show(`<h2>${x ? "Изменить подписку" : "Новая подписка"}</h2><form>
 <label>Сервис<input name="service" required pattern=".*\\S.*" maxlength="40" value="${esc(x?.name || "")}"></label>
 <div class="pair"><label>Рублей в месяц<input type="number" required min="1" max="9999999" name="cost" value="${x?.cost || ""}"></label>
 <label>Дата списания<input required type="date" name="date" value="${x?.date || today}"></label></div>
 <label>Отдел<select name="team">${teams.map((t) => `<option ${t === x?.team ? "selected" : ""}>${t}</option>`).join("")}</select></label>
 <label>Владелец<input name="owner" list="staff" maxlength="38" placeholder="Можно указать позже" value="${esc(x && x.state !== 2 ? x.owner : "")}"></label>
 <datalist id="staff">${people
   .filter((p) => !data.left?.includes(p))
   .map((p) => `<option>${p}</option>`)
   .join("")}</datalist>
 <label>Причина проверки<select name="reason"><option value="0">Нет</option><option value="1" ${x?.state === 1 ? "selected" : ""}>Нет активности</option><option value="3" ${x?.state === 3 ? "selected" : ""}>Дубликат</option></select></label>
 <label>Комментарий<textarea name="note" maxlength="500">${esc(x?.note || "")}</textarea></label>
 <p id="error"></p><button class="primary">Сохранить</button></form>`);
  $("form").onsubmit = (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target)),
      owner = f.owner.trim();
    if (
      ["Максим Петров", "Елена Громова", ...(data.left || [])].some(
        (n) => n.toLowerCase() === owner.toLowerCase(),
      )
    )
      return ($("#error").textContent = "Этот сотрудник уволен");
    const item = x || { id: data.items.length };
    const state = !owner ? 4 : +f.reason;
    if (!owner && +f.reason)
      return ($("#error").textContent =
        "Для проверки активности или дубликата укажите владельца");
    const msg = x
      ? x.owner !== owner
        ? "Владелец: " + (x.owner || "—") + " → " + (owner || "—")
        : "Изменены данные"
      : "Добавлена подписка";
    Object.assign(item, {
      owner,
      name: f.service.trim(),
      date: f.date,
      cost: +f.cost,
      team: f.team,
      note: f.note.trim(),
      state,
    });
    if (!x) {
      data.items.push(item);
      page = 1;
      filter = 0;
      q = item.name;
    }
    log(item, msg);
    save(msg);
  };
}
function leave() {
  const staff = [
    ...new Set(
      data.items
        .filter(
          (x) =>
            x.owner &&
            ![2, 6].includes(x.state) &&
            !(x.state === 5 && x.prev === 2),
        )
        .map((x) => x.owner),
    ),
  ];
  if (!staff.length) return show("<h2>Нет действующих владельцев</h2>");
  show(
    `<h2>Увольнение</h2><p>Подписки сотрудника попадут на проверку. Списания продолжатся до подтверждения отмены.</p><select id="person" aria-label="Сотрудник">${staff.map((n) => `<option>${esc(n)}</option>`).join("")}</select><p class="note"></p><button class="primary" id="fire">Отметить увольнение</button>`,
  );
  const affected = () =>
    data.items.filter((x) => x.owner === $("#person").value && x.state !== 6);
  $("#person").onchange = () =>
    ($(".note").textContent =
      affected()
        .map((x) => x.name)
        .join(", ") +
      " · " +
      rub(sum(affected())) +
      " / мес.");
  $("#person").onchange();
  $("#fire").onclick = () => {
    (data.left ??= []).push($("#person").value);
    for (const x of affected()) {
      if (x.state === 5) x.prev = 2;
      else x.state = 2;
      log(x, "Увольнение: " + x.owner);
    }
    page = filter = 0;
    q = "";
    save("Подписки отмечены для проверки");
  };
}
$("#demo").onclick = () =>
  show(
    `<h2>Деморежим</h2><p>Компания и платежи вымышлены. Изменения видны только в этом браузере. Сервис не отменяет подписки у поставщика.</p><p class="note">Возможная экономия включает кандидатов и очередь на отключение. Годовая оценка равна 12 месячным платежам. Сброс удалит все ваши изменения.</p><button onclick="data=seed();go(0);save('Исходные данные восстановлены')">Сбросить демоданные</button>`,
  );
modal.addEventListener("click", (e) => {
  const r = modal.getBoundingClientRect();
  if (
    e.target === modal &&
    (e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom)
  )
    modal.close();
});
render();
