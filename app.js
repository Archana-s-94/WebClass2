var express = require("express");
var app = express();

var session = require("express-session");
var conn = require("./dbConfig");

app.set("view engine", "ejs");
app.use(
  session({
    secret: "yoursecret",
    resave: "true",
    saveUninitialized: true,
  }),
);
app.use("/public", express.static("public"));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", function (req, res) {
  res.render("home");
});
app.get("/login", function (req, res) {
  res.render("login");
});

app.post("/auth", function (req, res) {
  let name = req.body.username;
  let password = req.body.password;
  if (name && password) {
    conn.query(
      "SELECT * FROM users WHERE name = ? AND password = ?",
      [name, password],
      function (error, results, fields) {
        if (error) throw error;
        if (results.length > 0) {
          req.session.loggedin = true;
          req.session.username = name;
          res.redirect("/membersOnly");
        } else {
          res.send("Incorrect username and/or password!");
        }
        res.end();
      },
    );
  } else {
    res.send("Please enter username and password!");
    res.end();
  }
});
app.get("/listMps", function (req, res) {
  conn.query("SELECT * FROM mps", function (error, result) {
    if (error) throw error;
    console.log(result);
    res.render("listMps", { title: "List of NZ Mps", MpsData: result });
  });
});

app.get("/auckland", function (req, res) {
  res.render("auckland");
});
app.get("/beaches", function (req, res) {
  res.render("beaches");
});

app.get("/membersOnly", function (req, res, next) {
  if (req.session.loggedin) {
    res.render("membersOnly");
  } else {
    res.send("Please login to view this page!");
  }
});
app.get("/logout", (req, res) => {
  req.session.destroy();
  res.redirect("/");
});
app.listen(3000);
console.log("Node app is running on port 3000");
