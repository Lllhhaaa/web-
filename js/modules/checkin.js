/* ==========================================================================
   [TEAMMATE B MODULE] Daily Check-in & Campus Streaks / Achievements
   --------------------------------------------------------------------------
   Owner      : Teammate B (每日打卡签到与校园成就墙)
   Files Owned: js/modules/checkin.js, css/checkin.css
   Public API : window.SZUPulseAPI  (getCheckinData, saveCheckinData, toast...)
                window.SZUUI        (escapeHtml, renderAvatar, navigate)

   Starter scaffold is pre-wired into BOTH:
     1) Right Sidebar Compact Widget  -> renderSidebarWidget(container)
     2) Full Check-in Page            -> renderPage(container)
   Complete TODO 1 ~ TODO 5 below to finish your independent module!
   ========================================================================== */

(function () {
  function getTodayKey() {
    return new Date().toISOString().slice(0, 10); // "YYYY-MM-DD"
  }

  // Starter streak preview helper (TODO 2: upgrade to true consecutive-day streak logic)
  function getStarterStreak(dates) {
    return Array.isArray(dates) ? dates.length : 0;
  }

  /**
   * Compact widget mounted in the Right Sidebar of the Home Feed.
   */
  function renderSidebarWidget(container) {
    const api = window.SZUPulseAPI;
    const me = api.getCurrentUser();
    const data = me ? api.getCheckinData(me.id) : { dates: [], points: 0 };
    const checkedToday = data.dates.includes(getTodayKey());
    const streak = getStarterStreak(data.dates);

    container.innerHTML = `
      <div class="checkin-widget-top">
        <div>
          <strong style="font-size:0.95rem;">📅 Daily Campus Check-in</strong>
          <div class="form-hint" style="margin:2px 0 0;">${me ? `${data.points} Campus Points` : "Sign in to earn streaks"}</div>
        </div>
        <span class="checkin-streak-pill">🔥 ${streak}d</span>
      </div>
      <button type="button" class="btn ${checkedToday ? "btn-secondary" : "btn-primary"} btn-sm" id="sidebarOpenCheckinBtn" style="width:100%;">
        ${checkedToday ? "✓ Checked In Today · View Calendar" : "✨ Open Check-in Center"}
      </button>
    `;

    const btn = container.querySelector("#sidebarOpenCheckinBtn");
    if (btn) {
      btn.addEventListener("click", () => window.SZUUI.navigate("checkin"));
    }
  }

  /**
   * Full Daily Check-in & Achievements Page mounted inside #mainContent.
   */
  function renderPage(container) {
    const api = window.SZUPulseAPI;
    const me = api.getCurrentUser();

    if (!me) {
      container.innerHTML = `
        <section class="card empty-state">
          <div class="empty-state-icon">📅</div>
          <h3>Daily Campus Check-in</h3>
          <p style="margin-bottom:14px;">Sign in with your Student ID to collect daily streaks, campus mood logs, and achievement badges.</p>
          <button type="button" class="btn btn-primary" id="checkinLoginBtn">Log In Now</button>
        </section>
      `;
      document.getElementById("checkinLoginBtn").addEventListener("click", () => api.openAuth());
      return;
    }

    const data = api.getCheckinData(me.id);
    const today = getTodayKey();
    const checkedToday = data.dates.includes(today);
    const streak = getStarterStreak(data.dates);

    // Starter 7-day preview strip (TODO 3: replace with full current-month calendar matrix)
    const previewDays = [];
    for (let offset = -5; offset <= 1; offset++) {
      const d = new Date(Date.now() + offset * 86400000);
      const key = d.toISOString().slice(0, 10);
      previewDays.push({
        key,
        label: d.toLocaleDateString("en-US", { weekday: "short" }),
        dayNum: d.getDate(),
        isToday: key === today,
        checked: data.dates.includes(key)
      });
    }

    const badges = [
      { icon: "🌱", name: "First Pulse", desc: "Complete your first check-in", unlocked: data.dates.length >= 1 },
      { icon: "🔥", name: "3-Day Scholar", desc: "Reach a 3-day streak", unlocked: streak >= 3 },
      { icon: "🏆", name: "Litchi Star", desc: "Reach a 7-day streak", unlocked: streak >= 7 },
      { icon: "💎", name: "Campus Legend", desc: "Earn 100+ points", unlocked: data.points >= 100 }
    ];

    container.innerHTML = `
      <section>
        <div class="checkin-hero">
          <div>
            <h2>📅 Daily Campus Check-in</h2>
            <p>Current Streak: <strong>${streak} days</strong> · Total Points: <strong>${data.points} pts</strong></p>
          </div>
          <!-- TODO 1: Implement real daily check-in + duplicate prevention + points bonus -->
          <button type="button" class="btn btn-light" id="doCheckinBtn" style="background:#fff;color:#9b1c31;">
            ${checkedToday ? "✓ Already Checked In Today" : "✨ Check In Today (+10 pts)"}
          </button>
        </div>

        <div class="module-todo-banner" style="margin-bottom:16px;">
          <strong>Teammate B Module Slot (<code>js/modules/checkin.js</code> + <code>css/checkin.css</code>):</strong>
          Sidebar widget and starter page are wired up! Finish <strong>TODO 1–5</strong> inside this file (daily check-in persistence, consecutive streak calculator, full monthly calendar grid, campus mood selector + daily quote, and campus points leaderboard).
        </div>

        <div class="card card-pad" style="margin-bottom:16px;">
          <h3 class="widget-title">
            <span>📆 Weekly Preview (TODO 3: Upgrade to Monthly Calendar)</span>
            <span class="form-hint" style="margin:0;">${today}</span>
          </h3>
          <div class="checkin-grid">
            ${previewDays
              .map(
                (d) => `
              <div class="checkin-day-cell ${d.checked ? "checked" : ""} ${d.isToday ? "today" : ""}">
                <span style="font-size:0.7rem;opacity:0.8;">${d.label}</span>
                <span>${d.dayNum}</span>
                <span style="font-size:0.72rem;">${d.checked ? "✓" : "·"}</span>
              </div>
            `
              )
              .join("")}
          </div>
        </div>

        <div class="card card-pad" style="margin-bottom:16px;">
          <h3 class="widget-title"><span>🎭 Today's Campus Mood (TODO 4)</span></h3>
          <div class="interest-grid">
            <button type="button" class="interest-chip" data-mood-todo="grinding">☕ Grinding in Library</button>
            <button type="button" class="interest-chip" data-mood-todo="chilling">🌸 Chilling by Litchi Lake</button>
            <button type="button" class="interest-chip" data-mood-todo="foodie">🍜 Exploring Canteen</button>
            <button type="button" class="interest-chip" data-mood-todo="hyped">🔥 Hyped for Demo Day</button>
          </div>
        </div>

        <div class="card card-pad">
          <h3 class="widget-title"><span>🏅 Achievement Badges (TODO 5: Add Campus Leaderboard)</span></h3>
          <div class="badge-shelf">
            ${badges
              .map(
                (b) => `
              <div class="achievement-card ${b.unlocked ? "unlocked" : ""}">
                <div class="achievement-icon">${b.unlocked ? b.icon : "🔒"}</div>
                <div class="achievement-name">${b.name}</div>
                <div class="achievement-desc">${b.desc}</div>
              </div>
            `
              )
              .join("")}
          </div>
        </div>
      </section>
    `;

    // TODO 1: Replace this starter toast with real check-in persistence via api.saveCheckinData()
    const checkinBtn = container.querySelector("#doCheckinBtn");
    if (checkinBtn) {
      checkinBtn.addEventListener("click", () => {
        if (checkedToday) {
          api.toast("You already checked in today! Come back tomorrow.", "info");
          return;
        }
        // Hint:
        // data.dates.push(today);
        // data.points += 10;
        // api.saveCheckinData(me.id, data);
        // window.SZUUI.renderAll();
        api.toast("Teammate B TODO 1: Implement daily check-in save + confetti/quote in js/modules/checkin.js!", "info");
      });
    }

    // TODO 4: Persist selected mood into data.moods[today] and show a daily campus quote
    container.querySelectorAll("[data-mood-todo]").forEach((chip) => {
      chip.addEventListener("click", () => {
        api.toast("Teammate B TODO 4: Save daily campus mood into data.moods[today]!", "info");
      });
    });
  }

  window.SZUCheckinModule = {
    renderSidebarWidget,
    renderPage
  };
})();
