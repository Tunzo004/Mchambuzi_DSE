// Shared navigation and appearance preferences for every page.
(() => {
  const root = document.documentElement;
  const themeKey = "mchambuzi-theme";
  const themeButtons = document.querySelectorAll(".theme-toggle");
  const menuButton = document.querySelector(".menu-toggle");
  const navigation = document.querySelector(".site-nav");

  function applyTheme(theme) {
    root.dataset.theme = theme;
    const dark = theme === "dark";
    themeButtons.forEach((button) => {
      button.setAttribute("aria-label", dark ? "Washa hali ya mwanga" : "Washa hali ya giza");
      button.querySelector("span").textContent = dark ? "☀" : "☾";
    });
  }

  let savedTheme = "light";
  try {
    savedTheme = localStorage.getItem(themeKey) || "light";
  } catch (error) {
    console.warn("Mapendeleo ya mwonekano hayawezi kusomwa kwenye kivinjari hiki.", error);
  }
  applyTheme(savedTheme === "dark" ? "dark" : "light");

  themeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
      applyTheme(nextTheme);
      try {
        localStorage.setItem(themeKey, nextTheme);
      } catch (error) {
        console.warn("Mapendeleo ya mwonekano hayawezi kuhifadhiwa kwenye kivinjari hiki.", error);
      }
    });
  });

  if (menuButton && navigation) {
    menuButton.addEventListener("click", () => {
      const isOpen = menuButton.getAttribute("aria-expanded") === "true";
      menuButton.setAttribute("aria-expanded", String(!isOpen));
      menuButton.setAttribute("aria-label", isOpen ? "Fungua menyu" : "Funga menyu");
      navigation.classList.toggle("is-open", !isOpen);
    });
    navigation.addEventListener("click", (event) => {
      if (event.target.closest("a")) {
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "Fungua menyu");
        navigation.classList.remove("is-open");
      }
    });
  }

  document.querySelectorAll("[data-current-year]").forEach((element) => {
    element.textContent = String(new Date().getFullYear());
  });
})();
