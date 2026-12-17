(() => {
  "use strict";
  const c = window.LOVE_LETTER;
  const defaults = { unlocked: false, chapters: 0, hugs: 2, checked: [], theme: "light", bts: false, jarIndex: 0, jarOrder: [], jarFinished: false, luckyFourSeen: false, fourClues: [], loveCodeUnlocked: false, perspectiveSeen: false, favoriteBtsMember: "", btsDuoSeen: false };
  let state = { ...defaults };
  let toastTimer;
  let scoopTimer = null;
  let scoopCount = 0;
  let jarFinished = false;
  let typeRun = 0;

  const $ = (selector) => document.querySelector(selector);
  const save = () => {
    try { localStorage.setItem("ayo-love-letter-progress", JSON.stringify(state)); }
    catch (error) { console.warn("Progress could not be saved in this browser.", error); }
  };
  const load = () => {
    try {
      const saved = JSON.parse(localStorage.getItem("ayo-love-letter-progress") || "{}");
      if (saved && typeof saved === "object") state = {
        ...defaults,
        ...saved,
        chapters: Math.max(0, Math.min(c.chapters.length, Number(saved.chapters) || 0)),
        hugs: Math.max(0, Number.isFinite(Number(saved.hugs)) ? Number(saved.hugs) : defaults.hugs),
        checked: Array.isArray(saved.checked) ? saved.checked.filter((item) => Number.isInteger(item)) : [],
        fourClues: Array.isArray(saved.fourClues) ? saved.fourClues.filter((item) => Number.isInteger(item)) : [],
        jarIndex: Math.max(0, Number(saved.jarIndex) || 0),
        jarOrder: Array.isArray(saved.jarOrder) ? saved.jarOrder.filter((item) => Number.isInteger(item)) : []
      };
    } catch (error) {
      console.warn("Saved progress was unavailable; starting fresh.", error);
    }
  };
  const toast = (message) => {
    const node = $("#toast");
    node.textContent = message;
    node.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => node.classList.remove("show"), 2300);
  };
  const addAmbient = () => {
    const ambient = $(".ambient");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    for (let i = 0; i < 13; i++) {
      const item = document.createElement("span");
      item.className = "floaty";
      item.textContent = i % 3 === 0 ? "♡" : "✿";
      item.style.setProperty("--x", `${Math.random() * 100}%`);
      item.style.setProperty("--size", `${12 + Math.random() * 13}px`);
      item.style.setProperty("--duration", `${18 + Math.random() * 22}s`);
      item.style.setProperty("--delay", `${-Math.random() * 35}s`);
      item.style.setProperty("--turn", `${Math.random() * 40 - 20}deg`);
      ambient.append(item);
    }
  };
  const burst = (x, y) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (let i = 0; i < 5; i++) {
      const heart = document.createElement("span");
      heart.className = "burst";
      heart.textContent = document.body.classList.contains("bts-mode") ? "♥" : "♡";
      heart.style.left = `${x}px`;
      heart.style.top = `${y}px`;
      heart.style.setProperty("--dx", `${Math.random() * 90 - 45}px`);
      heart.style.setProperty("--dy", `${-25 - Math.random() * 65}px`);
      document.body.append(heart);
      setTimeout(() => heart.remove(), 700);
    }
  };
  const initContent = () => {
    $("#hero-kicker").textContent = c.heroKicker;
    $("#hero-intro").textContent = c.heroIntro;
    $("#timeline-intro").textContent = c.timelineIntro;
    $("#jar-intro").textContent = c.jarIntro;
    $("#bts-intro").textContent = c.btsIntro;
    $("#numbers-intro").textContent = c.numbersIntro;
    $("#lucky-number-caption").textContent = c.luckyNumber.caption;
    $("#lucky-number-prompt").textContent = c.luckyNumber.prompt;
    $("#lucky-four-note").textContent = c.luckyNumber.reveal;
    $("#love-code-caption").textContent = c.loveCode.caption;
    $("#love-code-title").textContent = c.loveCode.title;
    $("#love-code-prompt").textContent = c.loveCode.prompt;
    $("#code-clear").textContent = c.loveCode.clearLabel;
    $("#aot-intro").textContent = c.aotIntro;
    $("#perspective-prompt").textContent = c.perspectivePrompt;
    $("#perspective-tap").textContent = c.perspectiveTap;
    $("#perspective-reveal").textContent = c.perspectiveReveal;
    $("#poems-intro").textContent = c.poemsIntro;
    c.poems.forEach((text, index) => {
      const card = document.createElement("blockquote");
      card.className = "poem-card";
      const quote = document.createElement("p");
      quote.textContent = text;
      const number = document.createElement("span");
      number.className = "poem-number";
      number.textContent = `0${index + 1}`;
      card.append(quote, number);
      $("#poem-list").append(card);
    });
    $("#bts-links-title").textContent = c.btsLinksTitle;
    $("#bias-title").textContent = c.biasTitle;
    $("#hug-intro").textContent = c.hugIntro;
    $("#helpdesk-intro").textContent = c.helpdeskIntro;
    $("#ticket-label").textContent = c.ticketLabel;
    $("#ticket-problem").placeholder = c.ticketPlaceholder;
    $("#scoop-intro").textContent = c.scoopIntro;
    $("#corner-intro").textContent = c.cornerIntro;
    $("#playing-label").textContent = c.nowPlaying.label;
    $("#playing-title").textContent = c.nowPlaying.title;
    $("#playing-subtitle").textContent = c.nowPlaying.subtitle;
    $("#shelf-title").textContent = c.shelfTitle;
    c.voiceNotes.forEach((note) => {
      const card = document.createElement("article");
      card.className = "voice-card";
      const icon = document.createElement("span");
      icon.className = "voice-icon";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = "♫";
      const details = document.createElement("div");
      const label = document.createElement("h3");
      label.textContent = note.label;
      const caption = document.createElement("p");
      caption.textContent = note.caption;
      details.append(label, caption);
      const audio = document.createElement("audio");
      audio.controls = true;
      audio.preload = "none";
      audio.src = note.file;
      audio.setAttribute("aria-label", `Play ${note.label}`);
      card.append(icon, details, audio);
      $("#voice-list").append(card);
    });
    $("#owed-intro").textContent = c.owedIntro;
    $("#letter-signature").textContent = `— ${c.signature}`;
    $("#wattpad-link").href = c.wattpadUrl;
    $("#wattpad-link").textContent = c.wattpadLabel;
    $("#footer-note").textContent = c.footer;
    const picker = $("#bias-picker");
    c.biasOptions.forEach((option, index) => {
      const item = document.createElement("option");
      item.value = String(index);
      item.textContent = option.name;
      picker.append(item);
    });
    $("#bias-reaction").textContent = c.biasOptions[0].reaction;
    c.favoriteBtsMembers.forEach((member) => {
      const button = document.createElement("button");
      button.className = "favorite-bias-card";
      button.type = "button";
      button.style.setProperty("--member-color", member.color);
      button.innerHTML = `<span class="bias-monogram">${member.short}</span><span class="bias-copy"><strong>${member.name}</strong><small>${member.title}</small></span><span class="bias-status" aria-hidden="true">VIP</span>`;
      button.setAttribute("aria-pressed", String(state.favoriteBtsMember === member.name));
      button.addEventListener("click", () => {
        state.favoriteBtsMember = member.name;
        $("#favorite-bias-reaction").textContent = member.reaction;
        $("#favorite-biases").querySelectorAll(".favorite-bias-card").forEach((choice) => {
          choice.setAttribute("aria-pressed", String(choice === button));
        });
        save();
        burst(window.innerWidth / 2, window.innerHeight * .42);
        toast(`${member.name} has VIP status. Obviously.`);
      });
      $("#favorite-biases").append(button);
    });
    const savedFavorite = c.favoriteBtsMembers.find((member) => member.name === state.favoriteBtsMember);
    if (savedFavorite) $("#favorite-bias-reaction").textContent = savedFavorite.reaction;
    const duo = $("#bts-duo");
    const duoReaction = $("#bts-duo-reaction");
    duoReaction.textContent = c.btsDuoLines[Math.floor(Math.random() * c.btsDuoLines.length)];
    duo.setAttribute("aria-expanded", String(state.btsDuoSeen));
    duoReaction.hidden = !state.btsDuoSeen;
    duo.addEventListener("click", () => {
      state.btsDuoSeen = !state.btsDuoSeen;
      duo.setAttribute("aria-expanded", String(state.btsDuoSeen));
      duoReaction.hidden = !state.btsDuoSeen;
      duoReaction.textContent = c.btsDuoLines[Math.floor(Math.random() * c.btsDuoLines.length)];
      save();
      toast(state.btsDuoSeen ? "Jimin + Jungkook: duo mode unlocked. 💜" : "Duo card tucked away.");
    });
    c.btsLinks.forEach((link) => $("#bts-links").append(makeLink(link.label, link.url)));
    c.musicLinks.forEach((link) => {
      const encoded = encodeURIComponent(link.query);
      const search = makeLink(link.label, `https://open.spotify.com/search/${encoded}`);
      search.setAttribute("aria-label", `Search Spotify for ${link.label}`);
      $("#music-links").append(search);
    });
    c.shelfItems.forEach((label) => {
      const chip = document.createElement("span");
      chip.className = "shelf-chip";
      chip.textContent = label;
      $("#shelf-items").append(chip);
    });
    c.owedItems.forEach((label, index) => {
      const row = document.createElement("label");
      row.className = "owed-item";
      const input = document.createElement("input");
      input.type = "checkbox";
      input.value = String(index);
      input.checked = state.checked.includes(index);
      const text = document.createElement("span");
      text.textContent = label;
      if (input.checked) row.classList.add("checked");
      input.addEventListener("change", () => {
        state.checked = input.checked
          ? [...new Set([...state.checked, index])]
          : state.checked.filter((item) => item !== index);
        row.classList.toggle("checked", input.checked);
        save();
        updateOwedProgress();
        toast(input.checked ? "Promise marked done. I saw that. 👀" : "Okay, putting it back on the list.");
      });
      row.append(input, text);
      $("#owed-list").append(row);
    });
    updateOwedProgress();
  };
  const makeLink = (label, href) => {
    const link = document.createElement("a");
    link.className = "link-button";
    link.href = href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.append(document.createTextNode(label));
    const arrow = document.createElement("span");
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "↗";
    link.append(arrow);
    return link;
  };
  const updateOwedProgress = () => {
    $("#owed-progress").textContent = `${state.checked.length} of ${c.owedItems.length} promises checked off.`;
  };
  const showChatMessages = async () => {
    const run = ++typeRun;
    const body = $("#chat-body");
    body.replaceChildren();
    for (let index = 0; index < c.firstMessages.length; index++) {
      if (index > 0) await new Promise((resolve) => setTimeout(resolve, 330));
      if (run !== typeRun) return;
      const bubble = document.createElement("div");
      bubble.className = `bubble${index === 0 ? "" : " outgoing"}`;
      body.append(bubble);
      const message = c.firstMessages[index];
      for (let character = 1; character <= message.length; character++) {
        if (run !== typeRun) return;
        bubble.textContent = message.slice(0, character);
        await new Promise((resolve) => setTimeout(resolve, 34));
      }
    }
    updateChatButton();
  };
  const renderChapters = () => {
    const list = $("#timeline-list");
    list.replaceChildren();
    for (let index = 0; index < state.chapters; index++) {
      const chapter = c.chapters[index];
      const card = document.createElement("article");
      card.className = "chapter";
      const head = document.createElement("div");
      head.className = "chapter-top";
      const date = document.createElement("span");
      date.className = "chapter-date";
      date.textContent = chapter.date;
      const title = document.createElement("h3");
      title.textContent = chapter.title;
      head.append(date, title);
      const bubbles = document.createElement("div");
      bubbles.className = "chapter-bubbles";
      chapter.bubbles.forEach((line) => {
        const bubble = document.createElement("p");
        bubble.className = "chapter-bubble";
        bubble.textContent = line;
        bubbles.append(bubble);
      });
      card.append(head, bubbles);
      list.append(card);
    }
    $("#timeline-progress").textContent = state.chapters
      ? `${state.chapters} of ${c.chapters.length} chapters unlocked.`
      : "No chapters unlocked yet. The evidence is waiting below.";
    updateChatButton();
  };
  const updateChatButton = () => {
    const available = state.chapters < c.chapters.length;
    const label = available
      ? `Continue to chapter ${state.chapters + 1} <span aria-hidden="true">↓</span>`
      : "All seven receipts delivered ✓";
    $("#chat-continue").innerHTML = label;
    $("#chat-continue").disabled = !available;
    const next = $("#timeline-continue");
    next.innerHTML = label;
    next.hidden = state.chapters === 0 || !available;
    next.disabled = !available;
  };
  const unlockChapter = () => {
    if (state.chapters >= c.chapters.length) return;
    state.chapters++;
    save();
    renderChapters();
    $("#timeline-continue").scrollIntoView({ behavior: "smooth", block: "center" });
    toast(`Chapter ${state.chapters}: ${c.chapters[state.chapters - 1].title}`);
  };
  const unlockSite = () => {
    state.unlocked = true;
    save();
    $("#lock-screen").hidden = true;
    $("#site-shell").hidden = false;
    showChatMessages();
    renderChapters();
    $("#hero-title").focus?.({ preventScroll: true });
  };
  const setupLock = () => {
    const form = $("#lock-form");
    $("#lock-screen").hidden = false;
    $("#site-shell").hidden = true;
    $("#answer").value = "";
    window.scrollTo({ top: 0, behavior: "instant" });
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const value = $("#answer").value.toLowerCase().replace(/\s+/g, "");
      if (new RegExp(c.answerPattern, "i").test(value)) {
        $("#lock-feedback").textContent = "Correct. The network may rest now.";
        unlockSite();
        return;
      }
      const attempts = Number(form.dataset.attempts || 0) + 1;
      form.dataset.attempts = String(attempts);
      $("#lock-feedback").textContent = attempts >= 2 ? c.hint : "Ehn. Try again, I know you know this one.";
      $("#answer").select();
    });
  };
  const setupJar = () => {
    const button = $("#jar-button");
    button.addEventListener("click", () => {
      if (jarFinished) {
        state.jarIndex = 0;
        state.jarOrder = [];
        jarFinished = false;
        state.jarFinished = false;
        $("#note-label").textContent = "A note for you";
        $("#note-text").textContent = "Fresh notes. Your compliments subscription has renewed 🤭";
        save();
        toast("Jar refilled. Go on, take one.");
        return;
      }
      if (!state.jarOrder.length || state.jarIndex >= state.jarOrder.length) {
        state.jarOrder = c.jarNotes.map((_, index) => index).sort(() => Math.random() - .5);
        state.jarIndex = 0;
      }
      const noteIndex = state.jarOrder[state.jarIndex];
      $("#note-label").textContent = `Note ${state.jarIndex + 1} of ${c.jarNotes.length}`;
      $("#note-text").textContent = c.jarNotes[noteIndex];
      const card = $("#note-card");
      card.classList.remove("reveal");
      requestAnimationFrame(() => card.classList.add("reveal"));
      state.jarIndex++;
      if (state.jarIndex >= c.jarNotes.length) {
        jarFinished = true;
        state.jarFinished = true;
        state.jarIndex = 0;
        state.jarOrder = [];
        setTimeout(() => {
          if (jarFinished) {
            $("#note-label").textContent = "Every note delivered";
            $("#note-text").textContent = "Jar empty. Refilling... 🤭";
          }
        }, 950);
      }
      save();
    });
  };
  const setupTheme = () => {
    document.body.classList.toggle("dark", state.theme === "dark");
    document.body.classList.toggle("bts-mode", state.bts);
    $("#theme-toggle").textContent = state.theme === "dark" ? "☀" : "☾";
    $("#theme-toggle").addEventListener("click", () => {
      state.theme = state.theme === "dark" ? "light" : "dark";
      document.body.classList.toggle("dark", state.theme === "dark");
      $("#theme-toggle").textContent = state.theme === "dark" ? "☀" : "☾";
      save();
      toast(state.theme === "dark" ? "Night mode. Same Jesse, mood lighting." : "Pink is back. As it should be.");
    });
    $("#bts-toggle").setAttribute("aria-pressed", String(state.bts));
    document.body.classList.toggle("bts-mode", state.bts);
    $("#bts-toggle").addEventListener("click", () => {
      state.bts = !state.bts;
      document.body.classList.toggle("bts-mode", state.bts);
      $("#bts-toggle").setAttribute("aria-pressed", String(state.bts));
      $(".ambient").querySelectorAll(".floaty").forEach((item) => { item.textContent = state.bts ? "♥" : "✿"; });
      save();
      toast(state.bts ? "I purple you 💜" : "Back to pink. Still cute.");
    });
  };
  const setupPersonalNumbers = () => {
    const four = $("#lucky-four");
    const fourNote = $("#lucky-four-note");
    four.setAttribute("aria-expanded", String(state.luckyFourSeen));
    fourNote.hidden = !state.luckyFourSeen;
    four.addEventListener("click", () => {
      state.luckyFourSeen = !state.luckyFourSeen;
      four.setAttribute("aria-expanded", String(state.luckyFourSeen));
      fourNote.hidden = !state.luckyFourSeen;
      save();
      toast(state.luckyFourSeen ? "Lucky number 4, reserved for Ayo. 💗" : "The four is hiding again.");
    });
    const clueList = $("#four-clues");
    const clueProgress = $("#four-progress");
    const renderFourClues = () => {
      clueList.replaceChildren();
      c.luckyNumber.clues.forEach((clue, index) => {
        const item = document.createElement("button");
        item.type = "button";
        item.className = "four-clue";
        item.setAttribute("aria-expanded", String(state.fourClues.includes(index)));
        item.innerHTML = `<span>4.${index + 1}</span><small>${state.fourClues.includes(index) ? clue : "Tap to unfold"}</small>`;
        item.addEventListener("click", () => {
          if (state.fourClues.includes(index)) {
            state.fourClues = state.fourClues.filter((value) => value !== index);
          } else {
            state.fourClues = [...new Set([...state.fourClues, index])];
            burst(window.innerWidth / 2, item.getBoundingClientRect().top);
          }
          save();
          renderFourClues();
          if (state.fourClues.length === c.luckyNumber.clues.length) {
            toast("All four meanings unlocked. Four really is yours.");
          } else {
            toast(`${state.fourClues.length} of 4 clues found.`);
          }
        });
        clueList.append(item);
      });
      clueProgress.textContent = `${state.fourClues.length} of 4 four-clues unlocked`;
    };
    renderFourClues();

    let entered = [];
    const slots = $("#code-slots");
    const feedback = $("#code-feedback");
    const reveal = $("#code-reveal");
    reveal.textContent = c.loveCode.successMessage;
    const renderCode = () => {
      slots.replaceChildren();
      for (let index = 0; index < c.loveCode.code.length; index++) {
        const slot = document.createElement("span");
        slot.className = "code-slot";
        slot.textContent = entered[index] || "·";
        slots.append(slot);
      }
    };
    const unlockCode = () => {
      state.loveCodeUnlocked = true;
      reveal.hidden = false;
      feedback.textContent = "";
      save();
      toast("Code cracked. That’s a very long time to like someone. 💞");
    };
    c.loveCode.keypadDigits.forEach((digit) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "keypad-button";
      button.textContent = digit;
      button.setAttribute("aria-label", `Enter ${digit}`);
      button.disabled = state.loveCodeUnlocked;
      button.addEventListener("click", () => {
        if (state.loveCodeUnlocked || entered.length >= c.loveCode.code.length) return;
        entered.push(digit);
        renderCode();
        if (entered.length === c.loveCode.code.length) {
          if (entered.join("") === c.loveCode.code) {
            unlockCode();
            $("#number-pad").querySelectorAll("button").forEach((key) => { key.disabled = true; });
          } else {
            entered = [];
            feedback.textContent = c.loveCode.wrongMessage;
            renderCode();
            toast("That number didn’t quite unlock it. Try again.");
          }
        } else {
          feedback.textContent = `${entered.length} of ${c.loveCode.code.length} digits entered.`;
        }
      });
      $("#number-pad").append(button);
    });
    $("#code-clear").addEventListener("click", () => {
      if (state.loveCodeUnlocked) return;
      entered = [];
      feedback.textContent = "Fresh start. You’ve got this.";
      renderCode();
      toast("Code cleared.");
    });
    if (state.loveCodeUnlocked) {
      entered = c.loveCode.code.split("");
      reveal.textContent = c.loveCode.successMessage;
      reveal.hidden = false;
      $("#number-pad").querySelectorAll("button").forEach((key) => { key.disabled = true; });
    }
    renderCode();

    const perspectiveButton = $("#perspective-card");
    const perspectiveReveal = $("#perspective-reveal");
    perspectiveButton.setAttribute("aria-expanded", String(state.perspectiveSeen));
    perspectiveReveal.hidden = !state.perspectiveSeen;
    perspectiveButton.addEventListener("click", () => {
      state.perspectiveSeen = !state.perspectiveSeen;
      perspectiveButton.setAttribute("aria-expanded", String(state.perspectiveSeen));
      perspectiveReveal.hidden = !state.perspectiveSeen;
      save();
      toast(state.perspectiveSeen ? "You changed my mind about more than the show, ehn." : "That conversation can stay with us.");
    });
  };
  const setupHugs = () => {
    const count = $("#hug-count");
    const bear = $("#bear-hug");
    const update = () => {
      count.textContent = String(state.hugs);
      bear.disabled = state.hugs === 0;
      bear.textContent = state.hugs ? "Pay one: bear hug" : "Open a new account";
    };
    update();
    $("#side-hug").addEventListener("click", () => {
      $("#hug-visual").classList.remove("hugging");
      void $("#hug-visual").offsetWidth;
      $("#hug-visual").classList.add("shake");
      $("#hug-feedback").textContent = c.sideHugReply;
      setTimeout(() => $("#hug-visual").classList.remove("shake"), 400);
      toast("Application denied 😤");
    });
    bear.addEventListener("click", () => {
      if (state.hugs === 0) {
        state.hugs = 2;
        $("#hug-feedback").textContent = "New account opened. Same very generous interest rate.";
      } else {
        state.hugs--;
        $("#hug-feedback").textContent = c.bearHugReply;
      }
      const visual = $("#hug-visual");
      visual.classList.remove("hugging");
      void visual.offsetWidth;
      visual.classList.add("hugging");
      update();
      save();
      if (state.hugs === 0) $("#hug-feedback").textContent = "Balance zero. Opening new account.";
      toast(state.hugs === 0 ? "Balance zero. Opening new account." : "Bear hug delivered. No returns.");
    });
  };
  const setupHelpdesk = () => {
    $("#ticket-form").addEventListener("submit", (event) => {
      event.preventDefault();
      const problem = $("#ticket-problem").value.trim();
      if (!problem) {
        $("#ticket-problem").focus();
        return;
      }
      const response = c.ticketReplies[Math.floor(Math.random() * c.ticketReplies.length)];
      $("#ticket-reply").textContent = `“${problem}” — ${response}`;
      $("#ticket-problem").value = "";
      toast("Ticket received. Jesse is on it (emotionally).");
    });
  };
  const setupScoopGame = () => {
    const field = $("#scoop-playfield");
    const start = $("#scoop-start");
    const renderCount = () => {
      $("#scoop-count").textContent = `Scoops: ${scoopCount} / 7`;
    };
    const stopGame = () => {
      clearInterval(scoopTimer);
      scoopTimer = null;
      start.textContent = "Play again";
      start.disabled = false;
      $("#game-message").textContent = c.scoopMessage;
    };
    const addScoop = () => {
      if (scoopCount >= 7) return;
      const flavour = c.scoopFlavours[Math.floor(Math.random() * c.scoopFlavours.length)];
      const item = document.createElement("button");
      item.type = "button";
      item.className = `falling-scoop scoop-${flavour.replaceAll(" ", "-").replaceAll("&", "and")}`;
      item.style.left = `${8 + Math.random() * 78}%`;
      item.setAttribute("aria-label", `Catch ${flavour} scoop`);
      item.addEventListener("click", () => {
        if (item.dataset.caught) return;
        item.dataset.caught = "true";
        item.remove();
        scoopCount++;
        $("#scoop-flavour").textContent = `Flavour: ${flavour}`;
        renderCount();
        const scoop = document.createElement("span");
        scoop.className = `stack-scoop scoop-${flavour.replaceAll(" ", "-").replaceAll("&", "and")}`;
        $("#cone-stack").append(scoop);
        toast(`${flavour} caught. Nice hands.`);
        if (scoopCount >= 7) stopGame();
      });
      item.addEventListener("animationend", () => item.remove());
      field.append(item);
    };
    start.addEventListener("click", () => {
      clearInterval(scoopTimer);
      scoopCount = 0;
      $("#cone-stack").replaceChildren();
      field.replaceChildren();
      renderCount();
      $("#game-message").textContent = "";
      start.textContent = "Catching… tap each scoop!";
      start.disabled = true;
      addScoop();
      scoopTimer = setInterval(addScoop, 1050);
    });
  };
  const setupLetter = () => {
    const target = $("#letter-text");
    let started = false;
    const type = () => {
      if (started) return;
      started = true;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        target.textContent = c.letter;
        return;
      }
      let index = 0;
      const write = () => {
        target.textContent = c.letter.slice(0, index++);
        if (index <= c.letter.length) setTimeout(write, 24);
      };
      write();
    };
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          type();
        }
      }, { threshold: .22 });
      observer.observe($("#last-page"));
    } else {
      target.textContent = c.letter;
    }
  };
  const setupAmbient = () => {
    addAmbient();
    document.addEventListener("pointermove", (event) => {
      const glow = $(".cursor-glow");
      glow.style.left = `${event.clientX}px`;
      glow.style.top = `${event.clientY}px`;
    }, { passive: true });
    document.addEventListener("pointerdown", (event) => {
      if (event.target.closest("button, a, label, input, textarea, select")) burst(event.clientX, event.clientY);
    }, { passive: true });
    $("#bias-picker").addEventListener("change", (event) => {
      $("#bias-reaction").textContent = c.biasOptions[Number(event.target.value)].reaction;
      toast("Bias officially recorded. I respect your decision.");
    });
    $("#purple-heart").addEventListener("click", () => toast("I purple you 💜"));
  };
  document.addEventListener("DOMContentLoaded", () => {
    load();
    jarFinished = state.jarFinished;
    initContent();
    setupLock();
    setupTheme();
    setupPersonalNumbers();
    setupJar();
    setupHugs();
    setupHelpdesk();
    setupScoopGame();
    setupLetter();
    setupAmbient();
    renderChapters();
    $("#chat-continue").addEventListener("click", unlockChapter);
    $("#timeline-continue").addEventListener("click", unlockChapter);
    $("#wattpad-link").addEventListener("click", () => toast("Enjoy Last Seen. I’ll be pretending not to check if you’re reading."));
  });
})();
