// Shared Supabase session UI and email/password authentication.
(() => {
  const client = window.mchambuziSupabase;
  const controls = document.getElementById("auth-controls");
  const authStatus = document.getElementById("auth-status");
  const loginForm = document.getElementById("login-form");
  const signupForm = document.getElementById("signup-form");
  function redirectAuthenticatedForm(session) {
    if (session && (loginForm || signupForm)) window.location.replace("history.html");
  }

  function setFormStatus(message, kind = "") {
    if (!authStatus) return;
    authStatus.textContent = message;
    authStatus.dataset.state = kind;
  }

  function updatePageAccess(session) {
    window.mchambuziSession = session;
    document.querySelectorAll(".auth-only").forEach((element) => {
      element.hidden = !session;
    });
    document.querySelectorAll(".guest-only").forEach((element) => {
      element.hidden = Boolean(session);
    });
    if (!controls) return;

    controls.replaceChildren();
    if (session?.user) {
      const email = document.createElement("span");
      email.className = "auth-user";
      email.textContent = session.user.email || "Mtumiaji";
      const logout = document.createElement("button");
      logout.type = "button";
      logout.className = "auth-button auth-logout";
      logout.textContent = "Toka";
      logout.addEventListener("click", async () => {
        logout.disabled = true;
        try {
          const { error } = await client.auth.signOut();
          if (error) throw error;
        } catch (error) {
          logout.disabled = false;
          console.error("Imeshindikana kutoka kwenye akaunti.", error);
          const feedback = document.createElement("span");
          feedback.className = "auth-feedback";
          feedback.setAttribute("role", "status");
          feedback.textContent = "Imeshindikana kutoka. Tafadhali jaribu tena.";
          controls.append(feedback);
        }
      });
      controls.append(email, logout);
    } else {
      const login = document.createElement("a");
      login.className = "auth-button auth-login";
      login.href = "login.html";
      login.textContent = "Ingia";
      const signup = document.createElement("a");
      signup.className = "auth-button auth-signup";
      signup.href = "signup.html";
      signup.textContent = "Jisajili";
      controls.append(login, signup);
    }
    controls.removeAttribute("aria-label");
    document.dispatchEvent(new CustomEvent("mchambuzi:auth", { detail: { session } }));
  }

  window.mchambuziGetSession = async () => {
    if (!client) return null;
    const { data, error } = await client.auth.getSession();
    if (error) throw error;
    return data.session;
  };
  window.mchambuziAuthReady = (async () => {
    if (!client) {
      updatePageAccess(null);
      document.querySelectorAll("[data-auth-notice]").forEach((element) => {
        element.textContent = window.mchambuziSupabaseError;
        element.hidden = false;
      });
      if (authStatus) setFormStatus(window.mchambuziSupabaseError, "error");
      return null;
    }

    client.auth.onAuthStateChange((_event, session) => {
      updatePageAccess(session);
    });
    try {
      const session = await window.mchambuziGetSession();
      updatePageAccess(session);
      redirectAuthenticatedForm(session);
      return session;
    } catch (error) {
      console.error("Imeshindikana kusoma hali ya akaunti.", error);
      updatePageAccess(null);
      document.querySelectorAll("[data-auth-notice]").forEach((element) => {
        element.textContent = "Hali ya akaunti haikuweza kusomwa. Pakia ukurasa upya au jaribu tena.";
        element.hidden = false;
      });
      return null;
    }
  })();

  async function submitAuthForm(form, mode) {
    const email = form.elements.email.value.trim();
    const password = form.elements.password.value;
    const fullName = form.elements.full_name?.value.trim() || "";
    const confirmation = form.elements.password_confirm?.value;
    const button = form.querySelector('[type="submit"]');

    if (!client) {
      setFormStatus(window.mchambuziSupabaseError, "error");
      return;
    }
    if (!email || !form.elements.email.validity.valid) {
      setFormStatus("Ingiza anwani sahihi ya barua pepe.", "error");
      form.elements.email.focus();
      return;
    }
    if (password.length < 8) {
      setFormStatus("Nenosiri liwe na angalau herufi 8.", "error");
      form.elements.password.focus();
      return;
    }
    if (mode === "signup" && fullName.length < 2) {
      setFormStatus("Jina kamili liwe na angalau herufi 2.", "error");
      form.elements.full_name.focus();
      return;
    }
    if (mode === "signup" && password !== confirmation) {
      setFormStatus("Nenosiri na uthibitisho wake havifanani.", "error");
      form.elements.password_confirm.focus();
      return;
    }

    button.disabled = true;
    setFormStatus(mode === "login" ? "Inaingia kwenye akaunti..." : "Inatengeneza akaunti...");
    try {
      const result = mode === "login"
        ? await client.auth.signInWithPassword({ email, password })
        : await client.auth.signUp({
          email,
          password,
          options: { data: { full_name: fullName } }
        });
      if (result.error) throw result.error;
      if (mode === "signup" && !result.data.session) {
        setFormStatus("Akaunti imetengenezwa. Fungua barua pepe yako kuthibitisha akaunti kabla ya kuingia.", "success");
        form.reset();
        return;
      }
      setFormStatus(mode === "login" ? "Umeingia kikamilifu." : "Akaunti imetengenezwa kikamilifu.", "success");
      window.location.assign("history.html");
    } catch (error) {
      console.error(`Hitilafu ya ${mode === "login" ? "kuingia" : "usajili"}.`, error);
      setFormStatus(
        mode === "login"
          ? "Imeshindikana kuingia. Hakiki barua pepe na nenosiri kisha ujaribu tena."
          : "Usajili haujakamilika. Kagua taarifa na jaribu tena; barua pepe huenda tayari imesajiliwa.",
        "error"
      );
    } finally {
      button.disabled = false;
    }
  }

  if (loginForm) {
    loginForm.addEventListener("submit", (event) => {
      event.preventDefault();
      submitAuthForm(loginForm, "login");
    });
  }
  if (signupForm) {
    signupForm.addEventListener("submit", (event) => {
      event.preventDefault();
      submitAuthForm(signupForm, "signup");
    });
  }
})();
