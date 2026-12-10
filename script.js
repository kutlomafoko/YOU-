
(() => {
  "use strict";
  
const SUPABASE_URL = "https://xywlgnpgmzjqjzjojltv.supabase.co";

const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_KXXQRwW2Z4vzu73pljXBYg_92w2sQpf";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);


  const $ = (selector) => document.querySelector(selector);

  const notificationList = $("#notificationList");
  const notificationCount = $("#notificationCount");
  const assistantMessage = $("#assistantMessage");
  const connectionStatus = $("#connectionStatus");

  let notifications = [];

  // ASTRA LUMEN SPEECH
  function astraSpeak(message) {
    if (!("speechSynthesis" in window)) return;

    speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(message);
    speech.rate = 0.95;
    speech.pitch = 1.1;
    speech.volume = 1;

    speechSynthesis.speak(speech);
  }

  // ASTRA LUMEN NOTIFICATION DISPLAY
  function addNotification(type, sender, message) {

    const notification = {
      type,
      sender,
      message,
      time: new Date().toLocaleTimeString()
    };

    notifications.unshift(notification);

    notificationCount.textContent = notifications.length;

    renderNotifications();

    const announcement =
      `${sender} sent you a ${type}. ${message}`;

    assistantMessage.textContent = announcement;

    astraSpeak(announcement);

    // Browser notification
    if ("Notification" in window &&
        Notification.permission === "granted") {

      new Notification("Astra Lumen ✧", {
        body: announcement,
        icon: "icon.png"
      });
    }
  }

  // DISPLAY NOTIFICATIONS
  function renderNotifications() {

    notificationList.innerHTML = "";

    if (!notifications.length) {
      notificationList.innerHTML = `
        <div class="empty-state">
          <span>✧</span>
          <p>Your universe is peaceful.</p>
          <small>New messages and calls will appear here.</small>
        </div>
      `;
      return;
    }

    notifications.forEach(item => {

      const element = document.createElement("div");

      element.className = "notification-item";

      const title = document.createElement("strong");
      title.textContent = `${item.type} · ${item.sender}`;

      const message = document.createElement("p");
      message.textContent = item.message;

      const time = document.createElement("small");
      time.textContent = item.time;

      element.append(title, message, time);

      notificationList.appendChild(element);
    });
  }

  // REQUEST NOTIFICATION PERMISSION
  $("#enableNotifications").addEventListener("click", async () => {

    if (!("Notification" in window)) {
      assistantMessage.textContent =
        "Your browser does not support browser notifications.";
      return;
    }

    const permission = await Notification.requestPermission();

    if (permission === "granted") {
      assistantMessage.textContent =
        "Notifications activated. I'll keep you updated.";

      astraSpeak("Notifications activated. I'm ready.");
    } else {
      assistantMessage.textContent =
        "Notifications are not enabled. You can change this in browser settings.";
    }
  });

  // FEATURE PANELS
  const panel = $("#communicationPanel");
  const panelTitle = $("#panelTitle");
  const panelContent = $("#panelContent");

  const featureContent = {

    messages: {
      title: "Private Messages",
      description: "Your private conversation will appear here."
    },

    calls: {
      title: "Our Calls",
      description: "Audio and video calling will be connected here."
    },

    requests: {
      title: "Call Requests",
      description: "Send and receive requests to talk."
    },

    lullabies: {
      title: "Our Lullabies",
      description: "Your shared music and lullaby player."
    },

    voice: {
      title: "Voice Messages",
      description: "Record and share your voice."
    },

    moments: {
      title: "Our Moments",
      description: "Your favourite memories together."
    }

  };

  document.querySelectorAll("[data-action]").forEach(button => {

    button.addEventListener("click", () => {

      const action = button.dataset.action;
      const feature = featureContent[action];

      panelTitle.textContent = feature.title;
      panelContent.textContent = feature.description;

      panel.scrollIntoView({
        behavior: "smooth",
        block: "center"
      });
    });

  });

  $("#closePanel").addEventListener("click", () => {
    panelContent.textContent = "Select a feature above to get started.";
    panelTitle.textContent = "Communication";
  });

  // LOCAL TEST NOTIFICATION
  // This is only for testing Astra's display and voice.
  window.testAstraNotification = () => {
    addNotification(
      "Message",
      "Your partner",
      "Hello! I was thinking about you. 💙"
    );
  };

  connectionStatus.textContent = "Interface ready";

  // =====================================
  // ASTRA LUMEN ACCOUNT SYSTEM
  // =====================================

  const authSection = $("#authSection");
  const loginForm = $("#loginForm");
  const registerForm = $("#registerForm");
  const loginTab = $("#showLogin");
  const registerTab = $("#showRegister");
  const authMessage = $("#authMessage");

  function showAuthTab(tab) {
    const registering = tab === "register";

    loginForm.classList.toggle("hidden", registering);
    registerForm.classList.toggle("hidden", !registering);

    loginTab.classList.toggle("active", !registering);
    registerTab.classList.toggle("active", registering);

    authMessage.textContent = "";
  }

  loginTab.addEventListener("click", () => showAuthTab("login"));
  registerTab.addEventListener("click", () => showAuthTab("register"));

  function showApp(isLoggedIn) {
    authSection.classList.toggle("hidden", isLoggedIn);

    document.querySelectorAll(
      ".main-container > :not(#authSection)"
    ).forEach(section => {
      section.classList.toggle("hidden", !isLoggedIn);
    });

    if (isLoggedIn) {
      connectionStatus.textContent = "Universe connected";
    } else {
      connectionStatus.textContent = "Sign in required";
    }
  }
  function showApp(isLoggedIn) {
    authSection.classList.toggle("hidden", isLoggedIn);

    document.querySelectorAll(
        ".main-container > :not(#authSection)"
    ).forEach(section => {
        section.classList.toggle("hidden", !isLoggedIn);
    });

    if (isLoggedIn) {
        connectionStatus.textContent = "Universe connected";
    } else {
        connectionStatus.textContent = "Sign in required";
    }
}

// PASTE SIGN OUT CODE HERE

// CREATE ACCOUNT
registerForm.addEventListener("submit", async (event) => {

  // CREATE ACCOUNT
  registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = $("#registerName").value.trim();
    const email = $("#registerEmail").value.trim();
    const password = $("#registerPassword").value;

    authMessage.textContent = "Creating your account...";

    const { data, error } = await supabaseClient.auth.signUp({
      email,
      password,
      options: {
        data: {
          display_name: name
        }
      }
    });

    if (error) {
      authMessage.textContent = error.message;
      return;
    }

    if (data.session) {
      authMessage.textContent = "Welcome to your universe! 💙";
      showApp(true);
      assistantMessage.textContent =
        `Welcome ${name}! Your universe with Skets is ready.`;
      astraSpeak(`Welcome ${name}. Your universe with Skets is ready.`);
    } else {
      authMessage.textContent =
        "Account created! Check your email for the confirmation link, then sign in.";
    }
  });

  // SIGN IN
  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = $("#loginEmail").value.trim();
    const password = $("#loginPassword").value;

    authMessage.textContent = "Entering your universe...";

    const { data, error } =
      await supabaseClient.auth.signInWithPassword({
        email,
        password

function showApp(isLoggedIn) {
    authSection.classList.toggle("hidden", isLoggedIn);

    document.querySelectorAll(
        ".main-container > :not(#authSection)"
    ).forEach(section => {
        section.classList.toggle("hidden", !isLoggedIn);
    });

    connectionStatus.textContent = isLoggedIn
        ? "Universe connected"
        : "Sign in required";
}

// SIGN OUT
const signOutButton = $("#signOutButton");

if (signOutButton) {
    signOutButton.addEventListener("click", async () => {
        const { error } = await supabaseClient.auth.signOut();

        if (error) {
            authMessage.textContent = error.message;
            return;
        }

        showAuthTab("login");
        showApp(false);
        authMessage.textContent = "You have signed out.";
    });
}

// CREATE ACCOUNT
registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = $("#registerName").value.trim();
    const email = $("#registerEmail").value.trim();
    const password = $("#registerPassword").value;

    authMessage.textContent = "Creating your account...";

    const { data, error } = await supabaseClient.auth.signUp({
        email,
        password,
        options: {
            data: { display_name: name }
        }
    });

    if (error) {
        authMessage.textContent = error.message;
        return;
    }

    if (data.session) {
        showApp(true);
        assistantMessage.textContent =
            `Welcome ${name}! Your universe with Skets is ready.`;
        astraSpeak(`Welcome ${name}. Your universe with Skets is ready.`);
    } else {
        authMessage.textContent =
            "Account created! Check your email for confirmation, then sign in.";
    }
});

// SIGN IN
loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = $("#loginEmail").value.trim();
    const password = $("#loginPassword").value;

    authMessage.textContent = "Entering your universe...";

    const { data, error } =
        await supabaseClient.auth.signInWithPassword({
            email,
            password
        });

    if (error) {
        authMessage.textContent = error.message;
        return;
    }

    const name = data.user.user_metadata?.display_name || "Welcome";

    showApp(true);
    assistantMessage.textContent =
        `${name}, welcome back! Your universe with Skets is ready.`;

    astraSpeak(`${name}, welcome back. Your universe with Skets is ready.`);
});

// RESTORE EXISTING SESSION
async function checkExistingSession() {
    const { data, error } = await supabaseClient.auth.getSession();

    if (error) {
        console.error("Session error:", error.message);
        showApp(false);
        return;
    }

    showApp(Boolean(data.session));
}

checkExistingSession();

supabaseClient.auth.onAuthStateChange((_event, session) => {
    showApp(Boolean(session));
});

  console.log("ASTRA LUMEN INITIALIZED");
  
  // REGISTER ASTRA LUMEN SERVICE WORKER

if ("serviceWorker" in navigator) {

  window.addEventListener("load", async () => {

    try {
      const registration =
        await navigator.serviceWorker.register("./sw.js");

      console.log("Astra Lumen PWA registered!");

      connectionStatus.textContent = "App ready";

    } catch (error) {
      console.error("Service worker error:", error);
    }

  });

}
})();

