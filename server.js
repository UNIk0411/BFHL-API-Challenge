const express = require("express");
const cors = require("cors");
const path = require("path");
console.log("Starting server...");
const { parseInput } = require("./utils/parser");
const { buildGraph } = require("./utils/graph");
const { analyzeGraph } = require("./utils/analyzer");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.post("/bfhl", (req, res) => {
  try {
    console.log("Received request", req.body);
    const data = Array.isArray(req.body.data) ? req.body.data : [];

    const { validEdges, invalidEntries, duplicateEdges } = parseInput(data);
    const { graph, childToParent, nodes } = buildGraph(validEdges);
    const result = analyzeGraph(graph, childToParent, nodes);

    res.json({
      user_id: "AnannyaGupta_11042005",
      email_id: "anannya2452@gmail.com",
      college_roll_number: "RA2311050010079",
      hierarchies: result.hierarchies,
      invalid_entries: invalidEntries,
      duplicate_edges: duplicateEdges,
      summary: result.summary
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});