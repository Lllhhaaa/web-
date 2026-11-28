/* ==========================================================================
   SZU Pulse — Initial Campus Demo Data
   All artwork references local SVG illustrations in assets/posts/ so every
   image loads reliably 100% offline during classroom demonstrations.
   ========================================================================== */

(function () {
  const now = Date.now();
  const MIN = 60 * 1000;
  const HOUR = 60 * MIN;
  const DAY = 24 * HOUR;

  const AVATAR_PRESETS = [
    { id: "av-crimson", bg: "linear-gradient(135deg,#9b1c31,#e11d48)", emoji: "🦊" },
    { id: "av-ocean", bg: "linear-gradient(135deg,#1d4ed8,#06b6d4)", emoji: "🐳" },
    { id: "av-amber", bg: "linear-gradient(135deg,#d97706,#f59e0b)", emoji: "🐱" },
    { id: "av-emerald", bg: "linear-gradient(135deg,#047857,#10b981)", emoji: "🐼" },
    { id: "av-violet", bg: "linear-gradient(135deg,#6d28d9,#ec4899)", emoji: "🦉" },
    { id: "av-slate", bg: "linear-gradient(135deg,#334155,#64748b)", emoji: "🚀" }
  ];

  const INTEREST_OPTIONS = [
    "#Coding",
    "#Photography",
    "#StudyDaily",
    "#Foodie",
    "#Coffee",
    "#Basketball",
    "#Music",
    "#CampusWalk",
    "#AIResearch",
    "#Design"
  ];

  const QUICK_EMOJIS = ["🔥", "❤️", "😂", "👏", "🎓", "☕", "📸", "✨", "💪", "🍜", "🏀", "🎉"];

  function createInitialState() {
    return {
      version: 1,
      users: [
        {
          id: "u_admin",
          studentId: "admin",
          password: "Admin@2026",
          role: "admin",
          nickname: "SZU Campus Admin",
          major: "Student Affairs · Moderation",
          bio: "Official SZU Pulse administrator keeping our Yuehai & Lihu community welcoming and safe.",
          avatar: { type: "preset", bg: "linear-gradient(135deg,#0f172a,#9b1c31)", emoji: "🛡️" },
          interests: ["#CampusWalk", "#StudyDaily"],
          following: ["u_alex", "u_maya"],
          bookmarks: [],
          banned: false,
          banReason: "",
          profileViews: 128,
          lastActiveAt: now - 5 * MIN,
          createdAt: now - 40 * DAY
        },
        {
          id: "u_alex",
          studentId: "2024150185",
          password: "Szu@2026",
          role: "student",
          nickname: "Alex Lin",
          major: "CSSE · Junior (Intl Class)",
          bio: "CS junior @ ZhiTeng Building. Building web apps by day, chasing Wenshan Lake sunsets and iced Americanos by evening.",
          avatar: { type: "preset", bg: AVATAR_PRESETS[0].bg, emoji: AVATAR_PRESETS[0].emoji },
          interests: ["#Coding", "#Photography", "#Coffee", "#AIResearch"],
          following: ["u_maya", "u_ryan"],
          bookmarks: ["p_2", "p_4"],
          banned: false,
          banReason: "",
          profileViews: 84,
          lastActiveAt: now - 12 * MIN,
          createdAt: now - 30 * DAY
        },
        {
          id: "u_maya",
          studentId: "2024150102",
          password: "Szu@2026",
          role: "student",
          nickname: "Maya Chen",
          major: "Art & Design · Sophomore",
          bio: "Film camera addict, canteen food critic, and bougainvillea hunter across Yuehai Campus.",
          avatar: { type: "preset", bg: AVATAR_PRESETS[4].bg, emoji: AVATAR_PRESETS[4].emoji },
          interests: ["#Photography", "#Foodie", "#CampusWalk", "#Design"],
          following: ["u_alex", "u_chloe"],
          bookmarks: ["p_1"],
          banned: false,
          banReason: "",
          profileViews: 142,
          lastActiveAt: now - 28 * MIN,
          createdAt: now - 26 * DAY
        },
        {
          id: "u_ryan",
          studentId: "2024150218",
          password: "Szu@2026",
          role: "student",
          nickname: "Ryan Zhou",
          major: "CSSE · Junior",
          bio: "Hackathon teammate finder & South Court 5v5 regular. Ask me about JavaScript or pickup games!",
          avatar: { type: "preset", bg: AVATAR_PRESETS[1].bg, emoji: AVATAR_PRESETS[1].emoji },
          interests: ["#Coding", "#Basketball", "#Music", "#AIResearch"],
          following: ["u_alex"],
          bookmarks: [],
          banned: false,
          banReason: "",
          profileViews: 67,
          lastActiveAt: now - 1 * HOUR,
          createdAt: now - 22 * DAY
        },
        {
          id: "u_chloe",
          studentId: "2024150309",
          password: "Szu@2026",
          role: "student",
          nickname: "Chloe Wu",
          major: "FinTech · Senior",
          bio: "Living on South Library 4F until finals are over. Always down for iced lemon tea breaks.",
          avatar: { type: "preset", bg: AVATAR_PRESETS[2].bg, emoji: AVATAR_PRESETS[2].emoji },
          interests: ["#StudyDaily", "#Coffee", "#Foodie", "#CampusWalk"],
          following: ["u_maya", "u_alex"],
          bookmarks: ["p_3"],
          banned: false,
          banReason: "",
          profileViews: 93,
          lastActiveAt: now - 2 * HOUR,
          createdAt: now - 18 * DAY
        },
        {
          id: "u_demo_warn",
          studentId: "2024150999",
          password: "Szu@2026",
          role: "student",
          nickname: "AdPromo_Test99",
          major: "Unverified Account",
          bio: "Click my shady link for instant exam answers!! (Demo account for Admin Ban & Reset testing)",
          avatar: { type: "preset", bg: AVATAR_PRESETS[5].bg, emoji: AVATAR_PRESETS[5].emoji },
          interests: ["#StudyDaily"],
          following: [],
          bookmarks: [],
          banned: false,
          banReason: "",
          profileViews: 9,
          lastActiveAt: now - 3 * DAY,
          createdAt: now - 5 * DAY
        }
      ],
      posts: [
        {
          id: "p_1",
          authorId: "u_maya",
          title: "Golden hour over Wenshan Lake never misses ✨",
          content: "Walked past the Litchi Pavilion right after my 5:30 PM studio critique and caught the entire sky turning SZU crimson and amber. Honestly the best five-minute recharge between deadlines.\n\nAnyone else have favorite sunset spots around Yuehai or Lihu?",
          images: ["assets/posts/litchi-lake.svg"],
          tags: ["#Photography", "#CampusWalk"],
          visibility: "public",
          pinned: true,
          likes: ["u_alex", "u_ryan", "u_chloe", "u_admin"],
          comments: [
            {
              id: "c_101",
              authorId: "u_alex",
              text: "The color gradient is unreal! The rooftop terrace near ZhiTeng Building is also a hidden gem around 6 PM 📸",
              imageUrl: "",
              createdAt: now - 2.5 * HOUR
            },
            {
              id: "c_102",
              authorId: "u_chloe",
              text: "Saving this view as my motivation to survive final week 😭❤️",
              imageUrl: "",
              createdAt: now - 1.8 * HOUR
            }
          ],
          createdAt: now - 3 * HOUR
        },
        {
          id: "p_2",
          authorId: "u_ryan",
          title: "SZU Winter Hackathon 48h Recap — We actually shipped before demo day!",
          content: "Two pots of coffee, 147 git commits, and one last-minute CSS grid rescue at 3:40 AM inside ZhiTeng Building. Huge shoutout to our Web Programming teammates for pulling off a clean HTML5 + CSS3 + JS build with zero framework bloat.\n\nDrop a comment if you're looking for hackathon teammates next semester!",
          images: ["assets/posts/hackathon.svg"],
          tags: ["#Coding", "#AIResearch"],
          visibility: "public",
          pinned: false,
          likes: ["u_alex", "u_maya", "u_chloe"],
          comments: [
            {
              id: "c_103",
              authorId: "u_maya",
              text: "Count me in for UI/UX design next round! 🎨🔥",
              imageUrl: "",
              createdAt: now - 4 * HOUR
            }
          ],
          createdAt: now - 6 * HOUR
        },
        {
          id: "p_3",
          authorId: "u_chloe",
          title: "South Library 4F Night Study Check-in ☕📚",
          content: "Claimed a window desk on 4F right before the evening rush. Current playlist: lo-fi beats + rain sounds. Finishing my Web Programming project report tonight—if anyone wants a quiet study buddy till 10:30 PM, wave at desk B-14!",
          images: ["assets/posts/south-library.svg"],
          tags: ["#StudyDaily", "#Coffee"],
          visibility: "public",
          pinned: false,
          likes: ["u_alex", "u_maya"],
          comments: [
            {
              id: "c_104",
              authorId: "u_ryan",
              text: "Respect the grind 💪 Bringing extra snacks if I head over after basketball.",
              imageUrl: "",
              createdAt: now - 7 * HOUR
            }
          ],
          createdAt: now - 10 * HOUR
        },
        {
          id: "p_4",
          authorId: "u_maya",
          title: "Litchi Hills Canteen Dim Sum + Iced Lemon Tea Review (9.5/10)",
          content: "Finally tried the freshly steamed shrimp dumplings at the second-floor window paired with extra-ice lemon tea. Super budget-friendly and comes out piping hot in under 3 minutes.\n\nPro tip: go at 11:25 AM before the 12:00 class rush!",
          images: ["assets/posts/canteen-food.svg"],
          tags: ["#Foodie", "#CampusWalk"],
          visibility: "public",
          pinned: false,
          likes: ["u_alex", "u_ryan", "u_chloe", "u_admin"],
          comments: [],
          createdAt: now - 18 * HOUR
        },
        {
          id: "p_5",
          authorId: "u_ryan",
          title: "Friday 5v5 Pickup Basketball at South Sports Court 🏀",
          content: "Looking for 3 more players for a friendly 5v5 run tomorrow at 17:30 on Court #4. All skill levels welcome—good vibes, hydration breaks, and post-game milk tea guaranteed!",
          images: ["assets/posts/basketball-sunset.svg"],
          tags: ["#Basketball", "#CampusWalk"],
          visibility: "public",
          pinned: false,
          likes: ["u_alex"],
          comments: [
            {
              id: "c_105",
              authorId: "u_alex",
              text: "I'm in! Saving one spot for my roommate too.",
              imageUrl: "",
              createdAt: now - 20 * HOUR
            }
          ],
          createdAt: now - 1 * DAY
        },
        {
          id: "p_6",
          authorId: "u_alex",
          title: "Bougainvillea archway in full bloom on Yuehai main walk 🌸",
          content: "You know Shenzhen autumn has officially peaked when every pathway across Yuehai Campus turns into a bright crimson flower tunnel. Shot this on my walk from the dorm to the CS lab.",
          images: ["assets/posts/campus-flowers.svg"],
          tags: ["#Photography", "#CampusWalk", "#Design"],
          visibility: "public",
          pinned: false,
          likes: ["u_maya", "u_chloe"],
          comments: [],
          createdAt: now - 2 * DAY
        },
        {
          id: "p_7",
          authorId: "u_alex",
          title: "[Private Note] Final Week Study Checklist & Presentation Cue Cards",
          content: "Only visible to myself when logged in as Alex Lin: 1) Walk through Guest mode restrictions; 2) Register a fresh Student ID live; 3) Publish a photo post and verify Hot Ranking updates; 4) Switch to Admin to ban & reset AdPromo_Test99.",
          images: [],
          tags: ["#StudyDaily"],
          visibility: "private",
          pinned: false,
          likes: [],
          comments: [],
          createdAt: now - 30 * MIN
        }
      ],
      auditLogs: [
        {
          id: "log_1",
          adminName: "SZU Campus Admin",
          action: "Pinned campus sunset showcase post (p_1)",
          createdAt: now - 2 * HOUR
        },
        {
          id: "log_2",
          adminName: "SZU Campus Admin",
          action: "Flagged account 2024150999 (AdPromo_Test99) for review",
          createdAt: now - 1 * DAY
        }
      ],
      // Starter data for Teammate A (Messages & Notifications)
      notifications: [
        {
          id: "n_1",
          toUserId: "u_alex",
          fromUserId: "u_maya",
          type: "like",
          text: "Maya Chen liked your campus moment",
          postId: "p_6",
          read: false,
          createdAt: now - 35 * MIN
        },
        {
          id: "n_2",
          toUserId: "u_alex",
          fromUserId: "u_chloe",
          type: "follow",
          text: "Chloe Wu started following you",
          postId: null,
          read: false,
          createdAt: now - 2 * HOUR
        }
      ],
      dmThreads: [
        {
          id: "t_alex_maya",
          participants: ["u_alex", "u_maya"],
          messages: [
            {
              id: "m_1",
              senderId: "u_maya",
              text: "Hey Alex! Loved your bougainvillea shot—what lens did you use?",
              createdAt: now - 50 * MIN
            },
            {
              id: "m_2",
              senderId: "u_alex",
              text: "Thanks Maya! Just phone portrait mode right after morning class 😄",
              createdAt: now - 42 * MIN
            }
          ]
        },
        {
          id: "t_alex_ryan",
          participants: ["u_alex", "u_ryan"],
          messages: [
            {
              id: "m_3",
              senderId: "u_ryan",
              text: "Court #4 at 17:30 tomorrow still on?",
              createdAt: now - 3 * HOUR
            }
          ]
        }
      ],
      // Starter data for Teammate B (Daily Check-in & Campus Streaks)
      checkins: {
        u_alex: {
          dates: [
            new Date(now - 2 * DAY).toISOString().slice(0, 10),
            new Date(now - 1 * DAY).toISOString().slice(0, 10)
          ],
          points: 20,
          moods: {}
        }
      }
    };
  }

  window.SZUSeed = {
    AVATAR_PRESETS,
    INTEREST_OPTIONS,
    QUICK_EMOJIS,
    createInitialState
  };
})();
