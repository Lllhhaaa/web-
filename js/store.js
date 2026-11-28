/* ==========================================================================
   SZU Pulse — Reactive LocalStorage State Store & Public Extension API
   Handles persistence, auth (Remember Me), visibility rules, social graph,
   admin moderation, and exposes window.SZUPulseAPI for teammate modules.
   ========================================================================== */

(function () {
  const DATA_KEY = "szu_pulse_data_v1";
  const SESSION_LOCAL_KEY = "szu_pulse_session_local";
  const SESSION_TEMP_KEY = "szu_pulse_session_temp";

  let state = loadState();
  const listeners = {};

  function loadState() {
    try {
      const raw = localStorage.getItem(DATA_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.posts)) {
          return parsed;
        }
      }
    } catch (err) {
      console.warn("Failed to parse saved state, falling back to seed data:", err);
    }
    const fresh = window.SZUSeed.createInitialState();
    localStorage.setItem(DATA_KEY, JSON.stringify(fresh));
    return fresh;
  }

  function saveState() {
    try {
      localStorage.setItem(DATA_KEY, JSON.stringify(state));
    } catch (err) {
      console.error("Storage quota exceeded:", err);
      emit("toast", { message: "Local storage is full. Try smaller images.", type: "error" });
    }
    emit("statechange", state);
  }

  function emit(eventName, payload) {
    (listeners[eventName] || []).forEach((fn) => {
      try {
        fn(payload);
      } catch (e) {
        console.error(`Listener error on [${eventName}]:`, e);
      }
    });
  }

  function subscribe(eventName, fn) {
    if (!listeners[eventName]) listeners[eventName] = [];
    listeners[eventName].push(fn);
    return () => {
      listeners[eventName] = listeners[eventName].filter((h) => h !== fn);
    };
  }

  function genId(prefix) {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  // ---------- Auth & Session ----------
  function getSessionUserId() {
    return localStorage.getItem(SESSION_LOCAL_KEY) || sessionStorage.getItem(SESSION_TEMP_KEY) || null;
  }

  function setSessionUserId(userId, remember) {
    localStorage.removeItem(SESSION_LOCAL_KEY);
    sessionStorage.removeItem(SESSION_TEMP_KEY);
    if (!userId) return;
    if (remember) {
      localStorage.setItem(SESSION_LOCAL_KEY, userId);
    } else {
      sessionStorage.setItem(SESSION_TEMP_KEY, userId);
    }
  }

  function getCurrentUser() {
    const uid = getSessionUserId();
    if (!uid) return null;
    const u = state.users.find((x) => x.id === uid) || null;
    if (u && u.banned) {
      setSessionUserId(null, false);
      return null;
    }
    return u;
  }

  function getUserById(id) {
    return state.users.find((u) => u.id === id) || null;
  }

  function getUserByStudentId(sid) {
    const clean = String(sid || "").trim().toLowerCase();
    return state.users.find((u) => u.studentId.toLowerCase() === clean) || null;
  }

  function loginUser(studentId, password, remember) {
    const t = window.SZUI18n.t;
    const user = getUserByStudentId(studentId);
    if (!user || user.password !== password) {
      return { ok: false, error: t("errInvalidCreds") };
    }
    if (user.banned) {
      return {
        ok: false,
        error: t("errBannedAccount", { reason: user.banReason || "Policy violation" })
      };
    }
    user.lastActiveAt = Date.now();
    setSessionUserId(user.id, Boolean(remember));
    saveState();
    emit("authchange", user);
    return { ok: true, user };
  }

  function registerUser({ studentId, password, nickname, major, bio, avatar, interests }) {
    const t = window.SZUI18n.t;
    const cleanSid = String(studentId || "").trim();
    if (!/^\d{10}$/.test(cleanSid)) {
      return { ok: false, field: "studentId", error: t("errStudentIdFormat") };
    }
    if (getUserByStudentId(cleanSid)) {
      return { ok: false, field: "studentId", error: t("errStudentIdTaken") };
    }
    if (!password || password.length < 6) {
      return { ok: false, field: "password", error: t("errPwdShort") };
    }
    const cleanNick = String(nickname || "").trim();
    if (cleanNick.length < 2 || cleanNick.length > 20) {
      return { ok: false, field: "nickname", error: t("errNicknameReq") };
    }

    const newUser = {
      id: genId("u"),
      studentId: cleanSid,
      password,
      role: "student",
      nickname: cleanNick,
      major: String(major || "SZU Undergraduate").trim() || "SZU Undergraduate",
      bio: String(bio || "Hello SZU Pulse! Excited to connect on campus.").trim(),
      avatar: avatar || {
        type: "preset",
        bg: window.SZUSeed.AVATAR_PRESETS[0].bg,
        emoji: window.SZUSeed.AVATAR_PRESETS[0].emoji
      },
      interests: Array.isArray(interests) && interests.length ? interests : ["#CampusWalk"],
      following: ["u_maya"],
      bookmarks: [],
      banned: false,
      banReason: "",
      profileViews: 1,
      lastActiveAt: Date.now(),
      createdAt: Date.now()
    };

    state.users.push(newUser);
    setSessionUserId(newUser.id, true);
    saveState();
    emit("authchange", newUser);
    return { ok: true, user: newUser };
  }

  function logoutUser() {
    setSessionUserId(null, false);
    emit("authchange", null);
    emit("statechange", state);
  }

  function resetPassword(studentId, newPassword) {
    const t = window.SZUI18n.t;
    const user = getUserByStudentId(studentId);
    if (!user) return { ok: false, error: t("errInvalidCreds") };
    if (!newPassword || newPassword.length < 6) return { ok: false, error: t("errPwdShort") };
    user.password = newPassword;
    user.lastActiveAt = Date.now();
    saveState();
    return { ok: true };
  }

  function updateProfile(userId, updates) {
    const user = getUserById(userId);
    if (!user) return { ok: false };
    if (updates.nickname !== undefined) user.nickname = updates.nickname.trim();
    if (updates.major !== undefined) user.major = updates.major.trim();
    if (updates.bio !== undefined) user.bio = updates.bio.trim();
    if (updates.avatar !== undefined) user.avatar = updates.avatar;
    if (updates.interests !== undefined) user.interests = updates.interests;
    user.lastActiveAt = Date.now();
    saveState();
    return { ok: true, user };
  }

  function incrementProfileView(targetUserId) {
    const me = getCurrentUser();
    const target = getUserById(targetUserId);
    if (!target) return;
    if (!me || me.id !== target.id) {
      target.profileViews = (target.profileViews || 0) + 1;
      saveState();
    }
  }

  // ---------- Social Graph ----------
  function isFollowing(targetUserId) {
    const me = getCurrentUser();
    if (!me) return false;
    return me.following.includes(targetUserId);
  }

  function toggleFollow(targetUserId) {
    const me = getCurrentUser();
    if (!me || me.id === targetUserId) return { ok: false };
    const idx = me.following.indexOf(targetUserId);
    let nowFollowing = false;
    if (idx >= 0) {
      me.following.splice(idx, 1);
    } else {
      me.following.push(targetUserId);
      nowFollowing = true;
      pushNotification({
        toUserId: targetUserId,
        fromUserId: me.id,
        type: "follow",
        text: `${me.nickname} started following you`,
        postId: null
      });
    }
    me.lastActiveAt = Date.now();
    saveState();
    return { ok: true, following: nowFollowing };
  }

  function getFollowers(userId) {
    return state.users.filter((u) => !u.banned && u.following.includes(userId));
  }

  function getFollowing(userId) {
    const user = getUserById(userId);
    if (!user) return [];
    return user.following.map((id) => getUserById(id)).filter((u) => u && !u.banned);
  }

  function getRecommendedUsers(limit = 4) {
    const me = getCurrentUser();
    const candidates = state.users.filter((u) => {
      if (u.banned || u.role === "admin") return false;
      if (me && (u.id === me.id || me.following.includes(u.id))) return false;
      return true;
    });

    const scored = candidates.map((u) => {
      let overlap = [];
      if (me && me.interests) {
        overlap = u.interests.filter((tag) => me.interests.includes(tag));
      }
      const followerCount = getFollowers(u.id).length;
      return {
        user: u,
        overlap,
        score: overlap.length * 10 + followerCount
      };
    });

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, limit);
  }

  // ---------- Posts & Interactions ----------
  function canViewPost(post, viewer) {
    const author = getUserById(post.authorId);
    if (!author || author.banned) return viewer && viewer.role === "admin";
    if (post.visibility === "public") return true;
    if (!viewer) return false;
    if (viewer.role === "admin" || viewer.id === post.authorId) return true;
    if (post.visibility === "followers") {
      return viewer.following.includes(post.authorId);
    }
    return false;
  }

  function computeHotScore(post) {
    const ageHours = Math.max(1, (Date.now() - post.createdAt) / (3600 * 1000));
    const engagement = post.likes.length * 3 + post.comments.length * 5 + (post.pinned ? 8 : 0);
    return engagement / Math.pow(ageHours + 2, 0.35);
  }

  function getVisiblePosts({ tab = "all", topic = "ALL", query = "", sort = "latest" } = {}) {
    const me = getCurrentUser();
    let list = state.posts.filter((p) => canViewPost(p, me));

    if (tab === "following") {
      if (!me) return [];
      list = list.filter((p) => me.following.includes(p.authorId) || p.authorId === me.id);
    }

    if (topic && topic !== "ALL") {
      list = list.filter((p) => p.tags.includes(topic));
    }

    const q = String(query || "").trim().toLowerCase();
    if (q) {
      list = list.filter((p) => {
        const author = getUserById(p.authorId);
        const hay = [
          p.title,
          p.content,
          p.tags.join(" "),
          author ? author.nickname : "",
          author ? author.studentId : ""
        ]
          .join(" ")
          .toLowerCase();
        return hay.includes(q);
      });
    }

    if (tab === "trending" || sort === "hot") {
      list.sort((a, b) => computeHotScore(b) - computeHotScore(a));
    } else {
      list.sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return b.createdAt - a.createdAt;
      });
    }

    return list;
  }

  function getTrendingPosts(limit = 5) {
    const me = getCurrentUser();
    return state.posts
      .filter((p) => p.visibility === "public" && canViewPost(p, me))
      .slice()
      .sort((a, b) => computeHotScore(b) - computeHotScore(a))
      .slice(0, limit);
  }

  function getPostById(postId) {
    return state.posts.find((p) => p.id === postId) || null;
  }

  function createPost({ title, content, images, tags, visibility }) {
    const me = getCurrentUser();
    if (!me) return { ok: false };
    const post = {
      id: genId("p"),
      authorId: me.id,
      title: String(title || "").trim(),
      content: String(content || "").trim(),
      images: Array.isArray(images) ? images : [],
      tags: Array.isArray(tags) && tags.length ? tags : ["#CampusWalk"],
      visibility: visibility || "public",
      pinned: false,
      likes: [],
      comments: [],
      createdAt: Date.now()
    };
    state.posts.unshift(post);
    me.lastActiveAt = Date.now();
    saveState();
    emit("postcreated", post);
    return { ok: true, post };
  }

  function updatePost(postId, { title, content, images, tags, visibility }) {
    const me = getCurrentUser();
    const post = getPostById(postId);
    if (!me || !post || (post.authorId !== me.id && me.role !== "admin")) return { ok: false };
    post.title = String(title || "").trim();
    post.content = String(content || "").trim();
    post.images = Array.isArray(images) ? images : post.images;
    post.tags = Array.isArray(tags) && tags.length ? tags : post.tags;
    post.visibility = visibility || post.visibility;
    post.editedAt = Date.now();
    saveState();
    return { ok: true, post };
  }

  function deletePost(postId) {
    const me = getCurrentUser();
    const post = getPostById(postId);
    if (!me || !post) return { ok: false };
    if (post.authorId !== me.id && me.role !== "admin") return { ok: false };
    state.posts = state.posts.filter((p) => p.id !== postId);
    if (me.role === "admin" && post.authorId !== me.id) {
      addAuditLog(me.nickname, `Removed post "${post.title.slice(0, 32)}"`);
    }
    saveState();
    return { ok: true };
  }

  function toggleLike(postId) {
    const me = getCurrentUser();
    const post = getPostById(postId);
    if (!me || !post) return { ok: false };
    const idx = post.likes.indexOf(me.id);
    let liked = false;
    if (idx >= 0) {
      post.likes.splice(idx, 1);
    } else {
      post.likes.push(me.id);
      liked = true;
      if (post.authorId !== me.id) {
        pushNotification({
          toUserId: post.authorId,
          fromUserId: me.id,
          type: "like",
          text: `${me.nickname} liked "${post.title.slice(0, 28)}"`,
          postId: post.id
        });
      }
    }
    me.lastActiveAt = Date.now();
    saveState();
    return { ok: true, liked, count: post.likes.length };
  }

  function toggleBookmark(postId) {
    const me = getCurrentUser();
    if (!me) return { ok: false };
    if (!Array.isArray(me.bookmarks)) me.bookmarks = [];
    const idx = me.bookmarks.indexOf(postId);
    let saved = false;
    if (idx >= 0) {
      me.bookmarks.splice(idx, 1);
    } else {
      me.bookmarks.push(postId);
      saved = true;
    }
    saveState();
    return { ok: true, saved };
  }

  function repostPost(postId) {
    const me = getCurrentUser();
    const orig = getPostById(postId);
    if (!me || !orig) return { ok: false };
    const origAuthor = getUserById(orig.authorId);
    const created = createPost({
      title: `Repost: ${orig.title}`,
      content: `Shared from @${origAuthor ? origAuthor.nickname : "SZU Student"}:\n\n${orig.content}`,
      images: orig.images.slice(0, 1),
      tags: orig.tags.slice(),
      visibility: "public"
    });
    return created;
  }

  function addComment(postId, { text, imageUrl }) {
    const me = getCurrentUser();
    const post = getPostById(postId);
    if (!me || !post) return { ok: false };
    const cleanText = String(text || "").trim();
    const cleanImg = String(imageUrl || "").trim();
    if (!cleanText && !cleanImg) return { ok: false };
    const comment = {
      id: genId("c"),
      authorId: me.id,
      text: cleanText,
      imageUrl: cleanImg,
      createdAt: Date.now()
    };
    post.comments.push(comment);
    me.lastActiveAt = Date.now();
    if (post.authorId !== me.id) {
      pushNotification({
        toUserId: post.authorId,
        fromUserId: me.id,
        type: "comment",
        text: `${me.nickname} commented on "${post.title.slice(0, 26)}"`,
        postId: post.id
      });
    }
    saveState();
    return { ok: true, comment };
  }

  function deleteComment(postId, commentId) {
    const me = getCurrentUser();
    const post = getPostById(postId);
    if (!me || !post) return { ok: false };
    const c = post.comments.find((x) => x.id === commentId);
    if (!c) return { ok: false };
    if (c.authorId !== me.id && post.authorId !== me.id && me.role !== "admin") return { ok: false };
    post.comments = post.comments.filter((x) => x.id !== commentId);
    saveState();
    return { ok: true };
  }

  // ---------- Admin Moderation ----------
  function addAuditLog(adminName, action) {
    if (!Array.isArray(state.auditLogs)) state.auditLogs = [];
    state.auditLogs.unshift({
      id: genId("log"),
      adminName,
      action,
      createdAt: Date.now()
    });
  }

  function adminToggleBan(targetUserId, reason) {
    const me = getCurrentUser();
    const target = getUserById(targetUserId);
    if (!me || me.role !== "admin" || !target || target.role === "admin") return { ok: false };
    target.banned = !target.banned;
    target.banReason = target.banned ? (reason || "Violated SZU Pulse Community Guidelines") : "";
    addAuditLog(
      me.nickname,
      target.banned
        ? `Banned ${target.studentId} (${target.nickname}) — ${target.banReason}`
        : `Unbanned ${target.studentId} (${target.nickname})`
    );
    saveState();
    return { ok: true, banned: target.banned };
  }

  function adminResetUserProfile(targetUserId) {
    const me = getCurrentUser();
    const target = getUserById(targetUserId);
    if (!me || me.role !== "admin" || !target || target.role === "admin") return { ok: false };
    const oldNick = target.nickname;
    target.nickname = `SZU_Student_${target.studentId.slice(-4)}`;
    target.bio = "Profile reset by campus administrator in accordance with community rules.";
    target.avatar = { type: "preset", bg: "linear-gradient(135deg,#475569,#94a3b8)", emoji: "🎓" };
    target.interests = ["#CampusWalk"];
    addAuditLog(me.nickname, `Reset profile for ${target.studentId} (was "${oldNick}")`);
    saveState();
    return { ok: true, user: target };
  }

  function adminTogglePinPost(postId) {
    const me = getCurrentUser();
    const post = getPostById(postId);
    if (!me || me.role !== "admin" || !post) return { ok: false };
    post.pinned = !post.pinned;
    addAuditLog(me.nickname, `${post.pinned ? "Pinned" : "Unpinned"} post "${post.title.slice(0, 30)}"`);
    saveState();
    return { ok: true, pinned: post.pinned };
  }

  // ---------- Notifications & Teammate Extension Helpers ----------
  function pushNotification({ toUserId, fromUserId, type, text, postId }) {
    if (!Array.isArray(state.notifications)) state.notifications = [];
    state.notifications.unshift({
      id: genId("n"),
      toUserId,
      fromUserId,
      type,
      text,
      postId: postId || null,
      read: false,
      createdAt: Date.now()
    });
    emit("notification", state.notifications[0]);
  }

  function resetDemoData() {
    state = window.SZUSeed.createInitialState();
    setSessionUserId(null, false);
    saveState();
    emit("authchange", null);
  }

  // Core Store Export
  window.SZUStore = {
    getState: () => state,
    subscribe,
    emit,
    getCurrentUser,
    getUserById,
    getUserByStudentId,
    loginUser,
    registerUser,
    logoutUser,
    resetPassword,
    updateProfile,
    incrementProfileView,
    isFollowing,
    toggleFollow,
    getFollowers,
    getFollowing,
    getRecommendedUsers,
    getVisiblePosts,
    getTrendingPosts,
    getPostById,
    computeHotScore,
    createPost,
    updatePost,
    deletePost,
    toggleLike,
    toggleBookmark,
    repostPost,
    addComment,
    deleteComment,
    adminToggleBan,
    adminResetUserProfile,
    adminTogglePinPost,
    resetDemoData
  };

  // Documented Public API Bridge for Teammate A (messages.js) & Teammate B (checkin.js)
  window.SZUPulseAPI = {
    getCurrentUser,
    getAllUsers: () => state.users.filter((u) => !u.banned),
    getUserById,
    subscribe,
    getNotifications(userId) {
      const uid = userId || (getCurrentUser() && getCurrentUser().id);
      if (!uid) return [];
      return (state.notifications || []).filter((n) => n.toUserId === uid);
    },
    markNotificationRead(notifId) {
      const target = (state.notifications || []).find((n) => n.id === notifId);
      if (target) {
        target.read = true;
        saveState();
      }
    },
    markAllNotificationsRead(userId) {
      const uid = userId || (getCurrentUser() && getCurrentUser().id);
      (state.notifications || []).forEach((n) => {
        if (n.toUserId === uid) n.read = true;
      });
      saveState();
    },
    getThreads(userId) {
      const uid = userId || (getCurrentUser() && getCurrentUser().id);
      if (!uid) return [];
      return (state.dmThreads || []).filter((t) => t.participants.includes(uid));
    },
    sendMessage(toUserId, text) {
      const me = getCurrentUser();
      if (!me || !text || !text.trim()) return { ok: false };
      if (!Array.isArray(state.dmThreads)) state.dmThreads = [];
      let thread = state.dmThreads.find(
        (t) => t.participants.includes(me.id) && t.participants.includes(toUserId)
      );
      if (!thread) {
        thread = { id: genId("t"), participants: [me.id, toUserId], messages: [] };
        state.dmThreads.unshift(thread);
      }
      const msg = {
        id: genId("m"),
        senderId: me.id,
        text: text.trim(),
        createdAt: Date.now()
      };
      thread.messages.push(msg);
      saveState();
      return { ok: true, thread, message: msg };
    },
    getCheckinData(userId) {
      const uid = userId || (getCurrentUser() && getCurrentUser().id);
      if (!uid) return { dates: [], points: 0, moods: {} };
      if (!state.checkins) state.checkins = {};
      if (!state.checkins[uid]) state.checkins[uid] = { dates: [], points: 0, moods: {} };
      return state.checkins[uid];
    },
    saveCheckinData(userId, data) {
      if (!state.checkins) state.checkins = {};
      state.checkins[userId] = data;
      saveState();
    },
    toast(message, type = "info") {
      emit("toast", { message, type });
    },
    openAuth() {
      emit("open-auth");
    },
    openProfile(userId) {
      emit("open-profile", userId);
    },
    openPost(postId) {
      emit("open-post", postId);
    },
    openMessagesWith(userId) {
      emit("open-messages-with", userId);
    }
  };
})();
