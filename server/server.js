const path = require("path");
const express = require("express");
const cors = require("cors");

const app = express();
const port = Number(process.env.PORT || 3001);

app.use(cors());
app.use(express.json());

const budgetDataPath = path.join(__dirname, "budget-data.json");
// eslint-disable-next-line global-require, import/no-dynamic-require
const budget = require(budgetDataPath);

app.get("/budget", (req, res) => {
  res.json(budget);
});

if (process.env.NODE_ENV === "production") {
  const buildPath = path.join(__dirname, "..", "build");
  app.use(express.static(buildPath));

  app.get("*", (req, res) => {
    res.sendFile(path.join(buildPath, "index.html"));
  });
}

app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Budget API listening at http://localhost:${port}`);
});
