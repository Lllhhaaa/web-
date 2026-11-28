/* ==========================================================================
   [TEAMMATE A MODULE] Private Messages & Notification Center
   --------------------------------------------------------------------------
   Owner      : Teammate A (私信聊天与消息通知中心)
   Files Owned: js/modules/messages.js, css/messages.css
   Public API : window.SZUPulseAPI  (see TEAM_GUIDE.md for full docs)
                window.SZUUI        (escapeHtml, renderAvatar, formatRelativeTime)

   Starter scaffold is pre-wired into the navigation bar, top bell badge,
   and the "Message" button on every user's profile page.
   Complete TODO 1 ~ TODO 5 below to finish your independent module!
   ========================================================================== */

(function () {
  const localState = {
    activeTab: "notifications", // "notifications" | "dm"
    activePeerId: null,
    notifFilter: "all" // TODO 1: support "all" | "unread" | "like" | "comment" | "follow"
  };

  function getPeerId(thread, myId) {
    return thread.participants.find((id) => id !== myId) || myId;
  }

  function renderPage(container, context = {}) {
    const api = window.SZUPulseAPI;
    const ui = window.SZUUI;
    const me = api.getCurrentUser();

    // Guard for Guest Mode
    if (!me) {
      container.innerHTML = `
        <section class="card empty-state">
          <div class="empty-state-icon">💬</div>
          <h3>Messages &amp; Notifications</h3>
          <p style="margin-bottom:14px;">Please sign in with your Student ID to view campus notifications and send private messages.</p>
          <button type="button" class="btn btn-primary" id="msgLoginBtn">Log In Now</button>
        </section>
      `;
      document.getElementById("msgLoginBtn").addEventListener("click", () => api.openAuth());
      return;
    }

    // If navigated from someone's profile "Message" button, jump straight to DM tab
    if (context && context.targetUserId && context.targetUserId !== me.id) {
      localState.activeTab = "dm";
      localState.activePeerId = context.targetUserId;
    }

    const notifications = api.getNotifications(me.id);
    const unreadCount = notifications.filter((n) => !n.read).length;
    const threads = api.getThreads(me.id);

    if (!localState.activePeerId && threads.length > 0) {
      localState.activePeerId = getPeerId(threads[0], me.id);
    }

    container.innerHTML = `
      <section class="msg-shell">
        <div class="card card-pad">
          <div class="msg-header-bar">
            <div>
              <h2 style="margin:0 0 4px;">💬 Messages &amp; Notifications</h2>
              <p class="form-hint" style="margin:0;">Stay updated on campus likes, comments, new followers, and direct chats.</p>
            </div>
            <div class="segmented-tabs">
              <button type="button" class="seg-tab ${localState.activeTab === "notifications" ? "active" : ""}" data-msg-tab="notifications">
                🔔 Notifications ${unreadCount > 0 ? `(${unreadCount})` : ""}
              </button>
              <button type="button" class="seg-tab ${localState.activeTab === "dm" ? "active" : ""}" data-msg-tab="dm">
                ✉️ Direct Messages (${threads.length})
              </button>
            </div>
          </div>

          <div class="module-todo-banner" style="margin-top:14px;">
            <strong>Teammate A Module Slot (<code>js/modules/messages.js</code> + <code>css/messages.css</code>):</strong>
            Core routing, bell badge, and starter data are already connected! Finish <strong>TODO 1–5</strong> inside this file (notification filters, Mark All Read, real-time DM sending, new-chat picker, and custom bubble styles).
          </div>
        </div>

        ${localState.activeTab === "notifications" ? renderNotificationsView(notifications, ui) : renderDirectMessagesView(threads, me, api, ui)}
      </section>
    `;

    bindEvents(container, me, api);
  }

  function renderNotificationsView(notifications, ui) {
    return `
      <div class="card card-pad">
        <div class="msg-header-bar" style="margin-bottom:14px;">
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <!-- TODO 1: Make these filter chips filter by unread / like / comment / follow -->
            <button type="button" class="chip active" data-notif-filter="all">All (${notifications.length})</button>
            <button type="button" class="chip" data-notif-filter="unread">Unread</button>
            <button type="button" class="chip" data-notif-filter="like">Likes</button>
            <button type="button" class="chip" data-notif-filter="comment">Comments</button>
            <button type="button" class="chip" data-notif-filter="follow">Follows</button>
          </div>
          <!-- TODO 1b: Connect this button to api.markAllNotificationsRead(me.id) -->
          <button type="button" class="btn btn-secondary btn-sm" id="markAllReadBtn">✓ Mark all read</button>
        </div>

        ${
          notifications.length === 0
            ? `<div class="empty-state"><div class="empty-state-icon">🔔</div><h3>All caught up!</h3><p>When classmates like, comment, or follow you, notifications appear here.</p></div>`
            : `<div class="notif-list">
                ${notifications
                  .map((n) => {
                    const icon = n.type === "like" ? "❤️" : n.type === "comment" ? "💬" : "👋";
                    return `
                      <div class="notif-card ${n.read ? "" : "unread"}" data-notif-id="${n.id}" data-notif-post="${n.postId || ""}">
                        <div style="display:flex;align-items:center;gap:12px;">
                          <span style="font-size:1.25rem;">${icon}</span>
                          <div>
                            <div style="font-weight:${n.read ? "500" : "700"};">${ui.escapeHtml(n.text)}</div>
                            <div class="form-hint" style="margin:2px 0 0;">${ui.formatRelativeTime(n.createdAt)}</div>
                          </div>
                        </div>
                        ${n.read ? `<span class="form-hint" style="margin:0;">Read</span>` : `<span class="pill-badge pill-new">NEW</span>`}
                      </div>
                    `;
                  })
                  .join("")}
              </div>`
        }
      </div>
    `;
  }

  function renderDirectMessagesView(threads, me, api, ui) {
    const activePeer = localState.activePeerId ? api.getUserById(localState.activePeerId) : null;
    const activeThread = threads.find((t) => t.participants.includes(localState.activePeerId)) || null;

    return `
      <div class="msg-split">
        <aside class="msg-thread-list">
          <div style="padding:12px;border-bottom:1px solid var(--border-subtle);display:flex;justify-content:space-between;align-items:center;">
            <strong style="font-size:0.86rem;">Conversations</strong>
            <!-- TODO 3: Add a "New Chat" modal/dropdown listing api.getAllUsers() -->
            <button type="button" class="btn btn-secondary btn-sm" id="newChatTodoBtn">+ New</button>
          </div>
          ${
            threads.length === 0
              ? `<p class="form-hint" style="padding:16px;">No chats yet. Click Message on any classmate's profile!</p>`
              : threads
                  .map((th) => {
                    const pid = getPeerId(th, me.id);
                    const peer = api.getUserById(pid);
                    const lastMsg = th.messages[th.messages.length - 1];
                    return `
                      <button type="button" class="msg-thread-item ${pid === localState.activePeerId ? "active" : ""}" data-select-peer="${pid}">
                        ${ui.renderAvatar(peer, "avatar-sm")}
                        <div style="min-width:0;flex:1;">
                          <div style="font-weight:700;font-size:0.86rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                            ${ui.escapeHtml(peer ? peer.nickname : "Student")}
                          </div>
                          <div class="form-hint" style="margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                            ${ui.escapeHtml(lastMsg ? lastMsg.text : "Start chatting...")}
                          </div>
                        </div>
                      </button>
                    `;
                  })
                  .join("")
          }
        </aside>

        <div class="msg-chat-pane">
          <div class="msg-chat-top">
            <div style="display:flex;align-items:center;gap:10px;">
              ${activePeer ? ui.renderAvatar(activePeer, "avatar-sm") : ""}
              <div>
                <strong>${ui.escapeHtml(activePeer ? activePeer.nickname : "Select a classmate")}</strong>
                <div class="form-hint" style="margin:0;">${ui.escapeHtml(activePeer ? activePeer.major : "")}</div>
              </div>
            </div>
            ${
              activePeer
                ? `<button type="button" class="btn btn-ghost btn-sm" data-open-profile="${activePeer.id}">View Profile →</button>`
                : ""
            }
          </div>

          <div class="msg-bubble-list" id="msgBubbleList">
            ${
              activeThread && activeThread.messages.length > 0
                ? activeThread.messages
                    .map(
                      (m) => `
                  <div class="msg-bubble ${m.senderId === me.id ? "outgoing" : "incoming"}">
                    <div>${ui.escapeHtml(m.text)}</div>
                    <div style="font-size:0.68rem;opacity:0.75;margin-top:4px;text-align:right;">
                      ${ui.formatRelativeTime(m.createdAt)}
                    </div>
                  </div>
                `
                    )
                    .join("")
                : `<p class="form-hint" style="text-align:center;margin:auto;">Say hi to ${ui.escapeHtml(
                    activePeer ? activePeer.nickname : "your classmate"
                  )}!</p>`
            }
          </div>

          <!-- TODO 2 & TODO 4: Wire message sending, quick emojis, and simulated reply -->
          <form class="msg-composer" id="msgSendForm">
            <input class="input" id="msgInput" placeholder="Write a campus message... (Teammate A TODO 2)" autocomplete="off" />
            <button type="submit" class="btn btn-primary">Send</button>
          </form>
        </div>
      </div>
    `;
  }

  function bindEvents(container, me, api) {
    container.querySelectorAll("[data-msg-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        localState.activeTab = btn.dataset.msgTab;
        renderPage(container);
      });
    });

    container.querySelectorAll("[data-select-peer]").forEach((btn) => {
      btn.addEventListener("click", () => {
        localState.activePeerId = btn.dataset.selectPeer;
        renderPage(container);
      });
    });

    // Click a notification to mark read & jump to linked post
    container.querySelectorAll("[data-notif-id]").forEach((card) => {
      card.addEventListener("click", () => {
        api.markNotificationRead(card.dataset.notifId);
        if (card.dataset.notifPost) {
          api.openPost(card.dataset.notifPost);
        }
        window.SZUUI.renderAll();
      });
    });

    // TODO 1: Replace this starter toast with real Mark All Read + Filter logic
    const markAllBtn = container.querySelector("#markAllReadBtn");
    if (markAllBtn) {
      markAllBtn.addEventListener("click", () => {
        // Hint: call api.markAllNotificationsRead(me.id); then window.SZUUI.renderAll();
        api.toast("Teammate A TODO 1: Implement Mark All Read & category filters!", "info");
      });
    }

    // TODO 2: Implement real DM sending using api.sendMessage(localState.activePeerId, text)
    const sendForm = container.querySelector("#msgSendForm");
    if (sendForm) {
      sendForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const input = container.querySelector("#msgInput");
        const text = input ? input.value.trim() : "";
        if (!text || !localState.activePeerId) {
          api.toast("Type a message first!", "info");
          return;
        }
        // Hint: Uncomment the 3 lines below and add auto-scroll + optional quick-reply animation!
        // api.sendMessage(localState.activePeerId, text);
        // input.value = "";
        // renderPage(container);
        api.toast("Teammate A TODO 2: Wire api.sendMessage() + emoji picker in js/modules/messages.js!", "info");
      });
    }

    // TODO 3: Implement New Chat classmate picker modal
    const newChatBtn = container.querySelector("#newChatTodoBtn");
    if (newChatBtn) {
      newChatBtn.addEventListener("click", () => {
        api.toast("Teammate A TODO 3: Build a 'Start New Chat' student picker using api.getAllUsers()!", "info");
      });
    }
  }

  window.SZUMessagesModule = {
    renderPage
  };
})();
