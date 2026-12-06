(() => {
  const tg = window.Telegram?.WebApp;
  try { tg?.ready(); tg?.expand(); } catch (_) {}
  const $ = id => document.getElementById(id);
  const items = [
    {id:"leaf",name:"Изумрудный лист",emoji:"🍃",tier:1},
    {id:"coin",name:"Клубная монета",emoji:"🪙",tier:1},
    {id:"clover",name:"Золотой клевер",emoji:"🍀",tier:1},
    {id:"gem",name:"Лесной кристалл",emoji:"💎",tier:2},
    {id:"crown",name:"Корона BushUP",emoji:"👑",tier:3},
    {id:"fox",name:"Изумрудная лиса",emoji:"🦊",tier:2},
    {id:"star",name:"Звезда клуба",emoji:"🌟",tier:2},
    {id:"shield",name:"Щит хранителя",emoji:"🛡️",tier:2},
    {id:"chest",name:"Золотой сундук",emoji:"🧰",tier:3},
    {id:"owl",name:"Ночная сова",emoji:"🦉",tier:1},
    {id:"flower",name:"Золотой цветок",emoji:"🌼",tier:1},
    {id:"trophy",name:"Трофей клуба",emoji:"🏆",tier:3}
  ];
  // Fixed, visible reward sequence: no paid boxes or stake-based randomness.
  const rewardOrder = ["leaf","coin","clover","owl","flower","fox","gem","star","shield","crown","chest","trophy"];
  let owned = [];
  let openCount = 0;
  let points = 0;
  let busy = false;
  const toast = $("toast");
  const findItem = id => items.find(x => x.id === id);
  function notify(s) { toast.textContent=s; toast.classList.add("show"); setTimeout(()=>toast.classList.remove("show"),2200); }
  function updateStats() {
    $("itemCount").textContent = `${owned.length} / ${items.length}`;
    $("points").textContent = points;
    $("level").textContent = 1 + Math.floor(points / 100);
  }
  function renderCollection() {
    const host = $("collection");
    if (!owned.length) {
      host.innerHTML = '<div class="empty-state"><span>♧</span><strong>Коллекция ждёт начала</strong><p>Открой бесплатный набор, чтобы получить первый предмет.</p></div>';
      return;
    }
    const counts = {};
    owned.forEach(id => counts[id] = (counts[id] || 0) + 1);
    host.innerHTML = Object.keys(counts).map(id => {
      const item = findItem(id);
      return `<div class="item"><div class="emoji">${item.emoji}</div><strong>${item.name}</strong><small>${counts[id] > 1 ? `x${counts[id]} · ` : ""}${["","Обычный","Редкий","Эпический"][item.tier]}</small></div>`;
    }).join("");
  }
  function addReward(caseType) {
    if (busy) return;
    busy = true;
    const id = rewardOrder[openCount % rewardOrder.length];
    openCount++;
    const item = findItem(id);
    owned.push(id);
    points += item.tier * 10;
    updateStats(); renderCollection();
    notify(`Новый предмет: ${item.emoji} ${item.name}`);
    const btn = document.querySelector(`[data-case="${caseType}"]`);
    const old = btn.textContent;
    btn.textContent = `${item.emoji} ${item.name}`;
    setTimeout(() => { btn.textContent = old; busy = false; }, 1100);
  }
  document.querySelectorAll(".open-case").forEach(btn => btn.addEventListener("click", () => addReward(btn.dataset.case)));
  $("upgradeBtn").addEventListener("click", () => {
    const counts = {};
    owned.forEach(id => counts[id] = (counts[id] || 0) + 1);
    const duplicate = Object.keys(counts).find(id => counts[id] >= 2 && findItem(id).tier < 3);
    if (!duplicate) {
      $("upgradeMessage").textContent = "Пока нет двух одинаковых предметов. Открывай бесплатные наборы — награды выдаются по фиксированной очереди.";
      notify("Нужны два одинаковых предмета для улучшения.");
      return;
    }
    const item = findItem(duplicate);
    owned.splice(owned.indexOf(duplicate), 1);
    owned.splice(owned.indexOf(duplicate), 1);
    const nextTier = item.tier + 1;
    const upgrade = items.find(x => x.tier === nextTier && !owned.includes(x.id)) || items.find(x => x.tier === nextTier);
    owned.push(upgrade.id);
    points += 15;
    updateStats(); renderCollection();
    $("upgradeMessage").textContent = `Улучшено: ${item.name} ×2 → ${upgrade.name}.`;
    notify(`Улучшение завершено: ${upgrade.emoji} ${upgrade.name}`);
  });
  $("allItemsBtn").addEventListener("click", () => {
    $("collection").scrollIntoView({behavior:"smooth",block:"center"});
    notify(`В каталоге ${items.length} виртуальных предметов.`);
  });
  $("menuBtn").addEventListener("click", () => notify("Добро пожаловать в BushUP Collectibles!"));
  $("profileBtn").addEventListener("click", () => notify(`Уровень ${$("level").textContent} · ${owned.length} предметов`));
  document.querySelectorAll(".nav").forEach(btn => btn.addEventListener("click", () => {
    document.querySelectorAll(".nav").forEach(n => n.classList.toggle("active", n === btn));
    const tab = btn.dataset.tab;
    if (tab === "Наборы") document.querySelector(".cases").scrollIntoView({behavior:"smooth",block:"center"});
    else if (tab === "Коллекция") $("collection").scrollIntoView({behavior:"smooth",block:"center"});
    else if (tab !== "Главная") notify(`${tab}: раздел демоверсии`);
  }));
  updateStats(); renderCollection();
})();
