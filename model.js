const people = [
  "Анна Белова",
  "Илья Миронов",
  "Олег Соколов",
  "Юлия Ким",
  "Павел Орлов",
  "Мария Волкова",
  "Иван Смирнов",
  "Нина Лебедева",
];
const teams = [
  "Разработка",
  "Дизайн",
  "Маркетинг",
  "Продажи",
  "Операции",
  "Аналитика",
];
const flags = [
  "В порядке",
  "Нет активности",
  "Владелец уволен",
  "Дубликат",
  "Без владельца",
  "На отключении",
  "Отключено",
];
function seed() {
  const risks = [
    [
      "Figma",
      24000,
      2,
      1,
      1,
      "Отдельное пространство Design Lab. Все 12 редакторов не заходили 64 дня. Основная команда работает в другом пространстве.",
    ],
    [
      "DigitalOcean",
      18500,
      5,
      0,
      2,
      "Максим Петров уволился. На его аккаунте остался тестовый кластер. Проверьте трафик и резервные копии перед отключением.",
    ],
    [
      "Slack",
      12600,
      8,
      3,
      3,
      "Отдел продаж перешёл в общий корпоративный чат. Осталась отдельная подписка на 18 мест. Проверьте архив переписки.",
    ],
    [
      "ChatGPT",
      9600,
      1,
      2,
      1,
      "Четыре лицензии команды контента без входов 48 дней. Проверьте, планирует ли команда вернуться к работе.",
    ],
    [
      "Miro",
      7200,
      12,
      1,
      3,
      "Второе пространство для тех же пользователей. Сверьте доски с основным аккаунтом.",
    ],
    [
      "NordVPN",
      4500,
      15,
      4,
      2,
      "Елена Громова уволилась. Проверьте, кому ещё нужен доступ к аккаунту.",
    ],
    [
      "Dropbox",
      3600,
      21,
      5,
      1,
      "Не было обращений к файлам 92 дня. Перед отменой проверьте архив.",
    ],
    ["ProxyLine", 6800, 3, 0, 4],
    ["Hetzner", 11400, 6, 0, 4],
    ["Typeform", 2900, 19, 2, 4],
    ["Loom", 1800, 26, 3, 4],
  ];
  const rest =
    "GitHub Vercel Notion Linear Zoom Sentry AWS Grafana Webflow Amplitude HubSpot Mailchimp Intercom Airtable Postman JetBrains Docker GitLab Bitbucket Jira Confluence Canva Adobe Framer Cloudflare MongoDB Redis Datadog OpenAI Stripe Twilio Mixpanel Segment Zapier Make Salesforce Zendesk Calendly Asana Trello Tilda Unisender Ahrefs Semrush Hotjar Readymag Render Railway Supabase".split(
      " ",
    );
  return {
    log: [],
    items: risks
      .concat(
        rest.map((n, i) => [
          n,
          1200 + ((i * 73) % 220) * 100,
          1 + ((i * 13) % 30),
          i % 6,
          0,
        ]),
      )
      .map(([name, cost, days, team, state, note], id) => {
        let d = new Date();
        d.setDate(d.getDate() + days);
        return {
          id,
          name,
          cost,
          team: teams[team],
          state,
          note: note || "",
          date: d.toLocaleDateString("sv-SE"),
          owner:
            state === 4
              ? ""
              : state === 2
                ? id === 1
                  ? "Максим Петров"
                  : "Елена Громова"
                : people[id % 8],
        };
      }),
  };
}
const risk = (x) => x.state >= 1 && x.state <= 3;
const sum = (list) => list.reduce((v, x) => v + x.cost, 0);
function totals(items) {
  const active = items.filter((x) => x.state !== 6);
  return {
    active,
    spend: sum(active),
    potential: sum(items.filter((x) => risk(x) || x.state === 5)),
    saved: sum(items.filter((x) => x.state === 6)),
  };
}
if (typeof module !== "undefined") module.exports = { seed, totals };
