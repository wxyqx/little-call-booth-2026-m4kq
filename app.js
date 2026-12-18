/* ==========================================================================
   Babyy Koo · The Never-Ending Call — interactions + EN / 中文 switching
   ========================================================================== */

(() => {
  "use strict";

  const root = document.documentElement;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  root.classList.add("js");

  /* ------------------------------------------------------------------------
     Language plumbing
     English is the canonical markup in index.html; i18n.js supplies Chinese.
     ------------------------------------------------------------------------ */
  const I18N = window.BABYY_I18N || {
    meta: { en: {}, zh: {} },
    attrs: { en: {}, zh: {} },
    runtime: { en: {}, zh: {} },
    zh: {}
  };
  let currentLang = root.dataset.lang === "zh" ? "zh" : "en";
  const copy = () => I18N.runtime[currentLang] || I18N.runtime.en;

  const i18nElements = $$("[data-i18n]");
  const i18nOriginals = new Map(i18nElements.map((element) => [element, element.innerHTML]));
  const ariaElements = $$("[data-i18n-aria]");
  const ariaOriginals = new Map(ariaElements.map((element) => [element, element.getAttribute("aria-label") || ""]));
  const metaDescription = $('meta[name="description"]');
  const ogTitle = $('meta[property="og:title"]');
  const ogDescription = $('meta[property="og:description"]');

  // Replaced by the feature modules below; applyLanguage calls them all.
  let refreshChartLanguage = () => {};
  let refreshWarmingLanguage = () => {};
  let renderBirthdayCopy = () => {};
  let renderStampCopy = () => {};
  let renderHangupCopy = () => {};

  /* ------------------------------------------------------------------------
     A sleepy music-box synthesized with Web Audio. The birthday edition opens
     with a music-box "Happy Birthday", then settles into the original
     lullaby — unchanged — on repeat.
     ------------------------------------------------------------------------ */
  class CallAudio {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.bus = null;
      this.enabled = false;
      this.timer = null;
      this.step = 0;
      this.nextTime = 0;
      this.stepDur = 60 / 76;
      this.melody = [
        "E5", "G5", "C6", "G5", "B5", "G5", "E5", null,
        "A5", "G5", "E5", "D5", "C5", null, "G4", null,
        "E5", "G5", "C6", "E6", "D6", "C6", "G5", null,
        "A5", "F5", "E5", "D5", "C5", null, "C5", null
      ];
      this.roots = ["C3", "E2", "A2", "C3", "C3", "G2", "F2", "C3"];
      this.chords = [
        ["C3", "G3", "E4"], ["E2", "B2", "G3"], ["A2", "E3", "C4"], ["C3", "G3", "E4"],
        ["C3", "G3", "E4"], ["G2", "D3", "B3"], ["F2", "C3", "A3"], ["C3", "G3", "E4"]
      ];
      // "Happy Birthday" in C, written as [beat, note, beats held]. It plays once
      // at the very beginning; the original 32-step lullaby then takes over.
      this.birthdayNotes = [
        [0, "G4", 0.75], [0.75, "G4", 0.25], [1, "A4", 1], [2, "G4", 1], [3, "C5", 1], [4, "B4", 2],
        [6, "G4", 0.75], [6.75, "G4", 0.25], [7, "A4", 1], [8, "G4", 1], [9, "D5", 1], [10, "C5", 2],
        [12, "G4", 0.75], [12.75, "G4", 0.25], [13, "G5", 1], [14, "E5", 1], [15, "C5", 1], [16, "D5", 1], [17, "C5", 2],
        [19, "F5", 0.75], [19.75, "F5", 0.25], [20, "E5", 1], [21, "C5", 1], [22, "D5", 1], [23, "C5", 2]
      ];
      this.birthdayChords = [
        ["C3", "G3", "E4"], ["G2", "D3", "B3"], ["C3", "G3", "E4"], ["G2", "D3", "B3"],
        ["C3", "G3", "E4"], ["C3", "G3", "E4"], ["F2", "C3", "A3"], ["C3", "G3", "E4"], ["C3", "G3", "E4"]
      ];
      this.birthdayRoots = ["C3", "G2", "C3", "G2", "C3", "C3", "F2", "C3", "C3"];
      this.introTick = 0;
      this.introLength = 102; // 25.5 beats, scheduled in quarter-beat ticks
      this.inIntro = false;
      this.freqs = {
        E2: 82.41, F2: 87.31, G2: 98.0, A2: 110.0, B2: 123.47,
        C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.0, A3: 220.0, B3: 246.94,
        C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
        C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0, B5: 987.77,
        C6: 1046.5, D6: 1174.66, E6: 1318.51
      };
    }

    ensure() {
      if (this.ctx) return;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) throw new Error("Web Audio is not supported in this browser.");

      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0;

      const lowpass = this.ctx.createBiquadFilter();
      lowpass.type = "lowpass";
      lowpass.frequency.value = 3100;
      lowpass.Q.value = 0.35;
      this.master.connect(lowpass);
      lowpass.connect(this.ctx.destination);

      this.bus = this.ctx.createGain();
      this.bus.gain.value = 0.9;
      this.bus.connect(this.master);

      // A little dotted-eight delay gives the music box its bedroom glow.
      const delay = this.ctx.createDelay(1.0);
      delay.delayTime.value = 0.39;
      const feedback = this.ctx.createGain();
      feedback.gain.value = 0.22;
      const wet = this.ctx.createGain();
      wet.gain.value = 0.2;
      this.bus.connect(delay);
      delay.connect(feedback);
      feedback.connect(delay);
      delay.connect(wet);
      wet.connect(this.master);
    }

    async start() {
      this.ensure();
      await this.ctx.resume();
      if (this.enabled) return;
      this.enabled = true;

      const now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setValueAtTime(Math.max(this.master.gain.value, 0.0001), now);
      this.master.gain.exponentialRampToValueAtTime(0.72, now + 0.65);

      this.step = 0;
      this.nextTime = now + 0.14;
      this.introTick = 0;
      this.inIntro = true;
      this.schedule();
      this.timer = window.setInterval(() => this.schedule(), 90);
    }

    stop() {
      this.enabled = false;
      if (this.timer) {
        window.clearInterval(this.timer);
        this.timer = null;
      }
      if (this.ctx && this.master) {
        const now = this.ctx.currentTime;
        this.master.gain.cancelScheduledValues(now);
        this.master.gain.setTargetAtTime(0.0001, now, 0.12);
      }
    }

    schedule() {
      if (!this.enabled || !this.ctx) return;
      const horizon = this.ctx.currentTime + 0.58;
      while (this.nextTime < horizon) {
        const step = this.step;
        const time = this.nextTime;

        if (this.inIntro) {
          this.scheduleBirthdayTick(this.introTick, time);
          this.introTick += 1;
          if (this.introTick >= this.introLength) {
            this.inIntro = false;
            this.step = 0;
          }
          this.nextTime += this.stepDur * 0.25;
          continue;
        }

        const noteName = this.melody[step];

        if (noteName) {
          const frequency = this.freqs[noteName];
          this.tone(frequency, time, 0.07, 0.022, 1.75, "triangle", this.bus);
          this.tone(frequency * 2, time, 0.012, 0.024, 0.95, "sine", this.bus);
        }

        if (step % 4 === 0) {
          const bar = Math.floor(step / 4);
          this.chords[bar].forEach((name, index) => {
            this.tone(this.freqs[name], time + index * 0.03, 0.015, 0.55, 3.1, "sine", this.bus);
          });
          this.tone(this.freqs[this.roots[bar]], time, 0.034, 0.15, 2.7, "sine", this.bus);
        }

        this.step = (step + 1) % this.melody.length;
        this.nextTime += this.stepDur;
      }
    }

    scheduleBirthdayTick(tick, time) {
      const beat = tick * 0.25;
      this.birthdayNotes.forEach(([noteBeat, noteName, beats]) => {
        if (Math.abs(noteBeat - beat) > 0.001) return;
        const frequency = this.freqs[noteName];
        if (!frequency) return;
        const decay = Math.min(1.9, 0.85 + beats * 0.55);
        this.tone(frequency, time, 0.064, 0.02, decay, "triangle", this.bus);
        this.tone(frequency * 2, time, 0.011, 0.022, 0.95, "sine", this.bus);
      });
      const bar = beat / 3;
      if (Math.abs(bar - Math.round(bar)) > 0.001) return;
      const barIndex = Math.round(bar);
      const chord = this.birthdayChords[barIndex];
      if (!chord) return;
      chord.forEach((name, index) => {
        this.tone(this.freqs[name], time + index * 0.03, 0.014, 0.5, 2.8, "sine", this.bus);
      });
      this.tone(this.freqs[this.birthdayRoots[barIndex]], time, 0.032, 0.15, 2.4, "sine", this.bus);
    }

    tone(frequency, time, peak, attack, decay, type = "sine", destination = null) {
      const ctx = this.ctx;
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(frequency, time);
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(peak, time + attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + attack + decay);
      osc.connect(gain);
      gain.connect(destination || this.bus);
      osc.start(time);
      osc.stop(time + attack + decay + 0.08);
    }

    blip(frequency = 600, duration = 0.1, volume = 0.045) {
      if (!this.enabled || !this.ctx) return;
      this.tone(frequency, this.ctx.currentTime, volume, 0.008, duration, "sine", this.master);
    }

    pickup() {
      if (!this.enabled || !this.ctx) return;
      const t = this.ctx.currentTime;
      this.tone(659.25, t, 0.065, 0.015, 0.23, "sine", this.bus);
      this.tone(880.0, t + 0.12, 0.055, 0.015, 0.32, "sine", this.bus);
    }

    stamp() {
      if (!this.enabled || !this.ctx) return;
      const ctx = this.ctx;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(150, t);
      osc.frequency.exponentialRampToValueAtTime(55, t + 0.2);
      gain.gain.setValueAtTime(0.28, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(t);
      osc.stop(t + 0.32);

      [523.25, 659.25, 783.99].forEach((frequency, index) => {
        this.tone(frequency, t + 0.07 + index * 0.07, 0.042, 0.01, 0.28, "sine", this.bus);
      });
    }
  }

  const callAudio = new CallAudio();

  /* ------------------------------------------------------------------------
     Header + days on the line
     ------------------------------------------------------------------------ */
  const header = $("#siteHeader");
  let scrollTicking = false;
  const updateHeader = () => {
    const threshold = Math.min(window.innerHeight * 0.68, 560);
    if (header) header.classList.toggle("is-scrolled", window.scrollY > threshold);
    scrollTicking = false;
  };
  window.addEventListener("scroll", () => {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(updateHeader);
  }, { passive: true });
  updateHeader();

  const onAirDays = $$(".on-air-days");
  if (onAirDays.length) {
    const start = new Date(2026, 3, 22); // local calendar day, 2026-04-22
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const days = Math.floor((today.getTime() - start.getTime()) / 86400000) + 1;
    onAirDays.forEach((element) => { element.textContent = String(Math.max(1, days)); });
  }

  /* ------------------------------------------------------------------------
     Reveal on scroll
     ------------------------------------------------------------------------ */
  const revealElements = $$("[data-reveal]");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealElements.forEach((element) => element.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    revealElements.forEach((element) => revealObserver.observe(element));
  }

  /* ------------------------------------------------------------------------
     Sound: birthday lullaby with autostart on the first real gesture
     ------------------------------------------------------------------------ */
  const soundButton = $("#soundToggle");
  const soundLabel = soundButton ? $(".sound-toggle__label", soundButton) : null;
  const birthdayMusicButton = $("#birthdayMusicBtn");
  let soundOn = false;
  let soundPending = false;
  let soundNoticeTimer = null;

  const renderSoundUI = () => {
    const sound = copy().sound;
    if (soundButton) {
      soundButton.classList.toggle("is-on", soundOn);
      soundButton.setAttribute("aria-pressed", soundOn ? "true" : "false");
      soundButton.setAttribute("aria-label", soundOn ? sound.ariaOn : sound.ariaOff);
      if (soundLabel) soundLabel.textContent = soundOn ? sound.labelOn : sound.labelOff;
    }
    if (birthdayMusicButton) {
      birthdayMusicButton.classList.toggle("is-playing", soundOn);
      birthdayMusicButton.setAttribute("aria-pressed", soundOn ? "true" : "false");
      birthdayMusicButton.setAttribute("aria-label", soundOn ? sound.ariaOn : sound.ariaOff);
    }
  };

  const startSound = async () => {
    if (soundOn || soundPending) return;
    soundPending = true;
    try {
      await callAudio.start();
      soundPending = false;
      soundOn = true;
      if (soundNoticeTimer) window.clearTimeout(soundNoticeTimer);
      renderSoundUI();
    } catch (error) {
      soundPending = false;
      soundOn = false;
      callAudio.stop();
      renderSoundUI();
      if (soundLabel) soundLabel.textContent = copy().sound.unavailable;
      if (soundNoticeTimer) window.clearTimeout(soundNoticeTimer);
      soundNoticeTimer = window.setTimeout(() => {
        if (!soundOn) renderSoundUI();
      }, 2600);
    }
  };

  const stopSound = () => {
    callAudio.stop();
    soundOn = false;
    renderSoundUI();
  };

  const toggleSound = () => {
    if (soundPending) return;
    if (soundOn) stopSound();
    else void startSound();
  };

  if (soundButton) soundButton.addEventListener("click", toggleSound);
  if (birthdayMusicButton) birthdayMusicButton.addEventListener("click", toggleSound);

  let soundAutostartArmed = true;
  const isAudioButton = (target) => target instanceof Element && !!target.closest("#soundToggle, #birthdayMusicBtn");
  const detachSoundAutostart = () => {
    if (!soundAutostartArmed) return;
    soundAutostartArmed = false;
    document.removeEventListener("pointerdown", handleFirstSoundPointer, true);
    document.removeEventListener("keydown", handleFirstSoundKey, true);
  };
  const handleFirstSoundPointer = (event) => {
    detachSoundAutostart();
    if (isAudioButton(event.target)) return;
    if (!soundOn && !soundPending) void startSound();
  };
  const handleFirstSoundKey = (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    detachSoundAutostart();
    if (isAudioButton(event.target)) return;
    if (!soundOn && !soundPending) void startSound();
  };
  // Browsers only allow audio after a gesture. The first tap / Enter / Space
  // starts the birthday music; clicking a music control is left to its own toggle.
  document.addEventListener("pointerdown", handleFirstSoundPointer, { capture: true, passive: true });
  document.addEventListener("keydown", handleFirstSoundKey, true);

  window.addEventListener("pagehide", () => callAudio.stop());
  window.addEventListener("pageshow", (event) => {
    if (!event.persisted) return;
    callAudio.stop();
    soundOn = false;
    soundPending = false;
    renderSoundUI();
  });

  /* ------------------------------------------------------------------------
     The five little channels
     ------------------------------------------------------------------------ */
  const tabs = $$('[role="tab"]');
  const tabPanels = $$('[role="tabpanel"]');
  const screenTitle = $("#screenTitle");
  const screenHint = $("#screenHint");
  let activeTab = 0;
  let tabsInitialised = false;

  const renderActiveScreen = () => {
    const channel = copy().channels && copy().channels[activeTab];
    if (!channel) return;
    if (screenTitle) screenTitle.textContent = channel.screenTitle;
    if (screenHint) screenHint.textContent = channel.screenHint;
  };

  const selectTab = (index, options = {}) => {
    if (!tabs.length) return;
    const total = tabs.length;
    const nextIndex = ((index % total) + total) % total;
    activeTab = nextIndex;

    tabs.forEach((tab, tabIndex) => {
      const selected = tabIndex === nextIndex;
      tab.setAttribute("aria-selected", selected ? "true" : "false");
      tab.tabIndex = selected ? 0 : -1;
    });

    tabPanels.forEach((panel, panelIndex) => {
      const tab = tabs[panelIndex];
      const isActive = panelIndex === nextIndex && tab && tab.getAttribute("aria-controls") === panel.id;
      if (!isActive) {
        panel.hidden = true;
        return;
      }
      panel.hidden = false;
      panel.classList.remove("is-entering");
      // Force a reflow so the card-in animation replays every time.
      void panel.offsetWidth;
      panel.classList.add("is-entering");
    });

    renderActiveScreen();

    const currentTab = tabs[nextIndex];
    if (options.focus) currentTab.focus();
    if (options.sound !== false && tabsInitialised) {
      callAudio.blip(460 + nextIndex * 55, 0.11, 0.042);
    }
    tabsInitialised = true;
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => selectTab(index));
    tab.addEventListener("keydown", (event) => {
      let target = null;
      switch (event.key) {
        case "ArrowDown":
        case "ArrowRight":
          target = index + 1;
          break;
        case "ArrowUp":
        case "ArrowLeft":
          target = index - 1;
          break;
        case "Home":
          target = 0;
          break;
        case "End":
          target = tabs.length - 1;
          break;
        default:
          return;
      }
      event.preventDefault();
      selectTab(target, { focus: true });
    });
  });
  selectTab(0, { sound: false });
  tabsInitialised = true;

  // Answering the hero phone gives the illustration a tiny wiggle.
  const answerButton = $("#answerCall");
  const heroVisual = $("#heroVisual");
  if (answerButton && heroVisual) {
    answerButton.addEventListener("click", () => {
      callAudio.pickup();
      if (reduceMotion) return;
      heroVisual.classList.remove("is-ringing");
      void heroVisual.offsetWidth;
      heroVisual.classList.add("is-ringing");
      window.setTimeout(() => heroVisual.classList.remove("is-ringing"), 1150);
    });
  }

  /* ------------------------------------------------------------------------
     Receipt: zigzag paper edge + count-up numbers
     ------------------------------------------------------------------------ */
  const receipt = $("#loveReceipt");
  const receiptShadow = $(".receipt-shadow");

  const applyReceiptClip = () => {
    if (!receipt || !receiptShadow) return;
    const width = receipt.offsetWidth;
    const height = receipt.offsetHeight;
    if (!width || !height) return;

    const teeth = Math.max(15, Math.round(width / 15));
    const tooth = width / teeth;
    const amplitude = width < 480 ? 7 : 9;
    const points = [`0 ${amplitude}`];

    for (let i = 0; i < teeth; i += 1) {
      points.push(`${((i + 0.5) * tooth).toFixed(2)} 0`);
      points.push(`${((i + 1) * tooth).toFixed(2)} ${amplitude}`);
    }
    points.push(`${width} ${height - amplitude}`);
    for (let i = teeth - 1; i >= 0; i -= 1) {
      points.push(`${((i + 0.5) * tooth).toFixed(2)} ${height}`);
      points.push(`${(i * tooth).toFixed(2)} ${height - amplitude}`);
    }

    const clip = `polygon(${points.join(",")})`;
    receipt.style.clipPath = clip;
    receiptShadow.style.width = `${width}px`;
    receiptShadow.style.height = `${height}px`;
    receiptShadow.style.clipPath = clip;
  };

  if (receipt && receiptShadow) {
    applyReceiptClip();
    window.addEventListener("load", applyReceiptClip);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(applyReceiptClip).catch(() => {});
    }
    if ("ResizeObserver" in window) {
      const receiptResizeObserver = new ResizeObserver(applyReceiptClip);
      receiptResizeObserver.observe(receipt);
    } else {
      window.addEventListener("resize", applyReceiptClip);
    }
  }

  const counters = $$(".count", receipt || document);
  const formatNumber = (value) => Number(value).toLocaleString("en-US");
  const playCounters = () => {
    if (reduceMotion) {
      counters.forEach((counter) => { counter.textContent = formatNumber(counter.dataset.count); });
      return;
    }
    const startedAt = performance.now();
    const duration = 1100;
    const step = (now) => {
      let allDone = true;
      counters.forEach((counter, index) => {
        const target = Number(counter.dataset.count);
        const progress = Math.min(1, Math.max(0, (now - startedAt - index * 85) / duration));
        if (progress < 1) allDone = false;
        const eased = 1 - Math.pow(1 - progress, 3);
        counter.textContent = formatNumber(Math.round(target * eased));
      });
      if (!allDone) {
        window.requestAnimationFrame(step);
      } else {
        counters.forEach((counter) => { counter.textContent = formatNumber(counter.dataset.count); });
      }
    };
    window.requestAnimationFrame(step);
  };

  if (counters.length && receipt) {
    if (!reduceMotion && "IntersectionObserver" in window) {
      counters.forEach((counter) => { counter.textContent = "0"; });
      const counterObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          observer.disconnect();
          playCounters();
        });
      }, { threshold: 0.3 });
      counterObserver.observe(receipt);
    } else {
      counters.forEach((counter) => { counter.textContent = formatNumber(counter.dataset.count); });
    }
  }

  /* ------------------------------------------------------------------------
     The 24-hour love clock
     ------------------------------------------------------------------------ */
  const hourChart = $("#hourChart");
  const chartBars = $("#chartBars");
  const chartLabels = $("#chartLabels");
  const chartReadout = $("#chartReadout");
  const chartCard = hourChart ? hourChart.closest(".clock-card") : null;

  if (hourChart && chartBars && chartLabels && chartReadout) {
    const hours = (hourChart.dataset.hours || "").split(",").map((value) => Number(value.trim()));
    const maxCount = Math.max(...hours);
    const maxBarHeight = 168;
    const barElements = [];

    const readoutFor = (hour) => {
      const c = copy().chart;
      const count = hours[hour];
      let suffix = "";
      if (hour >= 22 || hour <= 1) suffix = c.suffixPeak;
      else if (count === 0) suffix = c.suffixZero;
      else if (hour >= 5 && hour <= 8) suffix = c.suffixMorning;
      else if (hour >= 12 && hour <= 13) suffix = c.suffixLunch;
      return `${String(hour).padStart(2, "0")}:00 · ${formatNumber(count)} ${c.readoutUnit}${suffix}`;
    };
    const defaultReadout = () => copy().chart.defaultReadout;

    const barFragment = document.createDocumentFragment();
    const labelFragment = document.createDocumentFragment();

    hours.forEach((count, hour) => {
      const bar = document.createElement("button");
      bar.type = "button";
      bar.className = "clock__bar";
      bar.style.setProperty("--i", String(hour));
      const height = count === 0 ? 4 : Math.max(7, Math.round((count / maxCount) * maxBarHeight));
      bar.style.setProperty("--h", `${height}px`);
      bar.dataset.count = String(count);
      bar.dataset.hour = String(hour);
      bar.dataset.level = count === 0 ? "zero" : (hour >= 22 || hour <= 1 ? "peak" : (hour >= 20 ? "late" : ""));
      bar.addEventListener("pointerenter", () => { chartReadout.textContent = readoutFor(hour); });
      bar.addEventListener("focus", () => { chartReadout.textContent = readoutFor(hour); });
      bar.addEventListener("click", () => { chartReadout.textContent = readoutFor(hour); });
      bar.addEventListener("blur", () => { chartReadout.textContent = defaultReadout(); });
      bar.addEventListener("pointerleave", () => {
        if (document.activeElement !== bar) chartReadout.textContent = defaultReadout();
      });
      barElements.push(bar);
      barFragment.appendChild(bar);

      const label = document.createElement("span");
      label.className = "clock__label";
      const isMajor = hour % 6 === 0 || hour === 23;
      label.textContent = String(hour).padStart(2, "0");
      if (!isMajor) label.classList.add("clock__label--blank");
      labelFragment.appendChild(label);
    });

    chartBars.appendChild(barFragment);
    chartLabels.appendChild(labelFragment);
    const fallback = $(".clock__fallback", hourChart);
    if (fallback) fallback.remove();

    refreshChartLanguage = () => {
      const chartCopy = copy().chart;
      chartReadout.textContent = defaultReadout();
      barElements.forEach((bar) => {
        const hour = Number(bar.dataset.hour);
        bar.setAttribute("aria-label", `${String(hour).padStart(2, "0")}:00, ${formatNumber(hours[hour])} ${chartCopy.barUnit}`);
      });
      const active = document.activeElement;
      if (active && active.classList && active.classList.contains("clock__bar")) {
        chartReadout.textContent = readoutFor(Number(active.dataset.hour));
      }
    };
    refreshChartLanguage();

    if (reduceMotion || !("IntersectionObserver" in window)) {
      hourChart.classList.add("is-ready");
    } else {
      const chartObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          hourChart.classList.add("is-ready");
          observer.disconnect();
        });
      }, { threshold: 0.25 });
      chartObserver.observe(chartCard || hourChart);
    }
  }

  /* ------------------------------------------------------------------------
     How we warmed up: a small two-series chart, entirely data-driven
     ------------------------------------------------------------------------ */
  const warmChartSvg = $("#warmChartSvg");
  const warmChartMonths = $("#warmChartMonths");
  const warmChartCanvas = $("#warmChartCanvas");
  const warmChartFallback = $("#warmChartFallback");
  const warmReadout = $("#warmReadout");

  if (warmChartSvg && warmChartMonths && warmChartCanvas && warmReadout) {
    const W = 760;
    const left = 64;
    const right = 704;
    const baseY = 230;
    const topY = 42;
    const maxLove = 45;
    const warmingData = copy().warming;
    const count = warmingData.loveRate.length;
    const xFor = (index) => left + ((right - left) * index) / (count - 1);
    const yFor = (value) => baseY - (value / maxLove) * (baseY - topY);
    const maxPerDay = Math.max(...warmingData.perDay);
    const xs = warmingData.loveRate.map((_, index) => xFor(index));
    const ys = warmingData.loveRate.map((value) => yFor(value));
    const barHeights = warmingData.perDay.map((value) => (value / maxPerDay) * 66);
    const linePath = xs.map((x, index) => `${index === 0 ? "M" : "L"}${x} ${ys[index].toFixed(1)}`).join(" ");
    const areaPath = `M${left} ${baseY} ${xs.map((x, index) => `L${x} ${ys[index].toFixed(1)}`).join(" ")} L${right} ${baseY} Z`;
    const gridValues = [0, 15, 30, 45];
    const grid = gridValues.map((value) => {
      const y = yFor(value);
      return `<line x1="${left - 12}" y1="${y}" x2="${right + 18}" y2="${y}" stroke="#3C2A32" stroke-opacity=".14" stroke-width="2" stroke-dasharray="3 9" stroke-linecap="round"/>` +
        `<text x="${left - 20}" y="${y + 4}" text-anchor="end" font-family="Arial,Helvetica,sans-serif" font-size="11" font-weight="700" fill="#8B7368">${value}</text>`;
    }).join("");
    const bars = xs.map((x, index) => `<rect class="warm-bar" data-month="${index}" x="${(x - 13).toFixed(1)}" y="${(baseY - barHeights[index]).toFixed(1)}" width="26" height="${barHeights[index].toFixed(1)}" rx="8" fill="#B6D6CA" opacity=".82"/>`).join("");
    const points = xs.map((x, index) => `<circle class="warm-point" data-month="${index}" cx="${x}" cy="${ys[index].toFixed(1)}" r="6.5" fill="#FFF9EC" stroke="#E8685F" stroke-width="4"/>`).join("");

    warmChartSvg.innerHTML = [
      `<defs><linearGradient id="warmingArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F17865" stop-opacity=".28"/><stop offset="1" stop-color="#F17865" stop-opacity="0"/></linearGradient></defs>`,
      grid,
      `<path d="${areaPath}" fill="url(#warmingArea)"/>`,
      bars,
      `<path d="${linePath}" fill="none" stroke="#E8685F" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
      points
    ].join("");
    warmChartCanvas.hidden = false;
    if (warmChartFallback) warmChartFallback.remove();

    const monthButtons = [];
    const setActiveMonth = (index) => {
      monthButtons.forEach((button, buttonIndex) => button.classList.toggle("is-active", buttonIndex === index));
      warmChartSvg.querySelectorAll(".warm-point, .warm-bar").forEach((element) => {
        element.classList.toggle("is-active", Number(element.dataset.month) === index);
      });
      warmReadout.textContent = copy().warming.monthReadout(index);
    };
    const resetWarmReadout = () => {
      monthButtons.forEach((button) => button.classList.remove("is-active"));
      warmChartSvg.querySelectorAll(".warm-point, .warm-bar").forEach((element) => element.classList.remove("is-active"));
      warmReadout.textContent = copy().warming.defaultReadout;
    };

    xs.forEach((x, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "warm-month";
      button.style.left = `${((x / W) * 100).toFixed(3)}%`;
      button.dataset.month = String(index);
      button.innerHTML = "<span class=\"warm-month__label\"></span>";
      button.addEventListener("pointerenter", () => setActiveMonth(index));
      button.addEventListener("focus", () => setActiveMonth(index));
      button.addEventListener("click", () => setActiveMonth(index));
      button.addEventListener("pointerleave", () => {
        if (document.activeElement !== button) resetWarmReadout();
      });
      button.addEventListener("blur", resetWarmReadout);
      monthButtons.push(button);
      warmChartMonths.appendChild(button);
    });

    refreshWarmingLanguage = () => {
      const warming = copy().warming;
      monthButtons.forEach((button, index) => {
        const label = button.querySelector(".warm-month__label");
        if (label) label.textContent = warming.shortMonths[index];
        button.setAttribute("aria-label", warming.monthReadout(index));
      });
      resetWarmReadout();
    };
    refreshWarmingLanguage();
  }

  /* ------------------------------------------------------------------------
     Boarding pass: the promise stamp + letter
     ------------------------------------------------------------------------ */
  const stampButton = $("#stampBtn");
  const ticket = $("#boardingPass");
  const loveLetter = $("#loveLetter");
  const ticketHelper = $("#ticketHelper");
  const stampStatus = $("#stampStatus");
  const stampLabel = stampButton ? $(".stamp-btn__label", stampButton) : null;
  let stamped = false;

  renderStampCopy = () => {
    const stamp = copy().stamp;
    if (stampLabel) stampLabel.textContent = stamped ? stamp.btnDone : stamp.btn;
    if (ticketHelper) ticketHelper.textContent = stamped ? stamp.helperDone : stamp.helperIdle;
    if (stampStatus) stampStatus.textContent = stamped ? stamp.status : "";
  };
  renderStampCopy();

  const burstHearts = (x, y, count = 20) => {
    if (reduceMotion) return;
    const colors = ["#E85F59", "#F6CA61", "#FFF5E1", "#F29A8E", "#C776A3"];
    const glyphs = ["♥", "♡", "✦"];
    for (let i = 0; i < count; i += 1) {
      const heart = document.createElement("span");
      heart.className = "heart-burst";
      heart.setAttribute("aria-hidden", "true");
      heart.textContent = glyphs[i % glyphs.length];
      heart.style.left = `${x}px`;
      heart.style.top = `${y}px`;
      heart.style.color = colors[i % colors.length];
      heart.style.fontSize = `${13 + Math.random() * 15}px`;
      heart.style.setProperty("--dx", `${(Math.random() - 0.5) * 280}px`);
      heart.style.setProperty("--dy", `${-40 - Math.random() * 210}px`);
      heart.style.setProperty("--rot", `${(Math.random() - 0.5) * 120}deg`);
      heart.style.setProperty("--s", (0.8 + Math.random() * 0.8).toFixed(2));
      document.body.appendChild(heart);
      heart.addEventListener("animationend", () => heart.remove(), { once: true });
      window.setTimeout(() => heart.remove(), 1600);
    }
  };

  if (stampButton && ticket && loveLetter) {
    stampButton.addEventListener("click", () => {
      if (stamped) return;
      stamped = true;

      ticket.classList.add("is-stamped");
      stampButton.classList.add("is-stamped");
      stampButton.disabled = true;
      stampButton.setAttribute("aria-expanded", "true");
      renderStampCopy();

      loveLetter.hidden = false;
      window.requestAnimationFrame(() => loveLetter.classList.add("is-visible"));

      const rect = stampButton.getBoundingClientRect();
      burstHearts(rect.left + rect.width / 2, rect.top + rect.height / 2, 24);
      callAudio.stamp();

      if (!reduceMotion) {
        window.setTimeout(() => {
          loveLetter.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }, 520);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Footer: the hang-up button that refuses to hang up
     ------------------------------------------------------------------------ */
  const hangupButton = $("#hangupBtn");
  const hangupMessage = $("#hangupMsg");
  let hangupIndex = 0;

  renderHangupCopy = () => {
    const hangup = copy().hangup;
    if (hangupButton) hangupButton.textContent = hangupIndex > 0 ? hangup.deniedBtn : hangup.btn;
    if (hangupMessage) {
      hangupMessage.textContent = hangupIndex > 0
        ? hangup.replies[(hangupIndex - 1) % hangup.replies.length]
        : hangup.initial;
    }
  };
  renderHangupCopy();

  if (hangupButton && hangupMessage) {
    hangupButton.addEventListener("click", () => {
      hangupIndex += 1;
      hangupButton.classList.remove("is-denied");
      void hangupButton.offsetWidth;
      hangupButton.classList.add("is-denied");
      renderHangupCopy();
      callAudio.blip(240, 0.15, 0.06);
      window.setTimeout(() => hangupButton.classList.remove("is-denied"), 720);
    });
  }

  /* ------------------------------------------------------------------------
     Birthday chapter: candles, a wish to write, and a sealed-wish link.
     The wish is encoded into the URL itself — no server, no storage.
     ------------------------------------------------------------------------ */
  const birthdaySection = $("#birthday");
  const wishButton = $("#wishBtn");
  const wishLabel = wishButton ? $(".wish-btn__label", wishButton) : null;
  const wishNote = $("#wishNote");
  const wishMaker = $("#wishMaker");
  const wishInput = $("#wishInput");
  const wishCount = $("#wishCount");
  const wishSealBtn = $("#wishSeal");
  const wishError = $("#wishError");
  const wishLetter = $("#wishLetter");
  const wishLetterText = $("#wishLetterText");
  const wishShareBtn = $("#wishShareBtn");
  const wishShareLabel = $("#wishShareLabel");
  const wishCopyLinkBtn = $("#wishCopyLinkBtn");
  const wishCopyTextBtn = $("#wishCopyTextBtn");
  const wishLink = $("#wishLink");
  const wishShareNote = $("#wishShareNote");
  const wishLocalWarn = $("#wishLocalWarn");
  const wishEditBtn = $("#wishEditBtn");
  const wishArrival = $("#wishArrival");
  const wishArrivalCard = wishArrival ? $(".wish-arrival__card", wishArrival) : null;
  const wishArrivalClose = $("#wishArrivalClose");
  const wishArrivalOpening = $("#wishArrivalOpening");
  const wishArrivalReveal = $("#wishArrivalReveal");
  const wishOpenBtn = $("#wishOpenBtn");
  const wishArrivalText = $("#wishArrivalText");
  const wishArrivalKeep = $("#wishArrivalKeep");
  const wishArrivalCopy = $("#wishArrivalCopy");
  const wishArrivalStatus = $("#wishArrivalStatus");
  const wishAgainBtn = $("#wishAgainBtn");

  const WISH_MAX = 240;
  const isLocalFile = window.location.protocol === "file:";
  const canNativeShare = typeof navigator.share === "function";
  let wished = false;
  let wishStage = "idle";
  let wishText = "";
  let wishUrl = "";
  let wishErrorKey = "";
  let wishStatusKey = "";
  let wishStatusTimer = 0;
  let arrivalWish = null;
  let arrivalStatusKey = "";
  let arrivalStatusTimer = 0;
  let previousFocus = null;

  const encodeWishUrl = (text) => {
    const payload = { v: 1, lang: currentLang === "zh" ? "zh" : "en", text };
    const bytes = new TextEncoder().encode(JSON.stringify(payload));
    let binary = "";
    bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
    const token = btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    return `${window.location.href.split("#")[0]}#wish=${token}`;
  };

  const readWishFromHash = () => {
    if (!window.location.hash.startsWith("#wish=")) return null;
    try {
      const token = decodeURIComponent(window.location.hash.slice(6));
      let base64 = token.replace(/-/g, "+").replace(/_/g, "/");
      while (base64.length % 4) base64 += "=";
      const binary = atob(base64);
      const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
      const payload = JSON.parse(new TextDecoder().decode(bytes));
      if (!payload || payload.v !== 1 || typeof payload.text !== "string") return null;
      const text = payload.text.trim();
      if (!text || text.length > 400) return null;
      return { text, lang: payload.lang === "zh" ? "zh" : "en" };
    } catch (error) {
      return null;
    }
  };

  const incomingWish = readWishFromHash();

  const writeClipboard = async (text) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (error) { /* fall through to the older clipboard path */ }
    try {
      const temporary = document.createElement("textarea");
      temporary.value = text;
      temporary.setAttribute("readonly", "");
      temporary.style.position = "fixed";
      temporary.style.top = "0";
      temporary.style.left = "-9999px";
      document.body.appendChild(temporary);
      temporary.select();
      const copied = document.execCommand("copy");
      temporary.remove();
      return copied;
    } catch (error) {
      return false;
    }
  };

  const setWishStatus = (key) => {
    wishStatusKey = key || "";
    if (wishStatusTimer) window.clearTimeout(wishStatusTimer);
    if (wishShareNote) wishShareNote.textContent = wishStatusKey ? copy().wish[wishStatusKey] : "";
    if (wishStatusKey) {
      wishStatusTimer = window.setTimeout(() => {
        wishStatusKey = "";
        if (wishShareNote) wishShareNote.textContent = "";
      }, 5200);
    }
  };

  const setArrivalStatus = (key) => {
    arrivalStatusKey = key || "";
    if (arrivalStatusTimer) window.clearTimeout(arrivalStatusTimer);
    if (wishArrivalStatus) wishArrivalStatus.textContent = arrivalStatusKey ? copy().wish.arrival[arrivalStatusKey] : "";
    if (arrivalStatusKey) {
      arrivalStatusTimer = window.setTimeout(() => {
        arrivalStatusKey = "";
        if (wishArrivalStatus) wishArrivalStatus.textContent = "";
      }, 4200);
    }
  };

  const updateWishInputUI = () => {
    if (wishCount) wishCount.textContent = `${wishInput ? wishInput.value.length : 0} / ${WISH_MAX}`;
    if (wishSealBtn) wishSealBtn.disabled = !wishInput || wishInput.value.trim().length === 0;
    if (wishError) {
      wishError.hidden = !wishErrorKey;
      wishError.textContent = wishErrorKey ? copy().wish[wishErrorKey] : "";
    }
  };

  renderBirthdayCopy = () => {
    const langCopy = copy();
    const birthdayCopy = langCopy.birthday;
    const wishCopy = langCopy.wish;
    if (wishButton) {
      wishButton.classList.toggle("is-wished", wished);
      wishButton.disabled = wished;
      wishButton.setAttribute("aria-expanded", wished ? "true" : "false");
      wishButton.setAttribute("aria-label", wished ? birthdayCopy.ariaDone : birthdayCopy.aria);
    }
    if (wishLabel) wishLabel.textContent = wished ? birthdayCopy.btnDone : birthdayCopy.btn;
    if (wishNote) wishNote.hidden = !wished || wishStage === "sealed";
    if (wishMaker) wishMaker.hidden = !(wished && wishStage !== "sealed");
    if (wishLetter) wishLetter.hidden = wishStage !== "sealed";
    if (wishInput) wishInput.placeholder = wishCopy.placeholder;
    if (wishLetterText) wishLetterText.textContent = wishText;
    if (wishShareLabel) wishShareLabel.textContent = canNativeShare ? wishCopy.share : wishCopy.copyLink;
    if (wishCopyLinkBtn) wishCopyLinkBtn.hidden = !canNativeShare;
    if (wishShareNote) wishShareNote.textContent = wishStatusKey ? wishCopy[wishStatusKey] : "";
    if (wishLink) wishLink.value = wishStage === "sealed" ? wishUrl : "";
    if (wishLocalWarn) wishLocalWarn.hidden = !(wishStage === "sealed" && isLocalFile);
    if (wishArrivalClose) wishArrivalClose.setAttribute("aria-label", wishCopy.arrival.close);
    if (wishArrivalStatus) wishArrivalStatus.textContent = arrivalStatusKey ? wishCopy.arrival[arrivalStatusKey] : "";
    updateWishInputUI();
  };
  renderBirthdayCopy();

  const sealWish = () => {
    if (!wishInput || wishStage === "sealed") return;
    const text = wishInput.value.trim();
    if (!text) {
      wishErrorKey = "empty";
      updateWishInputUI();
      wishInput.focus();
      return;
    }
    wishText = text;
    wishUrl = encodeWishUrl(text);
    wishErrorKey = "";
    setWishStatus("");
    wishStage = "sealed";
    renderBirthdayCopy();
    if (wishLetter) {
      wishLetter.focus({ preventScroll: true });
      if (!reduceMotion) wishLetter.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
    callAudio.blip(660, 0.14, 0.05);
  };

  if (birthdaySection && wishButton) {
    wishButton.addEventListener("click", () => {
      if (wished) return;
      wished = true;
      birthdaySection.classList.add("is-wished");
      renderBirthdayCopy();
      if (wishNote) {
        wishNote.classList.remove("is-visible");
        void wishNote.offsetWidth;
        wishNote.classList.add("is-visible");
      }
      const rect = wishButton.getBoundingClientRect();
      burstHearts(rect.left + rect.width / 2, rect.top + rect.height / 2, 30);
      callAudio.pickup();
      if (!reduceMotion) {
        window.setTimeout(() => {
          const target = wishMaker && !wishMaker.hidden ? wishMaker : wishNote;
          if (target && !target.hidden) target.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }, 420);
      }
    });
  }

  if (wishInput) {
    wishInput.addEventListener("input", () => {
      if (wishErrorKey) wishErrorKey = "";
      updateWishInputUI();
    });
    wishInput.addEventListener("keydown", (event) => {
      if (event.isComposing) return;
      if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
        event.preventDefault();
        sealWish();
      }
    });
  }
  if (wishSealBtn) wishSealBtn.addEventListener("click", sealWish);
  if (wishEditBtn) {
    wishEditBtn.addEventListener("click", () => {
      wishStage = "composer";
      wishErrorKey = "";
      wishUrl = "";
      setWishStatus("");
      renderBirthdayCopy();
      if (wishMaker && !reduceMotion) wishMaker.scrollIntoView({ behavior: "smooth", block: "nearest" });
      if (wishInput) wishInput.focus({ preventScroll: true });
    });
  }

  const copyWishLink = async () => {
    if (!wishUrl) return;
    const copied = await writeClipboard(wishUrl);
    setWishStatus(copied ? "copiedLink" : "copyFailed");
  };

  if (wishShareBtn) {
    wishShareBtn.addEventListener("click", async () => {
      if (!wishUrl) return;
      const wishCopy = copy().wish;
      if (canNativeShare) {
        try {
          await navigator.share({ title: wishCopy.shareTitle, text: wishCopy.shareText, url: wishUrl });
          setWishStatus("shared");
        } catch (error) {
          if (error && error.name === "AbortError") return;
          const copied = await writeClipboard(wishUrl);
          setWishStatus(copied ? "copiedLink" : "copyFailed");
        }
        return;
      }
      await copyWishLink();
    });
  }
  if (wishCopyLinkBtn) wishCopyLinkBtn.addEventListener("click", copyWishLink);
  if (wishCopyTextBtn) {
    wishCopyTextBtn.addEventListener("click", async () => {
      if (!wishUrl) return;
      const wishCopy = copy().wish;
      const copied = await writeClipboard(`${wishCopy.textPrefix}${wishText}${wishCopy.textSuffix}`);
      setWishStatus(copied ? "copiedText" : "copyFailed");
    });
  }
  if (wishLink) wishLink.addEventListener("focus", () => wishLink.select());

  const arrivalFocusableElements = () => {
    if (!wishArrivalCard) return [];
    return $$("button, [href], input, textarea, select, [tabindex]:not([tabindex='-1'])", wishArrivalCard)
      .filter((element) => !element.disabled && !element.hidden && element.getClientRects().length > 0 && getComputedStyle(element).visibility !== "hidden");
  };

  const revealArrival = () => {
    if (!wishArrival) return;
    wishArrival.classList.add("is-open");
    if (wishArrivalOpening) wishArrivalOpening.hidden = true;
    if (wishArrivalReveal) wishArrivalReveal.hidden = false;
    setArrivalStatus("");
    if (wishArrivalKeep) wishArrivalKeep.focus({ preventScroll: true });
    else if (wishArrivalClose) wishArrivalClose.focus({ preventScroll: true });
  };

  const showArrival = (wish, revealNow = false) => {
    if (!wishArrival || !wish) return;
    arrivalWish = wish;
    if (wishArrivalText) wishArrivalText.textContent = wish.text;
    wishArrival.classList.remove("is-visible", "is-open");
    if (wishArrivalOpening) wishArrivalOpening.hidden = false;
    if (wishArrivalReveal) wishArrivalReveal.hidden = true;
    setArrivalStatus("");
    previousFocus = document.activeElement;
    if (wishAgainBtn) wishAgainBtn.hidden = true;
    wishArrival.hidden = false;
    root.classList.add("is-wish-open");
    document.body.classList.add("is-wish-open");
    void wishArrival.offsetWidth;
    wishArrival.classList.add("is-visible");
    if (revealNow) revealArrival();
    else if (wishOpenBtn) wishOpenBtn.focus({ preventScroll: true });
  };

  const closeArrival = () => {
    if (!wishArrival || wishArrival.hidden) return;
    wishArrival.hidden = true;
    wishArrival.classList.remove("is-visible", "is-open");
    root.classList.remove("is-wish-open");
    document.body.classList.remove("is-wish-open");
    arrivalStatusKey = "";
    if (arrivalStatusTimer) window.clearTimeout(arrivalStatusTimer);
    if (wishArrivalStatus) wishArrivalStatus.textContent = "";
    if (wishAgainBtn) {
      wishAgainBtn.hidden = false;
      wishAgainBtn.focus({ preventScroll: true });
    } else if (previousFocus && typeof previousFocus.focus === "function") {
      previousFocus.focus({ preventScroll: true });
    }
  };

  if (wishOpenBtn) wishOpenBtn.addEventListener("click", revealArrival);
  if (wishArrivalClose) wishArrivalClose.addEventListener("click", closeArrival);
  if (wishArrivalKeep) wishArrivalKeep.addEventListener("click", closeArrival);
  if (wishArrivalCopy) {
    wishArrivalCopy.addEventListener("click", async () => {
      if (!arrivalWish) return;
      const copied = await writeClipboard(arrivalWish.text);
      setArrivalStatus(copied ? "copied" : "copyFailed");
    });
  }
  if (wishAgainBtn) {
    wishAgainBtn.addEventListener("click", () => {
      if (arrivalWish) showArrival(arrivalWish, true);
    });
  }

  document.addEventListener("keydown", (event) => {
    if (!wishArrival || wishArrival.hidden) return;
    if (event.key === "Escape") {
      event.preventDefault();
      closeArrival();
      return;
    }
    if (event.key !== "Tab") return;
    const focusable = arrivalFocusableElements();
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && (document.activeElement === first || !wishArrivalCard.contains(document.activeElement))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (document.activeElement === last || !wishArrivalCard.contains(document.activeElement))) {
      event.preventDefault();
      first.focus();
    }
  });

  /* ------------------------------------------------------------------------
     Apply language to static copy, attributes, metadata and JS-owned text
     ------------------------------------------------------------------------ */
  const langToggle = $("#langToggle");

  const applyLanguage = (lang) => {
    currentLang = lang === "zh" ? "zh" : "en";
    root.dataset.lang = currentLang;
    root.lang = currentLang === "zh" ? "zh-CN" : "en";

    i18nElements.forEach((element) => {
      const key = element.dataset.i18n;
      const hasChinese = Object.prototype.hasOwnProperty.call(I18N.zh, key);
      element.innerHTML = currentLang === "zh" && hasChinese ? I18N.zh[key] : i18nOriginals.get(element);
    });

    ariaElements.forEach((element) => {
      const key = element.dataset.i18nAria;
      const chinese = I18N.attrs.zh ? I18N.attrs.zh[key] : null;
      const english = ariaOriginals.get(element) || (I18N.attrs.en ? I18N.attrs.en[key] : "");
      const nextLabel = currentLang === "zh" && chinese !== undefined ? chinese : english;
      if (nextLabel) element.setAttribute("aria-label", nextLabel);
    });

    const meta = I18N.meta && I18N.meta[currentLang];
    if (meta) {
      if (meta.title) document.title = meta.title;
      if (meta.description && metaDescription) metaDescription.setAttribute("content", meta.description);
      if (meta.ogTitle && ogTitle) ogTitle.setAttribute("content", meta.ogTitle);
      if (meta.ogDescription && ogDescription) ogDescription.setAttribute("content", meta.ogDescription);
    }

    const langCopy = copy().lang;
    if (langToggle) {
      langToggle.setAttribute("aria-label", langCopy.switchAria);
      langToggle.setAttribute("title", langCopy.switchTitle);
    }

    renderSoundUI();
    renderActiveScreen();
    refreshChartLanguage();
    refreshWarmingLanguage();
    renderBirthdayCopy();
    renderStampCopy();
    renderHangupCopy();
  };

  if (langToggle) {
    langToggle.addEventListener("click", () => {
      const nextLang = currentLang === "en" ? "zh" : "en";
      callAudio.blip(nextLang === "zh" ? 700 : 560, 0.1, 0.04);
      applyLanguage(nextLang);
    });
  }

  if (incomingWish) currentLang = incomingWish.lang;
  applyLanguage(currentLang);
  if (incomingWish) showArrival(incomingWish);
})();
