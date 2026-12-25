const archive = JSON.parse($("#archive").textContent);
const sessions = {
  m: "February / March",
  s: "May / June",
  w: "October / November",
};
const params = new URLSearchParams(location.search);
const fields = [...document.querySelectorAll(".filters select")];
function options(id, values, names = {}) {
  const field = $("#" + id);
  field.replaceChildren(
    ...values.map((value) => new Option(names[value] || value, value)),
  );
  if (values.includes(params.get(id))) field.value = params.get(id);
  return field.value;
}
function updateArchive() {
  const maths = $("#subject").value === "9709";
  const year = options(
    "year",
    maths ? ["2018", "2017"] : Object.keys(archive).reverse(),
  );
  const box = $("#matches");
  box.replaceChildren();
  function link(title, url) {
    if (!url) return;
    const a = document.createElement("a");
    a.href = url;
    a.className = "row";
    a.textContent = title + " ↗";
    a.target = "_blank";
    a.rel = "noopener";
    box.append(a);
  }
  for (const el of fields.slice(2)) el.parentElement.hidden = maths;
  if (maths) {
    link(
      "Mathematics · " + year,
      "https://phymath.com/CIE_9709/" + year + "/" + year + "_math.php",
    );
  } else if (year) {
    const session = options("session", Object.keys(archive[year]), sessions);
    const docs = archive[year][session];
    const codes = Object.keys(docs).filter((k) => docs[k].qp);
    const paper = options("paper", [...new Set(codes.map((k) => k[0]))]);
    const variants = codes.filter((k) => k[0] === paper).map((k) => k.slice(1));
    const variant = options("variant", variants, { "": "—" });
    $("#variant").disabled = !variants.some(Boolean);
    const code = paper + variant;
    if (code) {
      box.append("9702 / " + code + " · " + sessions[session] + " " + year);
      link("Question paper", docs[code].qp);
      link(
        docs[code].ms ? "Mark scheme" : "Mark scheme (session)",
        docs[code].ms || docs.report?.ms,
      );
    } else {
      box.append("No question paper indexed for this session.");
      for (const key of Object.keys(docs)) {
        if (docs[key].ms) link("Mark scheme · " + key, docs[key].ms);
      }
    }
    link("Examiner report", docs.report?.er);
  } else box.append("The physics archive is unavailable.");
  for (const field of fields) {
    if (field.parentElement.hidden || !field.value) params.delete(field.id);
    else params.set(field.id, field.value);
  }
  history.replaceState(null, "", "?" + params);
}
if (params.get("subject") === "9709") $("#subject").value = "9709";
fields.forEach(
  (field, i) =>
    (field.onchange = () => {
      params.set(field.id, field.value);
      for (const next of fields.slice(i + 1)) params.delete(next.id);
      updateArchive();
    }),
);
updateArchive();
