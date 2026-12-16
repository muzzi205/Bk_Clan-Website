// =====================================================================
// BK CLAN - site script
// Everything is saved in this browser's localStorage for now.
// When you move to Firebase, only the "DATA LAYER" section below needs
// to change (loadData / saveData / getSessionId / setSessionId).
// =====================================================================

// 1) Paste your Discord invite link between the quotes below and every
//    Discord button/link on the site will use it.
const DISCORD_LINK = "";

(function () {
  "use strict";

  // ------------------------------------------------------------------
  // SETTINGS - change these to your own rules
  // ------------------------------------------------------------------
  const RANKS = [
    { id: "member", name: "Member", wins: 0 },
    { id: "veteran", name: "Veteran", wins: 100 },
    { id: "elite", name: "Elite", wins: 500 },
    { id: "legend", name: "Legend", wins: 1000 },
    { id: "god", name: "God", wins: 2000 },
  ];

  const MODES = {
    "raw-pvp": "Raw PvP",
    solos: "Solos (1v1)",
    bridge: "Normal Bridge (1v1)",
    training: "Training", // training never counts towards wins / losses
  };

  // TEST MODE: shows a "Test tools" box on the Sign in page so you can add
  // test players, jump between accounts without a password and wipe the data.
  // Set this to false before real members use the site.
  const TEST_MODE = true;
  const TEST_PASSWORD = "bkclan1"; // password of every test player
  const TEST_PLAYERS = [
    ["BK_Apex", "ApexBK", 2487, 312],
    ["BK_Immortal", "Immortal_BK", 2193, 401],
    ["BK_Prime", "PrimeBK", 1976, 388],
    ["AshStone", "AshStone_RBX", 1842, 455],
    ["LeoBK", "LeoBK_", 1755, 502],
    ["NovaStrike", "NovaStrike7", 912, 344],
    ["VoidRunner", "VoidRunnerX", 640, 298],
    ["Kairo", "KairoPlays", 318, 190],
    ["PixelFang", "PixelFang_", 141, 122],
    ["SkyeBK", "Skye_BK", 42, 15],
  ];

  // ------------------------------------------------------------------
  // DATA LAYER (localStorage) - replace this part with Firebase later
  // ------------------------------------------------------------------
  const STORAGE_KEY = "bkclan-data-v2";
  const SESSION_KEY = "bkclan-session-v2";

  function loadData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const data = JSON.parse(raw);
        if (data && Array.isArray(data.players) && Array.isArray(data.challenges) && Array.isArray(data.notifications)) {
          return data;
        }
      }
    } catch (err) {
      console.warn("BK Clan: saved data could not be read, starting fresh.", err);
    }
    const fresh = emptyData();
    saveData(fresh);
    return fresh;
  }

  function saveData(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (err) {
      console.warn("BK Clan: could not save to localStorage.", err);
      toast("Your browser blocked saving. Changes will be lost when you leave the page.", true);
    }
  }

  function getSessionId() {
    try { return localStorage.getItem(SESSION_KEY); } catch (err) { return null; }
  }

  function setSessionId(playerId) {
    try {
      if (playerId) localStorage.setItem(SESSION_KEY, playerId);
      else localStorage.removeItem(SESSION_KEY);
    } catch (err) { /* ignore */ }
  }

  // The site starts empty: players appear when people create accounts.
  function emptyData() {
    return { players: [], challenges: [], notifications: [] };
  }

  // ------------------------------------------------------------------
  // HELPERS
  // ------------------------------------------------------------------
  let data = loadData();

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  const ICON = (inner) =>
    '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + "</svg>";
  const ICONS = {
    check: ICON('<path d="M20 6 9 17l-5-5"/>'),
    cross: ICON('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>'),
    ok: ICON('<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>'),
    info: ICON('<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>'),
    alert: ICON('<polyline points="14.5 17.5 3 6 3 3 6 3 17.5 14.5"/><line x1="13" x2="19" y1="19" y2="13"/><line x1="16" x2="20" y1="16" y2="20"/><line x1="19" x2="21" y1="21" y2="19"/><polyline points="14.5 6.5 18 3 21 3 21 6 17.5 9.5"/><line x1="5" x2="9" y1="14" y2="18"/><line x1="7" x2="4" y1="17" y2="20"/><line x1="3" x2="5" y1="19" y2="21"/>'),
    crown: ICON('<path d="M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z"/><path d="M5 21h14"/>'),
    swords: ICON('<polyline points="14.5 17.5 3 6 3 3 6 3 17.5 14.5"/><line x1="13" x2="19" y1="19" y2="13"/><line x1="16" x2="20" y1="16" y2="20"/><line x1="19" x2="21" y1="21" y2="19"/><polyline points="14.5 6.5 18 3 21 3 21 6 17.5 9.5"/><line x1="5" x2="9" y1="14" y2="18"/><line x1="7" x2="4" y1="17" y2="20"/><line x1="3" x2="5" y1="19" y2="21"/>'),
  };
  const SHIELD =
    '<path d="M24 3 42 10v13c0 11-7.500 18.500-18 22C13.500 41.500 6 34 6 23V10z" fill="currentColor" fill-opacity=".18" stroke="currentColor" stroke-width="2.500" stroke-linejoin="round"/>' +
    '<path d="m24 14 3.100 6.300 6.900 1-5 4.900 1.200 6.900L24 29.800l-6.200 3.300 1.200-6.900-5-4.900 6.900-1z" fill="currentColor"/>';

  function esc(value) {
    return String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  const fmt = (n) => Number(n).toLocaleString("en-US");
  const newId = (prefix) => prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const same = (a, b) => String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
  const plural = (n, word) => n + " " + word + (n === 1 ? "" : "s");

  function timeAgo(ts) {
    const s = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (s < 60) return "just now";
    if (s < 3600) return Math.floor(s / 60) + "m ago";
    if (s < 86400) return Math.floor(s / 3600) + "h ago";
    return Math.floor(s / 86400) + "d ago";
  }

  const playerById = (id) => data.players.find((p) => p.id === id);
  const playerByName = (name) => data.players.find((p) => same(p.discordName, name));
  const currentUser = () => playerById(getSessionId()) || null;
  const nameOf = (id) => { const p = playerById(id); return p ? p.discordName : "Unknown"; };
  const initials = (name) => String(name).replace(/^BK_/i, "").slice(0, 2).toUpperCase();
  const sortedPlayers = () => data.players.slice().sort((a, b) => b.wins - a.wins || a.losses - b.losses);

  function rankOf(wins) {
    let rank = RANKS[0];
    RANKS.forEach((r) => { if (wins >= r.wins) rank = r; });
    return rank;
  }
  function nextRank(rank) {
    return RANKS[RANKS.indexOf(rank) + 1] || null;
  }

  const avatar = (name, size) => '<span class="avatar ' + (size || "") + '" aria-hidden="true">' + esc(initials(name)) + "</span>";
  const rankChip = (rank) =>
    '<span class="rank-chip rank-' + rank.id + '"><img src="images/rank-' + rank.id + '.svg" alt="" />' + rank.name + "</span>";
  const emptyRow = (text) => '<li><div class="list-body"><p>' + esc(text) + "</p></div></li>";

  function notify(to, kind, title, text) {
    data.notifications.push({ id: newId("n"), to, kind, title, text, at: Date.now() });
  }

  // Small pop-up message in the corner of the screen.
  let toastTimer;
  function toast(message, isError) {
    let box = $("#bk-toast");
    if (!box) {
      box = document.createElement("div");
      box.id = "bk-toast";
      box.setAttribute("role", "status");
      box.setAttribute("aria-live", "polite");
      box.style.cssText =
        "position:fixed;right:16px;bottom:16px;z-index:1000;max-width:min(360px,calc(100vw - 32px));padding:12px 16px;" +
        "background:var(--panel-2,#18181b);color:var(--text,#e9eaed);border:1px solid var(--line,#2f2f35);" +
        "border-left-width:4px;font:600 15px var(--font-body,Arial,sans-serif);box-shadow:0 8px 30px rgba(0,0,0,.6);" +
        "transition:opacity .2s;opacity:0;pointer-events:none";
      document.body.appendChild(box);
    }
    box.textContent = message;
    box.style.borderLeftColor = isError ? "var(--red-bright,#ff4352)" : "var(--green,#3ecf6e)";
    box.style.opacity = "1";
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { box.style.opacity = "0"; }, 4000);
  }

  // A message that should still show after moving to another page.
  function toastAfterRedirect(message, url) {
    try { sessionStorage.setItem("bkclan-flash", message); } catch (err) { /* ignore */ }
    location.href = url;
  }

  function requireUser() {
    const me = currentUser();
    if (!me) {
      toast("Please sign in first.", true);
      setTimeout(() => { location.href = "login.html"; }, 1200);
    }
    return me;
  }

  // ------------------------------------------------------------------
  // CHALLENGE RULES
  // ------------------------------------------------------------------
  // Scores as seen by one player: { mine, theirs, opponentId }
  function viewOf(c, meId) {
    const iAmFrom = c.from === meId;
    return {
      opponentId: iAmFrom ? c.to : c.from,
      mine: iAmFrom ? c.scoreFrom : c.scoreTo,
      theirs: iAmFrom ? c.scoreTo : c.scoreFrom,
    };
  }

  function sendChallenge(mode, targetName) {
    const me = requireUser();
    if (!me) return false;
    const target = playerByName(targetName);
    if (!MODES[mode]) return toast("Pick a gamemode first.", true), false;
    if (!target) return toast('No player called "' + targetName.trim() + '" was found.', true), false;
    if (target.id === me.id) return toast("You cannot challenge yourself.", true), false;
    const open = data.challenges.some(
      (c) => c.mode === mode && ["pending", "active", "reported"].includes(c.status) &&
        ((c.from === me.id && c.to === target.id) || (c.from === target.id && c.to === me.id))
    );
    if (open) return toast("You already have an open " + MODES[mode] + " match with " + target.discordName + ".", true), false;

    data.challenges.push({ id: newId("c"), from: me.id, to: target.id, mode, status: "pending", createdAt: Date.now(), updatedAt: Date.now() });
    notify(target.id, "alert", "New Challenge", me.discordName + " challenged you to " + MODES[mode] + ".");
    saveData(data);
    toast("Challenge sent to " + target.discordName + ".");
    return true;
  }

  function acceptChallenge(c, me) {
    if (c.status !== "pending" || c.to !== me.id) return;
    c.status = "active";
    c.updatedAt = Date.now();
    notify(c.from, "ok", "Challenge Accepted!", me.discordName + " accepted your challenge.");
    toast("Challenge accepted. Enter the score after the match.");
  }

  function declineChallenge(c, me) {
    if (c.status !== "pending" || c.to !== me.id) return;
    const counts = c.mode !== "training";
    if (counts && !confirm("Declining counts as a forfeit: you take a loss and " + nameOf(c.from) + " gets a win. Decline anyway?")) return;
    c.status = "declined";
    c.updatedAt = Date.now();
    if (counts) {
      const challenger = playerById(c.from);
      if (challenger) challenger.wins += 1;
      me.losses += 1;
      notify(c.from, "alert", "Win by Forfeit", me.discordName + " declined your " + MODES[c.mode] + " challenge.");
      toast("Challenge declined. It was counted as a forfeit.");
    } else {
      notify(c.from, "info", "Challenge Declined", me.discordName + " declined your Training challenge.");
      toast("Challenge declined.");
    }
  }

  function reportScore(c, me, mine, theirs) {
    if (c.status !== "active" || (c.from !== me.id && c.to !== me.id)) return;
    const iAmFrom = c.from === me.id;
    c.scoreFrom = iAmFrom ? mine : theirs;
    c.scoreTo = iAmFrom ? theirs : mine;
    c.reportedBy = me.id;
    c.status = "reported";
    c.updatedAt = Date.now();
    const other = iAmFrom ? c.to : c.from;
    notify(other, "info", "Score Reported", me.discordName + " reported the score: " + me.discordName + " " + mine + " - " + theirs + " You. Please confirm it.");
    toast("Score sent. Waiting for " + nameOf(other) + " to confirm.");
  }

  function confirmScore(c, me) {
    if (c.status !== "reported" || c.reportedBy === me.id || (c.from !== me.id && c.to !== me.id)) return;
    c.status = "done";
    c.updatedAt = Date.now();
    // Wins and losses are only added once both players agree, and never for training.
    if (c.mode !== "training" && c.scoreFrom !== c.scoreTo) {
      const winner = playerById(c.scoreFrom > c.scoreTo ? c.from : c.to);
      const loser = playerById(c.scoreFrom > c.scoreTo ? c.to : c.from);
      if (winner) winner.wins += 1;
      if (loser) loser.losses += 1;
    }
    const v = viewOf(c, c.reportedBy);
    notify(c.reportedBy, "info", "Score Confirmed", "Your score has been confirmed: " + v.mine + " - " + v.theirs);
    toast("Score confirmed.");
  }

  function disputeScore(c, me) {
    if (c.status !== "reported" || c.reportedBy === me.id || (c.from !== me.id && c.to !== me.id)) return;
    notify(c.reportedBy, "alert", "Score Disputed", me.discordName + " said the score was wrong. Please enter it again.");
    c.status = "active";
    c.updatedAt = Date.now();
    delete c.reportedBy;
    delete c.scoreFrom;
    delete c.scoreTo;
    toast("Score rejected. The match is back in Active Matches.");
  }

  // ------------------------------------------------------------------
  // RENDERING - fills the pages from the saved data
  // ------------------------------------------------------------------
  function renderSidebar() {
    const me = currentUser();
    const card = $(".user-card");
    if (card) {
      const av = $(".avatar", card), name = $("strong", card), rank = $("small", card);
      if (av) av.textContent = me ? initials(me.discordName) : "?";
      if (name) name.textContent = me ? me.discordName : "Guest";
      if (rank) rank.textContent = me ? rankOf(me.wins).name : "Not signed in";
    }
    const btn = $("#logout-button");
    if (btn) {
      const label = Array.from(btn.childNodes).find((n) => n.nodeType === 3 && n.textContent.trim());
      const text = me ? "Log Out" : "Sign In";
      if (label) label.textContent = text; else btn.appendChild(document.createTextNode(text));
    }
    $$("a.discord-link").forEach((link) => {
      if (DISCORD_LINK) {
        link.href = DISCORD_LINK;
        link.target = "_blank";
        link.rel = "noopener";
      }
    });
  }

  function renderPlayerPicker() {
    const list = $("#player-list");
    if (!list) return;
    const me = currentUser();
    list.innerHTML = sortedPlayers()
      .filter((p) => !me || p.id !== me.id)
      .map((p) => '<option value="' + esc(p.discordName) + '"></option>')
      .join("");
  }

  function notificationItems(limit) {
    const me = currentUser();
    if (!me) return emptyRow("Sign in to see your notifications.");
    const mine = data.notifications.filter((n) => n.to === me.id).sort((a, b) => b.at - a.at).slice(0, limit);
    if (!mine.length) return emptyRow("No notifications yet.");
    return mine
      .map((n) => {
        const kind = ICONS[n.kind] ? n.kind : "info";
        return (
          '<li><span class="note-icon note-' + kind + '">' + ICONS[kind] + "</span>" +
          '<div class="list-body"><strong>' + esc(n.title) + "</strong><p>" + esc(n.text) + "</p></div>" +
          "<time>" + timeAgo(n.at) + "</time></li>"
        );
      })
      .join("");
  }

  function boardRow(p, index, full) {
    const me = currentUser();
    const cls = (index < 3 ? "top-" + (index + 1) : "") + (me && me.id === p.id ? " me" : "");
    const rank = rankOf(p.wins);
    return (
      '<tr class="' + cls.trim() + '"><td class="pos">' + (index + 1) + "</td>" +
      '<td><span class="player-cell">' + avatar(p.discordName, "avatar-sm") + esc(p.discordName) + (index < 3 ? ICONS.crown : "") + "</span></td>" +
      (full ? "<td>" + esc(p.robloxName) + "</td><td>" + rankChip(rank) + "</td>" : "") +
      '<td class="num">' + fmt(p.wins) + "</td>" +
      (full ? '<td class="num">' + fmt(p.losses) + "</td>" : "") +
      "</tr>"
    );
  }

  function renderHome() {
    const board = $('section[aria-labelledby="home-board-title"] tbody');
    if (board) board.innerHTML = sortedPlayers().slice(0, 5).map((p, i) => boardRow(p, i, false)).join("") || '<tr><td colspan="3">No players yet.</td></tr>';

    const profile = $('section[aria-labelledby="profile-title"] .profile');
    if (profile) {
      const me = currentUser();
      profile.innerHTML = me
        ? avatar(me.discordName, "avatar-lg") + "<div><h3>" + esc(me.discordName) + "</h3><dl>" +
          "<dt>Rank:</dt><dd>" + rankOf(me.wins).name + "</dd>" +
          "<dt>Wins:</dt><dd>" + fmt(me.wins) + "</dd>" +
          "<dt>Losses:</dt><dd>" + fmt(me.losses) + "</dd></dl></div>"
        : avatar("?", "avatar-lg") + '<div><h3>Guest</h3><p class="hint"><a href="login.html">Sign in</a> to see your stats.</p></div>';
    }

    const notes = $('section[aria-labelledby="notes-title"] ul.list');
    if (notes) notes.innerHTML = notificationItems(2);
  }

  function renderArena() {
    const incoming = $('section[aria-labelledby="incoming-title"] ul.list');
    if (!incoming) return;
    const active = $('section[aria-labelledby="active-title"] ul.list');
    const toConfirm = $('section[aria-labelledby="confirm-title"] ul.list');
    const notes = $("#notifications ul.list");
    const sent = $('section[aria-labelledby="sent-title"] ul.list');
    const history = $('section[aria-labelledby="history-title"] ul.list');
    const me = currentUser();

    if (notes) notes.innerHTML = notificationItems(20);
    if (!me) {
      [incoming, active, toConfirm, sent, history].forEach((ul) => { if (ul) ul.innerHTML = emptyRow("Sign in to see your matches."); });
      return;
    }

    // Do not wipe a score the player is typing right now.
    const typing = document.activeElement && document.activeElement.closest && document.activeElement.closest(".score-form");

    const mine = data.challenges.filter((c) => c.from === me.id || c.to === me.id).sort((a, b) => b.updatedAt - a.updatedAt);

    const requests = mine.filter((c) => c.status === "pending" && c.to === me.id);
    incoming.innerHTML = requests.length
      ? requests.map((c) => {
          const who = nameOf(c.from);
          return (
            '<li class="match" data-challenge-id="' + esc(c.id) + '">' + avatar(who) +
            '<div class="list-body"><strong>' + esc(who) + "</strong><p>" + MODES[c.mode] + " &middot; " + timeAgo(c.createdAt) + "</p></div>" +
            '<div class="actions">' +
            '<button class="btn btn-primary btn-small" type="button" data-action="accept">' + ICONS.check + "Accept</button>" +
            '<button class="btn btn-danger btn-small" type="button" data-action="decline">' + ICONS.cross + (c.mode === "training" ? "Decline" : "Decline (forfeit)") + "</button>" +
            "</div></li>"
          );
        }).join("")
      : emptyRow("No challenge requests right now.");

    if (active && !typing) {
      const running = mine.filter((c) => c.status === "active" || (c.status === "reported" && c.reportedBy === me.id));
      active.innerHTML = running.length
        ? running.map((c) => {
            const v = viewOf(c, me.id);
            const who = nameOf(v.opponentId);
            const head = '<li class="match" data-challenge-id="' + esc(c.id) + '">' + avatar(who) + '<div class="list-body"><strong>You vs ' + esc(who) + "</strong>";
            if (c.status === "reported") {
              return head + "<p>" + MODES[c.mode] + " &middot; you reported " + v.mine + " - " + v.theirs + "</p></div>" +
                '<span class="tag tag-wait">Waiting for ' + esc(who) + " to confirm</span></li>";
            }
            return (
              head + "<p>" + MODES[c.mode] + " &middot; accepted " + timeAgo(c.updatedAt) + "</p>" +
              '<form class="score-form">' +
              '<div class="field"><label for="score-me-' + esc(c.id) + '">Your score</label><input class="input" id="score-me-' + esc(c.id) + '" name="myScore" type="number" min="0" step="1" inputmode="numeric" required /></div>' +
              '<div class="field"><label for="score-them-' + esc(c.id) + '">Their score</label><input class="input" id="score-them-' + esc(c.id) + '" name="theirScore" type="number" min="0" step="1" inputmode="numeric" required /></div>' +
              '<button class="btn btn-primary" type="submit">Submit Score</button>' +
              "</form></div></li>"
            );
          }).join("")
        : emptyRow("No active matches. Send a challenge to get started.");
    }

    if (toConfirm) {
      const waiting = mine.filter((c) => c.status === "reported" && c.reportedBy !== me.id);
      toConfirm.innerHTML = waiting.length
        ? waiting.map((c) => {
            const v = viewOf(c, me.id);
            const who = nameOf(v.opponentId);
            return (
              '<li class="match" data-challenge-id="' + esc(c.id) + '">' + avatar(who) +
              '<div class="list-body"><strong>' + esc(who) + " reported: " + esc(who) + " " + v.theirs + " - " + v.mine + " You</strong>" +
              "<p>" + MODES[c.mode] + " &middot; " + timeAgo(c.updatedAt) + " &middot; Is this the correct score?</p></div>" +
              '<div class="actions">' +
              '<button class="btn btn-primary btn-small" type="button" data-action="confirm">' + ICONS.check + "Yes, confirm</button>" +
              '<button class="btn btn-danger btn-small" type="button" data-action="dispute">' + ICONS.cross + "No, wrong score</button>" +
              "</div></li>"
            );
          }).join("")
        : emptyRow("No scores waiting for you.");
    }

    if (sent) {
      const pending = mine.filter((c) => c.status === "pending" && c.from === me.id);
      sent.innerHTML = pending.length
        ? pending.map((c) => {
            const who = nameOf(c.to);
            return "<li>" + avatar(who, "avatar-sm") + '<div class="list-body"><strong>' + esc(who) + "</strong><p>" + MODES[c.mode] + '</p></div><span class="tag tag-wait">Pending</span></li>';
          }).join("")
        : emptyRow("No pending challenges.");
    }

    if (history) {
      const past = mine.filter((c) => c.status === "done" || c.status === "declined").slice(0, 15);
      history.innerHTML = past.length
        ? past.map((c) => {
            const v = viewOf(c, me.id);
            const training = c.mode === "training";
            let score, tag;
            if (c.status === "declined") {
              score = training ? "declined" : "forfeit";
              tag = training ? '<span class="tag">Not counted</span>'
                : c.from === me.id ? '<span class="tag tag-win">Win</span>' : '<span class="tag tag-loss">Loss</span>';
            } else {
              score = v.mine + " - " + v.theirs;
              tag = training ? '<span class="tag">Not counted</span>'
                : v.mine > v.theirs ? '<span class="tag tag-win">Win</span>'
                : v.mine < v.theirs ? '<span class="tag tag-loss">Loss</span>'
                : '<span class="tag">Draw</span>';
            }
            return '<li><div class="list-body"><strong>vs ' + esc(nameOf(v.opponentId)) + " &middot; " + score + "</strong><p>" + MODES[c.mode] + "</p></div>" + tag + "</li>";
          }).join("")
        : emptyRow("No finished matches yet.");
    }
  }

  function renderMembers() {
    const list = $("ul.members");
    if (!list) return;
    const me = currentUser();
    const lead = $(".page-lead");
    if (lead) lead.textContent = plural(data.players.length, "player") + " in BK Clan.";
    const query = (($("#member-query") || {}).value || "").trim().toLowerCase();
    const shown = sortedPlayers().filter(
      (p) => !query || p.discordName.toLowerCase().includes(query) || p.robloxName.toLowerCase().includes(query)
    );
    list.innerHTML = shown.length
      ? shown.map((p) => (
          '<li class="panel member"><div class="member-top">' + avatar(p.discordName) +
          "<div><h2>" + esc(p.discordName) + "</h2><small>Roblox: " + esc(p.robloxName) + "</small></div></div>" +
          '<div class="member-stats">' + rankChip(rankOf(p.wins)) + "<span><strong>" + fmt(p.wins) + "</strong> W &middot; <strong>" + fmt(p.losses) + "</strong> L</span></div>" +
          (me && me.id === p.id
            ? '<span class="tag">This is you</span>'
            : '<a class="btn btn-small" href="arena.html?player=' + encodeURIComponent(p.discordName) + '">' + ICONS.swords + "Challenge</a>") +
          "</li>"
        )).join("")
      : '<li class="panel member"><p>' + (query ? 'No members match "' + esc(query) + '".' : 'No members yet. <a href="login.html">Create an account</a> to be the first.') + "</p></li>";
  }

  function renderLeaderboard() {
    const podium = $("section.podium");
    if (!podium) return;
    const players = sortedPlayers();
    const spot = (p, place) => {
      if (!p) return "";
      return (
        '<div class="panel ' + (place === 1 ? "first" : "") + '"><span class="place">#' + place + "</span>" +
        avatar(p.discordName, "avatar-lg") + "<h2>" + esc(p.discordName) + "</h2>" + rankChip(rankOf(p.wins)) +
        '<p class="wins">' + plural(p.wins, "win").replace(/^\d+/, fmt(p.wins)) + "</p></div>"
      );
    };
    podium.innerHTML = spot(players[1], 2) + spot(players[0], 1) + spot(players[2], 3);
    podium.hidden = !players.length;
    const body = $('section[aria-labelledby="board-title"] tbody');
    if (body) body.innerHTML = players.map((p, i) => boardRow(p, i, true)).join("") || '<tr><td colspan="6">No players yet. Create an account to be the first on the board.</td></tr>';
  }

  function renderRankings() {
    const section = $('section[aria-labelledby="my-rank-title"]');
    if (!section) return;
    const me = currentUser();
    const title = $("#my-rank-title"), hint = $(".hint", section), bar = $(".progress", section), badge = $("img.rank-badge", section);
    if (me) {
      const rank = rankOf(me.wins), next = nextRank(rank);
      const pct = next ? Math.min(100, Math.floor(((me.wins - rank.wins) / (next.wins - rank.wins)) * 100)) : 100;
      if (title) title.innerHTML = esc(me.discordName) + " &middot; " + rank.name;
      if (hint) hint.innerHTML = plural(me.wins, "win").replace(/^\d+/, fmt(me.wins)) + " &middot; " + (next ? fmt(next.wins - me.wins) + " more to reach " + next.name : "top rank reached");
      if (badge) { badge.setAttribute("class", "rank-badge rank-" + rank.id); badge.setAttribute("src", "images/rank-" + rank.id + ".svg"); }
      if (bar) {
        bar.setAttribute("aria-valuenow", pct);
        bar.setAttribute("aria-label", next ? "Progress to " + next.name : "Top rank reached");
        if (bar.firstElementChild) bar.firstElementChild.style.width = pct + "%";
      }
    } else {
      if (title) title.textContent = "Guest";
      if (hint) hint.innerHTML = '<a href="login.html">Sign in</a> to see your rank and progress.';
      if (badge) { badge.setAttribute("class", "rank-badge rank-member"); badge.setAttribute("src", "images/rank-member.svg"); }
      if (bar) { bar.setAttribute("aria-valuenow", 0); if (bar.firstElementChild) bar.firstElementChild.style.width = "0%"; }
    }
    $$(".rank-tier").forEach((tier) => {
      const heading = $("h2", tier), tag = $(".tag", tier), req = $("p", tier);
      const rank = heading && RANKS.find((r) => heading.classList.contains("rank-" + r.id));
      if (!rank) return;
      if (req) req.textContent = fmt(rank.wins) + "+ wins";
      if (tag) tag.textContent = plural(data.players.filter((p) => rankOf(p.wins) === rank).length, "player");
    });
  }

  // The "Test tools" box on the Sign in page (only when TEST_MODE is true).
  function renderTestTools() {
    const auth = $(".auth");
    if (!TEST_MODE || !auth) return;
    let box = $("#test-tools");
    if (!box) {
      box = document.createElement("section");
      box.id = "test-tools";
      box.className = "panel";
      auth.appendChild(box);
    }
    const me = currentUser();
    const players = sortedPlayers();
    box.innerHTML =
      '<h2 class="panel-title" style="margin-bottom:6px">Test tools</h2>' +
      '<p class="panel-sub" style="margin:0 0 14px">Only for trying the site out. Turn this off with TEST_MODE at the top of site.js.</p>' +
      '<div class="actions" style="margin-bottom:14px">' +
      '<button class="btn btn-primary btn-small" type="button" data-test="seed">Add 10 test players</button>' +
      '<button class="btn btn-danger btn-small" type="button" data-test="reset">Delete all data</button>' +
      "</div>" +
      (players.length
        ? '<p class="panel-sub" style="margin:0 0 8px">Jump straight into an account (no password needed):</p><div class="actions">' +
          players.map((p) =>
            '<button class="btn btn-small" type="button" data-test-login="' + esc(p.id) + '"' + (me && me.id === p.id ? " disabled" : "") + ">" +
            esc(p.discordName) + (me && me.id === p.id ? " (signed in)" : "") + "</button>"
          ).join("") + "</div>"
        : '<p class="panel-sub" style="margin:0">No accounts yet. Add the test players or create your own account above.</p>');
  }

  function addTestPlayers() {
    let added = 0;
    TEST_PLAYERS.forEach((t) => {
      if (playerByName(t[0]) || data.players.some((p) => same(p.robloxName, t[1]))) return;
      data.players.push({ id: newId("p"), discordName: t[0], robloxName: t[1], password: TEST_PASSWORD, wins: t[2], losses: t[3], test: true });
      added += 1;
    });
    saveData(data);
    toast(added ? "Added " + plural(added, "test player") + ". Their password is " + TEST_PASSWORD + "." : "The test players are already there.");
  }

  function renderAll() {
    renderTestTools();
    renderSidebar();
    renderPlayerPicker();
    renderHome();
    renderArena();
    renderMembers();
    renderLeaderboard();
    renderRankings();
  }

  // ------------------------------------------------------------------
  // EVENTS - forms and buttons
  // ------------------------------------------------------------------
  document.addEventListener("submit", (event) => {
    const form = event.target;

    if (form.id === "challenge-form") {
      event.preventDefault();
      const mode = (form.querySelector('input[name="gamemode"]:checked') || {}).value;
      if (sendChallenge(mode, form.elements.player.value)) {
        form.elements.player.value = "";
        renderAll();
      }
      return;
    }

    if (form.classList.contains("score-form")) {
      event.preventDefault();
      const me = requireUser();
      const row = form.closest("[data-challenge-id]");
      const c = row && data.challenges.find((x) => x.id === row.dataset.challengeId);
      if (!me || !c) return;
      const mine = Number(form.elements.myScore.value), theirs = Number(form.elements.theirScore.value);
      if (!Number.isInteger(mine) || !Number.isInteger(theirs) || mine < 0 || theirs < 0) {
        toast("Scores must be whole numbers, 0 or higher.", true);
        return;
      }
      reportScore(c, me, mine, theirs);
      saveData(data);
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      renderAll();
      return;
    }

    if (form.id === "signin-form") {
      event.preventDefault();
      const player = playerByName(form.elements.discordName.value);
      if (!player || !same(player.robloxName, form.elements.robloxName.value) || player.password !== form.elements.password.value) {
        toast("Those details do not match an account. Check your names and password.", true);
        return;
      }
      setSessionId(player.id);
      toastAfterRedirect("Welcome back, " + player.discordName + "!", "index.html");
      return;
    }

    if (form.id === "signup-form") {
      event.preventDefault();
      const discordName = form.elements.discordName.value.trim();
      const robloxName = form.elements.robloxName.value.trim();
      const password = form.elements.password.value;
      if (!discordName || !robloxName) return toast("Please fill in both names.", true);
      if (password.length < 6) return toast("Your password needs at least 6 characters.", true);
      if (password !== form.elements.confirmPassword.value) return toast("The two passwords do not match.", true);
      if (playerByName(discordName)) return toast("That Discord name already has an account. Try signing in.", true);
      if (data.players.some((p) => same(p.robloxName, robloxName))) return toast("That Roblox name already has an account.", true);
      const player = { id: newId("p"), discordName, robloxName, password, wins: 0, losses: 0 };
      data.players.push(player);
      notify(player.id, "ok", "Welcome to BK Clan!", "Your account is ready. Head to the Arena to send your first challenge.");
      saveData(data);
      setSessionId(player.id);
      toastAfterRedirect("Account created. Welcome, " + discordName + "!", "index.html");
      return;
    }

    if (form.id === "member-search") event.preventDefault();
  });

  document.addEventListener("click", (event) => {
    const logout = event.target.closest("#logout-button");
    if (logout) {
      // The link already goes to login.html; we only need to forget who was signed in.
      if (currentUser()) setSessionId(null);
      return;
    }

    const testButton = TEST_MODE && event.target.closest("button[data-test], button[data-test-login]");
    if (testButton) {
      if (testButton.dataset.testLogin) {
        const player = playerById(testButton.dataset.testLogin);
        if (!player) return;
        setSessionId(player.id);
        toastAfterRedirect("Signed in as " + player.discordName + ".", "arena.html");
      } else if (testButton.dataset.test === "seed") {
        addTestPlayers();
        renderAll();
      } else if (testButton.dataset.test === "reset" && confirm("Delete every account, match and notification saved in this browser?")) {
        data = emptyData();
        saveData(data);
        setSessionId(null);
        toast("Everything was deleted.");
        renderAll();
      }
      return;
    }

    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const row = button.closest("[data-challenge-id]");
    const c = row && data.challenges.find((x) => x.id === row.dataset.challengeId);
    const me = requireUser();
    if (!me || !c) return;
    const action = button.dataset.action;
    if (action === "accept") acceptChallenge(c, me);
    else if (action === "decline") declineChallenge(c, me);
    else if (action === "confirm") confirmScore(c, me);
    else if (action === "dispute") disputeScore(c, me);
    saveData(data);
    renderAll();
  });

  document.addEventListener("input", (event) => {
    if (event.target.id === "member-query") renderMembers();
  });

  // Keep several open tabs in step with each other.
  window.addEventListener("storage", (event) => {
    if (event.key === STORAGE_KEY || event.key === SESSION_KEY) {
      data = loadData();
      renderAll();
    }
  });

  // ------------------------------------------------------------------
  // START
  // ------------------------------------------------------------------
  renderAll();

  // "Challenge" on the Members page opens the Arena with that player filled in.
  const wanted = new URLSearchParams(location.search).get("player");
  const picker = $("#challenge-player");
  if (wanted && picker) picker.value = wanted;

  try {
    const flash = sessionStorage.getItem("bkclan-flash");
    if (flash) {
      sessionStorage.removeItem("bkclan-flash");
      toast(flash);
    }
  } catch (err) { /* ignore */ }

  // Refresh the "2m ago" times once a minute.
  setInterval(renderAll, 60 * 1000);

  // Handy while testing: type BKClan.resetData() in the browser console
  // to wipe every account and match and start again.
  window.BKClan = {
    resetData() {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(SESSION_KEY);
      location.reload();
    },
  };
})();
