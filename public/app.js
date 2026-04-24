const inputData = document.getElementById("inputData");
const submitBtn = document.getElementById("submitBtn");
const statusEl = document.getElementById("status");
const responseEl = document.getElementById("response");

function parseEntries(text) {
  return text
    .split(/[\r\n,]+/)
    .map((value) => value.trim())
    .filter(Boolean);
}

function renderTree(tree, container) {
  const ul = document.createElement("ul");
  for (const key of Object.keys(tree)) {
    const li = document.createElement("li");
    li.textContent = key;
    if (Object.keys(tree[key]).length) {
      renderTree(tree[key], li);
    }
    ul.appendChild(li);
  }
  container.appendChild(ul);
}

function clearResponse() {
  responseEl.innerHTML = "";
}

function appendCard(title, content) {
  const card = document.createElement("div");
  card.className = "card";
  const heading = document.createElement("h2");
  heading.textContent = title;
  card.appendChild(heading);
  if (typeof content === "string") {
    const pre = document.createElement("pre");
    pre.textContent = content;
    card.appendChild(pre);
  } else {
    card.appendChild(content);
  }
  responseEl.appendChild(card);
}

function renderResponse(data) {
  clearResponse();

  const summaryGrid = document.createElement("div");
  summaryGrid.className = "grid-two";
  for (const key of ["total_trees", "total_cycles", "largest_tree_root"]) {
    const valueCard = document.createElement("div");
    valueCard.className = "card";
    const title = document.createElement("h2");
    title.textContent = key.replace(/_/g, " ");
    const value = document.createElement("p");
    value.textContent = String(data.summary[key] ?? "-");
    valueCard.appendChild(title);
    valueCard.appendChild(value);
    summaryGrid.appendChild(valueCard);
  }
  responseEl.appendChild(summaryGrid);

  const invalidCard = document.createElement("div");
  invalidCard.className = "card";
  invalidCard.innerHTML = `<h2>Invalid Entries</h2><div class="inline-list">${data.invalid_entries
    .map((item) => `<span>${item}</span>`)
    .join("")}</div>`;
  responseEl.appendChild(invalidCard);

  const duplicateCard = document.createElement("div");
  duplicateCard.className = "card";
  duplicateCard.innerHTML = `<h2>Duplicate Edges</h2><div class="inline-list">${data.duplicate_edges
    .map((item) => `<span>${item}</span>`)
    .join("")}</div>`;
  responseEl.appendChild(duplicateCard);

  data.hierarchies.forEach((hierarchy) => {
    const card = document.createElement("div");
    card.className = "card";
    const title = document.createElement("h2");
    title.textContent = `Root: ${hierarchy.root}`;
    card.appendChild(title);

    if (hierarchy.has_cycle) {
      const message = document.createElement("p");
      message.textContent = "Cycle detected in this group.";
      card.appendChild(message);
    } else {
      const depth = document.createElement("p");
      depth.textContent = `Depth: ${hierarchy.depth}`;
      card.appendChild(depth);
      renderTree(hierarchy.tree, card);
    }

    responseEl.appendChild(card);
  });
}

async function submit() {
  const entries = parseEntries(inputData.value);
  if (!entries.length) {
    statusEl.textContent = "Please enter at least one edge.";
    return;
  }

  statusEl.textContent = "Submitting...";
  clearResponse();

  try {
    const response = await fetch("/bfhl", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data: entries })
    });

    if (!response.ok) {
      throw new Error(`Server returned ${response.status}`);
    }

    const data = await response.json();
    statusEl.textContent = "Response received.";
    renderResponse(data);
  } catch (error) {
    statusEl.textContent = "Unable to reach the API. Check the server and try again.";
    clearResponse();
    const errorCard = document.createElement("div");
    errorCard.className = "card";
    errorCard.innerHTML = `<h2>Error</h2><pre>${error.message}</pre>`;
    responseEl.appendChild(errorCard);
  }
}

submitBtn.addEventListener("click", submit);
inputData.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && event.ctrlKey) {
    submit();
  }
});