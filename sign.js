// The sign is edible. Each monster eats its own letter, with the table manners it has in the game.
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const said = document.getElementById("said");
const diners = [...document.querySelectorAll(".diner")];

const far = (c) => Math.hypot(c.x - 30, c.y - 35);
const manners = {
  rumbles: { says: "Rumbles tips the whole letter in at once.", when: () => 0, takes: 420 },
  forkley: { says: "Forkley only eats with a fork, one cube at a time. Names the forks.", when: (c, i) => i * 60, takes: 300 },
  chopsy: { says: "Chopsy starts from the outside. Has never dropped anything. Checks anyway.", order: (a, b) => far(b) - far(a), when: (c, i) => i * 48, takes: 360 },
  spoona: { says: "One calm spoonful at a time. Do not rush Spoona.", order: (a, b) => b.y - a.y, when: (c) => (70 - c.y) * 42, takes: 620 },
  hex: { says: "Madame Hex likes her food to float round her head first. In charge. Nobody voted.", when: (c, i) => i * 14, takes: 1500, floats: true },
};

const cubesOf = (diner) => [...diner.querySelectorAll("use")].map((el) => ({ el, x: +el.getAttribute("x"), y: +el.getAttribute("y") }));
const pose = (diner, mood) => { diner.querySelector("img").src = `/art/${diner.dataset.art}_${mood}.svg`; };

function path(cube, floats) {
  const at = (x, y, scale) => ({ transform: `translate(${x - cube.x}px, ${y - cube.y}px) scale(${scale})` });
  const mouth = at(30, 122, 0.25);
  if (!floats) return [at(cube.x, cube.y, 1), mouth];
  const turn = [0, 1, 2, 3, 4, 5, 6].map((k) => at(30 + 44 * Math.cos(k + cube.x / 9), 96 + 13 * Math.sin(k + cube.x / 9), 0.6));
  return [at(cube.x, cube.y, 1), ...turn, mouth];
}

async function eat(diner) {
  const { says, order, when, takes, floats } = manners[diner.dataset.eats];
  diner.dataset.state = "eating";
  said.textContent = says;
  pose(diner, "eat");
  const cubes = cubesOf(diner);
  if (order) cubes.sort(order);
  await Promise.all(cubes.map((cube, i) => {
    const frames = calm.matches ? [{ opacity: 1 }, { opacity: 0 }] : path(cube, floats);
    const bite = cube.el.animate(frames, { duration: calm.matches ? 200 : takes, delay: calm.matches ? 0 : when(cube, i), easing: floats ? "linear" : "cubic-bezier(.5, -.25, .8, .6)", fill: "forwards" });
    return bite.finished.then(() => { cube.el.style.visibility = "hidden"; bite.cancel(); });
  }));
  pose(diner, "full");
  diner.dataset.state = "full";
  if (diners.every((d) => d.dataset.state === "full")) {
    said.textContent = "That was the whole sign. We'll cook another one.";
    setTimeout(() => diners.forEach(cook), 2600);
  }
}

function cook(diner) {
  if (diner.dataset.state !== "full") return;
  delete diner.dataset.state;
  pose(diner, "happy");
  cubesOf(diner).forEach(({ el, x, y }) => {
    el.style.visibility = "";
    if (!calm.matches) el.animate([{ transform: "scale(0)" }, { transform: "scale(1)" }], { duration: 260, delay: (70 - y) * 4 + x, easing: "cubic-bezier(.3, 1.5, .6, 1)", fill: "backwards" });
  });
}

for (const diner of diners) {
  for (const mood of ["eat", "full"]) new Image().src = `/art/${diner.dataset.art}_${mood}.svg`;
  diner.addEventListener("click", () => {
    if (!diner.dataset.state) eat(diner);
    else if (diner.dataset.state === "full" && !diners.every((d) => d.dataset.state === "full")) {
      cook(diner);
      said.textContent = "Seconds? Fine.";
    }
  });
}
