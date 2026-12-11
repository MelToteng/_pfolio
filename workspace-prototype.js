// Interactive workspace prototype. All demo state stays in this page.
const tabs = Array.from(document.querySelectorAll(".workspace-tabs [role=tab]"));
function selectTab(tab) {
  for (const item of tabs) {
    const selected = item === tab;
    item.setAttribute("aria-selected", String(selected));
    item.tabIndex = selected ? 0 : -1;
    document.getElementById(item.getAttribute("aria-controls")).hidden = !selected;
  }
}
for (const tab of tabs) {
  tab.addEventListener("click", () => selectTab(tab));
  tab.addEventListener("keydown", (event) => {
    let index = tabs.indexOf(tab);
    if (event.key === "ArrowRight") index = (index + 1) % tabs.length;
    else if (event.key === "ArrowLeft") index = (index + tabs.length - 1) % tabs.length;
    else if (event.key === "Home") index = 0;
    else if (event.key === "End") index = tabs.length - 1;
    else return;
    event.preventDefault();
    selectTab(tabs[index]);
    tabs[index].focus();
  });
}
const columns = document.querySelectorAll(".demo-board > div");
const stages = ["To do", "In progress", "Done"];
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
for (const task of document.querySelectorAll(".demo-task")) {
  task.addEventListener("click", () => {
    const previousPosition = task.getBoundingClientRect();
    const stage = (Number(task.dataset.stage) + 1) % stages.length;
    task.dataset.stage = stage;
    columns[stage].append(task);
    if (!motionPreference.matches) {
      const nextPosition = task.getBoundingClientRect();
      task.animate([
        { transform: `translate(${previousPosition.x - nextPosition.x}px, ${previousPosition.y - nextPosition.y}px)` },
        { transform: "translate(0, 0)" }
      ], { duration: 240, easing: "ease-out" });
    }
    task.querySelector("span").textContent = "Move to " + stages[(stage + 1) % stages.length] + " →";
    document.querySelector(".demo-feedback").textContent = task.firstChild.textContent.trim() + " moved to " + stages[stage] + ".";
    task.focus();
  });
}
for (const button of document.querySelectorAll("[data-period]")) {
  button.addEventListener("click", () => {
    const values = button.dataset.period === "year" ? [91, 97, 89] : [82, 94, 76];
    for (const filter of document.querySelectorAll("[data-period]")) filter.setAttribute("aria-pressed", String(filter === button));
    document.querySelectorAll(".demo-chart meter").forEach((meter, index) => {
      meter.value = values[index];
      meter.textContent = values[index] + "%";
      meter.nextElementSibling.textContent = values[index] + "%";
      if (!motionPreference.matches) meter.animate([{ opacity: .35 }, { opacity: 1 }], { duration: 250 });
    });
    document.querySelector(".report-note").textContent = button.textContent + " · assessment completion · sample data";
  });
}
const descriptions = {
  interface: "Accessible interfaces and reusable components help people complete their work.",
  api: "APIs connect workflows across applications, with clear rules for the data they exchange.",
  data: "Relational data, validation and useful reports support reliable business decisions."
};
for (const button of document.querySelectorAll("[data-layer]")) {
  button.addEventListener("click", () => {
    for (const layer of document.querySelectorAll("[data-layer]")) layer.setAttribute("aria-pressed", String(layer === button));
    document.querySelector(".layer-description").textContent = descriptions[button.dataset.layer];
  });
}
