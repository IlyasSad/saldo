const assert = require("node:assert/strict");
const { seed, totals } = require("./model.js");
const { items } = seed();
function check(spend, potential, saved) {
  const t = totals(items);
  assert.deepEqual([t.spend, t.potential, t.saved], [spend, potential, saved]);
}
assert.equal(items.length, 60);
assert.equal(items.filter((x) => x.state === 4).length, 4);
check(826500, 80000, 0);
items[0].state = 5;
check(826500, 80000, 0);
items[0].state = 6;
check(802500, 56000, 24000);
items[1].state = 0;
check(802500, 37500, 24000);
items.find((x) => x.state === 4).state = 0;
check(802500, 37500, 24000);
console.log("Расчёты проверены");
const brands = require("node:vm").runInNewContext(
  require("node:fs").readFileSync(__dirname + "/brands.js", "utf8") +
    ";brands",
);
for (const x of items)
  assert.match(
    brands[x.name.toLowerCase()],
    /^data:image\/(svg\+xml|png);base64,/,
  );
