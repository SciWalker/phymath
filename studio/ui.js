const $ = (selector) => document.querySelector(selector);
const theme = $("#theme"),
  menu = $("#menu"),
  dialog = $("dialog");
theme.setAttribute(
  "aria-pressed",
  document.documentElement.classList.contains("dark"),
);
theme.onclick = () => {
  const dark = document.documentElement.classList.toggle("dark");
  theme.setAttribute("aria-pressed", dark);
  try {
    localStorage.theme = dark ? "dark" : "light";
  } catch {}
};
menu.onclick = () =>
  menu.setAttribute("aria-expanded", $("nav").classList.toggle("show"));
$("#find").onclick = () => dialog.showModal();
function filter(input, selector, empty) {
  input.oninput = () => {
    let count = 0;
    for (const el of document.querySelectorAll(selector)) {
      el.hidden = !el.textContent
        .toLowerCase()
        .includes(input.value.toLowerCase().trim());
      if (!el.hidden) count++;
    }
    empty.hidden = count > 0;
  };
}
filter($("dialog input"), "#results a", $("dialog p"));
if ($("#filter")) filter($("#filter"), ".card", $("#empty"));
