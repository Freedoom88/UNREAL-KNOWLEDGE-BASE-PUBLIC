const input = document.querySelector("input");
if (input) {
  const narrow = matchMedia("(max-width: 430px)");
  function resize() {
    input.placeholder = narrow.matches
      ? input.dataset.short
      : input.getAttribute("aria-label");
  }
  narrow.addEventListener("change", resize);
  resize();
  const select = document.querySelector("select");
  const cards = [...document.querySelectorAll(".card")];
  const empty = document.querySelector("#empty");
  function filter() {
    let n = 0;
    const terms = input.value.toLowerCase().trim().split(/\s+/);
    for (const card of cards) {
      card.hidden =
        !!(select.value && card.dataset.category !== select.value) ||
        !terms.every((term) => card.textContent.toLowerCase().includes(term));
      if (!card.hidden) n++;
    }
    document.querySelector("output").value = n;
    empty.hidden = n > 0;
  }
  input.oninput = select.onchange = filter;
  window.addEventListener("pageshow", filter);
  empty.querySelector("button").onclick = () => {
    input.value = select.value = "";
    filter();
    input.focus();
  };
  document.addEventListener("keydown", (e) => {
    if (
      e.key === "/" &&
      e.target !== input &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey
    ) {
      e.preventDefault();
      input.focus();
    }
  });
}
for (const button of document.querySelectorAll("section button")) {
  const label = button.querySelector("span");
  const initial = label.textContent;
  const code = button.closest("section").querySelector("code");
  let timer;
  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(code.textContent);
      label.textContent = button.dataset.done;
    } catch {
      window.getSelection().selectAllChildren(code);
      label.textContent = button.dataset.manual;
    }
    clearTimeout(timer);
    timer = setTimeout(() => (label.textContent = initial), 2200);
  };
}
