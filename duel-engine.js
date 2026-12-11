// Duel Masters 3D Battle - basic duel engine
export function createDuelGame(cardDatabase) {
  let serial = 0;
  const makeDeck = () => {
    const deck = [];
    for (const card of cardDatabase) {
      for (let i = 0; i < 4; i++) deck.push({ ...card, instanceId: ++serial });
    }
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    return deck;
  };
  const makePlayer = (name) => {
    const deck = makeDeck();
    const player = { name, deck, hand: [], shields: [], mana: [], field: [], graveyard: [], manaCharged: false };
    for (let i = 0; i < 5; i++) player.hand.push(deck.pop());
    for (let i = 0; i < 5; i++) player.shields.push(deck.pop());
    return player;
  };
  const state = {
    players: [makePlayer("あなた"), makePlayer("CPU")],
    activePlayer: 0, turn: 1, phase: "main", winner: null, log: ["対戦開始！あなたの先攻です。"]
  };
  const current = () => state.players[state.activePlayer];
  const opponent = () => state.players[1 - state.activePlayer];
  const note = (message) => { state.log.unshift(message); state.log = state.log.slice(0, 5); };
  function draw(player) {
    if (!player.deck.length) {
      state.winner = player === state.players[0] ? 1 : 0;
      note(player.name + "の山札がなくなりました。");
      return false;
    }
    player.hand.push(player.deck.pop());
    return true;
  }
  function startTurn(index, shouldDraw) {
    const p = state.players[index];
    p.mana.forEach(card => card.tapped = false);
    p.manaCharged = false;
    state.activePlayer = index;
    state.phase = "main";
    if (shouldDraw) draw(p);
    note(p.name + "のターン");
  }
  function charge(instanceId) {
    if (state.winner !== null || state.activePlayer !== 0) return { ok:false, message:"あなたのターンではありません。" };
    const p = current();
    if (p.manaCharged) return { ok:false, message:"マナチャージは1ターンに1回です。" };
    const index = p.hand.findIndex(c => c.instanceId === instanceId);
    if (index < 0) return { ok:false, message:"手札にカードがありません。" };
    const [card] = p.hand.splice(index, 1);
    card.tapped = false;
    p.mana.push(card);
    p.manaCharged = true;
    note(card.name + "をマナに置きました。");
    return { ok:true };
  }
  function summon(instanceId) {
    if (state.winner !== null || state.activePlayer !== 0) return { ok:false, message:"あなたのターンではありません。" };
    const p = current();
    const index = p.hand.findIndex(c => c.instanceId === instanceId);
    if (index < 0) return { ok:false, message:"手札にカードがありません。" };
    const card = p.hand[index];
    if (card.type !== "クリーチャー" && card.type !== "進化クリーチャー") {
      return { ok:false, message:"このカードは呪文です。呪文効果は次の段階で実装します。今はマナチャージに使えます。" };
    }
    const ready = p.mana.filter(c => !c.tapped);
    if (ready.length < card.cost) return { ok:false, message:"マナが足りません。（必要：" + card.cost + "）" };
    let paid = 0;
    for (const mana of p.mana) {
      if (!mana.tapped && paid < card.cost) { mana.tapped = true; paid++; }
    }
    p.hand.splice(index, 1);
    card.summoningSick = true;
    p.field.push(card);
    note(card.name + "を召喚しました。");
    return { ok:true };
  }
  function cpuTurn() {
    if (state.winner !== null) return;
    const p = current();
    if (p.hand.length && !p.manaCharged) {
      const [card] = p.hand.splice(0, 1);
      p.mana.push(card);
      p.manaCharged = true;
      note("CPUがマナチャージしました。");
    }
    let played = true;
    while (played && state.winner === null) {
      played = false;
      const ready = p.mana.filter(c => !c.tapped).length;
      const index = p.hand.findIndex(c =>
        (c.type === "クリーチャー" || c.type === "進化クリーチャー") && c.cost <= ready
      );
      if (index >= 0) {
        const card = p.hand.splice(index, 1)[0];
        let paid = 0;
        for (const mana of p.mana) if (!mana.tapped && paid < card.cost) { mana.tapped = true; paid++; }
        card.summoningSick = true;
        p.field.push(card);
        note("CPUが" + card.name + "を召喚しました。");
        played = true;
      }
    }
  }
  function endPlayerTurn() {
    if (state.winner !== null || state.activePlayer !== 0) return;
    state.players[0].field.forEach(c => c.summoningSick = false);
    startTurn(1, true);
    if (state.winner !== null) return;
    cpuTurn();
    if (state.winner !== null) return;
    state.players[1].field.forEach(c => c.summoningSick = false);
    startTurn(0, true);
  }
  return { state, charge, summon, endPlayerTurn, draw };
}
