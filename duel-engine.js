// Duel Masters 3D Battle - duel engine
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
  const makePlayer = name => {
    const deck = makeDeck();
    const player = { name, deck, hand: [], shields: [], mana: [], field: [], graveyard: [], manaCharged: false };
    for (let i = 0; i < 5; i++) player.hand.push(deck.pop());
    for (let i = 0; i < 5; i++) player.shields.push(deck.pop());
    return player;
  };
  const state = { players: [makePlayer("あなた"), makePlayer("CPU")], activePlayer: 0, turn: 1, phase: "main", winner: null, log: ["対戦開始！あなたの先攻です。"] };
  const current = () => state.players[state.activePlayer];
  const note = message => { state.log.unshift(message); state.log = state.log.slice(0, 8); };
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
    p.field.forEach(card => {
      card.tapped = false;
      card.attacked = false;
    });
    p.manaCharged = false;
    state.activePlayer = index;
    state.phase = "start";
    state.turn++;
    note(p.name + "のターン開始");
    note(p.name + "のマナをアンタップしました。");
    state.phase = "draw";
    if (shouldDraw) draw(p);
    else note("先攻1ターン目のため、ドローを行いません。");
    state.phase = "main";
    note("メインステップです。");
  }
  function advanceToBattle() {
    if (state.winner !== null || state.activePlayer !== 0 || state.phase !== "main") {
      return { ok: false, message: "メインステップではありません。" };
    }
    state.phase = "battle";
    note("攻撃ステップに入りました。");
    return { ok: true };
  }
  function charge(instanceId) {
    if (state.winner !== null || state.activePlayer !== 0 || state.phase !== "main") return { ok:false, message:"あなたのメインフェイズではありません。" };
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
  function sendToGraveyard(player, card) {
    if (!card) return;
    const stack = [...(card.evolutionSources || []), card];
    for (const item of stack) {
      item.tapped = false;
      item.attacked = false;
      item.summoningSick = false;
      delete item.evolutionSources;
      if (!player.graveyard.some(existing => existing.instanceId === item.instanceId)) {
        player.graveyard.push(item);
      }
    }
  }
  function getEvolutionCandidates(instanceId, player = state.players[0]) {
    const card = player.hand.find(c => c.instanceId === instanceId);
    if (!card || !(card.keywords && card.keywords.evolution)) return [];
    const keywords = card.keywords;
    return player.field.filter(source => {
      const colorMatches = !keywords.evolutionColor || source.color === keywords.evolutionColor;
      const requiredRace = card.id === "super-ryu-king-bolshack"
        ? "ドラゴン"
        : keywords.evolutionRace;
      const raceMatches = !requiredRace || String(source.race || "").includes(requiredRace);
      return colorMatches && raceMatches;
    });
  }
  function summon(instanceId, evolutionSourceInstanceId = null) {
    if (state.winner !== null || state.activePlayer !== 0 || state.phase !== "main") return { ok:false, message:"あなたのメインフェイズではありません。" };
    const p = current();
    const index = p.hand.findIndex(c => c.instanceId === instanceId);
    if (index < 0) return { ok:false, message:"手札にカードがありません。" };
    const card = p.hand[index];
    if (card.type !== "クリーチャー" && card.type !== "進化クリーチャー") return { ok:false, message:"このカードは呪文です。今はマナチャージに使えます。" };
    const keywords = card.keywords || {};
    let source = null;
    if (keywords.evolution) {
      source = getEvolutionCandidates(instanceId, p)
        .find(c => c.instanceId === evolutionSourceInstanceId) || null;
      if (!source) return { ok:false, message:"進化元にするクリーチャーを選択してください。" };
    } else if (evolutionSourceInstanceId !== null) {
      return { ok:false, message:"このカードは進化クリーチャーではありません。" };
    }
    const ready = p.mana.filter(c => !c.tapped);
    const costToPay = card.cost;
    if (ready.length < costToPay) return { ok:false, message:"マナが足りません。（必要：" + costToPay + "）" };
    let paid = 0;
    for (const mana of p.mana) if (!mana.tapped && paid < costToPay) { mana.tapped = true; paid++; }
    p.hand.splice(index, 1);
    if (source) {
      p.field = p.field.filter(c => c.instanceId !== source.instanceId);
      card.evolutionSources = [...(source.evolutionSources || []), source];
      note(source.name + "の上に" + card.name + "を進化させました。");
    } else {
      note(card.name + "を召喚しました。");
    }
    card.summoningSick = !keywords.evolution && !keywords.speedAttacker;
    p.field.push(card);
    return { ok:true, evolved:!!source };
  }
  function breakShields(player, attacker, selectedIndices = null) {
    const count = attacker.keywords && attacker.keywords.tBreaker ? 3 : attacker.keywords && attacker.keywords.wBreaker ? 2 : 1;
    const indices = Array.isArray(selectedIndices)
      ? [...new Set(selectedIndices)].filter(i => Number.isInteger(i) && i >= 0 && i < player.shields.length).slice(0, count)
      : Array.from({ length: Math.min(count, player.shields.length) }, (_, i) => i);
    indices.sort((a, b) => b - a);
    const brokenCards = [];
    for (const index of indices) brokenCards.unshift(player.shields.splice(index, 1)[0]);
    note(attacker.name + "がシールドを" + brokenCards.length + "枚ブレイク！");
    return brokenCards;
  }
  function resolveShieldCard(playerIndex, card, useTrigger = false) {
    const player = state.players[playerIndex];
    if (!player || !card) return { ok:false, message:"公開カードが見つかりません。" };
    const canTrigger = !!(card.keywords && card.keywords.sTrigger);
    if (useTrigger && canTrigger) {
      if (String(card.type || "").includes("クリーチャー")) {
        card.summoningSick = false;
        card.attacked = false;
        player.field.push(card);
        note(player.name + "がS・トリガーで" + card.name + "を召喚しました。");
      } else {
        player.graveyard.push(card);
        note(player.name + "がS・トリガーで" + card.name + "を唱えました。");
      }
      return { ok:true, usedTrigger:true };
    }
    player.hand.push(card);
    note(player.name + "が公開した" + card.name + "を手札に加えました。");
    return { ok:true, usedTrigger:false };
  }
  function attack(attackerInstanceId, target = "player", targetInstanceId = null, selectedShieldIndices = null) {
    if (state.winner !== null || state.activePlayer !== 0 || state.phase !== "battle") return { ok:false, message:"攻撃ステップではありません。" };
    const attacker = state.players[0].field.find(c => c.instanceId === attackerInstanceId);
    if (!attacker) return { ok:false, message:"攻撃するクリーチャーを選んでください。" };
    if (attacker.summoningSick) return { ok:false, message:"召喚したターンは攻撃できません。" };
    if (attacker.tapped || attacker.attacked) return { ok:false, message:"このクリーチャーはタップされているか、既に攻撃しています。" };
    attacker.tapped = true;
    attacker.attacked = true;
    if (target === "creature") {
      const defender = state.players[1].field.find(c => c.instanceId === targetInstanceId);
      if (!defender) {
        attacker.tapped = false;
        attacker.attacked = false;
        return { ok:false, message:"攻撃対象のクリーチャーが見つかりません。" };
      }
      if (!defender.tapped) {
        attacker.tapped = false;
        attacker.attacked = false;
        return { ok:false, message:"アンタップされているクリーチャーは攻撃できません。タップされているクリーチャーを選んでください。" };
      }
      const aPower = attacker.power || 0;
      const dPower = defender.power || 0;
      note(attacker.name + "が" + defender.name + "に攻撃！パワーを比較します。");
      if (aPower >= dPower) {
        state.players[1].field = state.players[1].field.filter(c => c.instanceId !== defender.instanceId);
        sendToGraveyard(state.players[1], defender);
      }
      if (dPower >= aPower) {
        state.players[0].field = state.players[0].field.filter(c => c.instanceId !== attacker.instanceId);
        sendToGraveyard(state.players[0], attacker);
      }
      if (aPower === dPower) note("相打ちになりました。");
      return { ok:true };
    }
    const defender = state.players[1];
    const blocker = defender.field.find(c => c.keywords && c.keywords.blocker && !c.tapped);
    if (blocker) {
      blocker.tapped = true;
      note("CPUの" + blocker.name + "がブロック！");
      const aPower = attacker.power || 0, bPower = blocker.power || 0;
      if (aPower >= bPower) { state.players[0].field = state.players[0].field.filter(c => c !== attacker); sendToGraveyard(state.players[0], attacker); }
      if (bPower >= aPower) { defender.field = defender.field.filter(c => c !== blocker); sendToGraveyard(defender, blocker); }
      return { ok:true, blocked:true };
    }
    if (defender.shields.length) {
      const needed = attacker.keywords && attacker.keywords.tBreaker ? 3 : attacker.keywords && attacker.keywords.wBreaker ? 2 : 1;
      if (Array.isArray(selectedShieldIndices) && selectedShieldIndices.length < Math.min(needed, defender.shields.length)) {
        attacker.attacked = false;
        return { ok:false, message:"ブレイクするシールドを必要な枚数選んでください。" };
      }
      const brokenCards = breakShields(defender, attacker, selectedShieldIndices);
      return { ok:true, brokenCards, shieldOwnerIndex:1 };
    } else { state.winner = 0; note("ダイレクトアタック！あなたの勝利！"); }
    return { ok:true };
  }
  function beginCpuTurn() {
    if (state.winner !== null || state.activePlayer !== 0) return false;
    state.players[1].field.forEach(c => { c.summoningSick = false; c.attacked = false; });
    startTurn(1, true);
    state.phase = "charge";
    note("CPUのマナチャージステップです。");
    return state.winner === null;
  }
  function cpuCharge() {
    if (state.winner !== null || state.activePlayer !== 1 || state.phase !== "charge") return false;
    const p = current();
    let charged = false;
    if (p.hand.length && !p.manaCharged) {
      const [card] = p.hand.splice(0, 1);
      p.mana.push(card);
      p.manaCharged = true;
      note("CPUがマナチャージしました。");
      charged = true;
    }
    state.phase = "main";
    note("CPUのメインステップです。");
    return charged;
  }
  function cpuSummonOne() {
    if (state.winner !== null || state.activePlayer !== 1 || state.phase !== "main") return false;
    const p = current();
    const index = p.hand.findIndex(c => {
      if (c.type !== "クリーチャー" && c.type !== "進化クリーチャー") return false;
      const candidates = getEvolutionCandidates(c.instanceId, p);
      const canEvolve = !(c.keywords && c.keywords.evolution) || candidates.length > 0;
      return canEvolve && p.mana.filter(m => !m.tapped).length >= c.cost;
    });
    if (index < 0) return false;
    const card = p.hand.splice(index, 1)[0];
    const source = (card.keywords && card.keywords.evolution)
      ? getEvolutionCandidates(card.instanceId, p)[0] || null
      : null;
    const cost = card.cost;
    let paid = 0;
    for (const mana of p.mana) {
      if (!mana.tapped && paid < cost) { mana.tapped = true; paid++; }
    }
    if (source) {
      p.field = p.field.filter(c => c.instanceId !== source.instanceId);
      card.evolutionSources = [...(source.evolutionSources || []), source];
      note("CPUが" + source.name + "の上に" + card.name + "を進化させました。");
    } else {
      note("CPUが" + card.name + "を召喚しました。");
    }
    card.summoningSick = !(card.keywords && (card.keywords.evolution || card.keywords.speedAttacker));
    p.field.push(card);
    return true;
  }
  function beginCpuBattle() {
    if (state.winner !== null || state.activePlayer !== 1 || state.phase !== "main") return false;
    state.phase = "battle";
    note("CPUの攻撃ステップです。");
    return true;
  }
  function getAvailableBlockers(playerIndex) {
    return state.players[playerIndex].field.filter(card =>
      card.keywords && card.keywords.blocker && !card.tapped
    );
  }
  function resolveBlock(attacker, blocker, attackerPlayer, blockerPlayer) {
    blocker.tapped = true;
    note(blockerPlayer.name + "の" + blocker.name + "がブロック！");
    const attackPower = attacker.power || 0;
    const blockPower = blocker.power || 0;
    if (attackPower >= blockPower) {
      blockerPlayer.field = blockerPlayer.field.filter(card => card.instanceId !== blocker.instanceId);
      sendToGraveyard(blockerPlayer, blocker);
    }
    if (blockPower >= attackPower) {
      attackerPlayer.field = attackerPlayer.field.filter(card => card.instanceId !== attacker.instanceId);
      sendToGraveyard(attackerPlayer, attacker);
    }
    if (attackPower === blockPower) note("ブロッカーと攻撃クリーチャーは相打ちになりました。");
  }
  function cpuAttackOne(blockDecision = "auto") {
    if (state.winner !== null || state.activePlayer !== 1 || state.phase !== "battle") return false;
    const p = current();
    const attacker = p.field.find(c => !c.summoningSick && !c.attacked);
    if (!attacker) return false;
    const defender = state.players[0];
    const blockers = getAvailableBlockers(0);
    if (blockDecision === "ask" && blockers.length) {
      return { needsBlockChoice: true, attacker, blockers };
    }
    if (attacker.tapped || attacker.attacked) return false;
    attacker.tapped = true;
    attacker.attacked = true;
    const chosenBlocker = blockDecision === "none"
      ? null
      : blockers.find(card => card.instanceId === blockDecision) || (blockDecision === "auto" ? blockers[0] : null);
    if (chosenBlocker) {
      resolveBlock(attacker, chosenBlocker, p, defender);
    } else if (defender.shields.length) {
      const brokenCards = breakShields(defender, attacker);
      return { ok:true, brokenCards, shieldOwnerIndex:0 };
    } else {
      state.winner = 1;
      note("CPUのダイレクトアタック！CPUの勝利！");
    }
    return true;
  }
  function finishCpuTurn() {
    if (state.winner !== null || state.activePlayer !== 1) return false;
    state.players[0].field.forEach(c => { c.summoningSick = false; c.attacked = false; });
    startTurn(0, true);
    return true;
  }
  function endPlayerTurn() {
    if (!beginCpuTurn()) return;
    cpuCharge();
    while (cpuSummonOne() && state.winner === null) {}
    while (cpuAttackOne() && state.winner === null) {}
    finishCpuTurn();
  }
  return { state, charge, summon, getEvolutionCandidates, attack, advanceToBattle, endPlayerTurn, beginCpuTurn, cpuCharge, cpuSummonOne, beginCpuBattle, cpuAttackOne, finishCpuTurn, resolveShieldCard, draw };
}
