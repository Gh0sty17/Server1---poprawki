const http = require("http");
const fs = require("fs").promises;
const url = require("url");

let visitCount = 0;

const server = http.createServer(async (req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const path = parsedUrl.pathname;
  const name = parsedUrl.query.name;

  res.setHeader("Content-Type", "text/html; charset=utf-8");

  try {

    if (path === "/") {
      visitCount++;
      res.end(`<h1>Witaj na stronie!</h1>
               <p>Odwiedziłeś ją już ${visitCount} razy.</p>`);
    }

    else if (path === "/add") {
      if (!name) {
        res.end("<p>Brak parametru ?name=...</p>");
        return;
      }

      await fs.appendFile("guests.txt", name + "\n");
      res.end(`<p>Dodano gościa: ${name}</p>
               <p><a href="/list">Zobacz listę gości</a></p>`);
    }

    else if (path === "/list") {
      try {
        const data = await fs.readFile("guests.txt", "utf8");
        const guests = data.trim().split("\n").filter(Boolean);

        if (guests.length === 0) {
          res.end("<p>Lista gości jest pusta.</p>");
        } else {
          const listItems = guests.map(g => `<li>${g}</li>`).join("");
          res.end(`<h2>Lista gości:</h2><ul>${listItems}</ul>`);
        }
      } catch {
        res.end("<p>Lista gości jest pusta (brak pliku).</p>");
      }
    }

    else if (path === "/clear") {
      await fs.writeFile("guests.txt", "");
      res.end("<p>Wyczyszczono listę gości.</p>");
    }

    else {
      res.statusCode = 404;
      res.end("<h1>404 - Strona nie istnieje</h1>");
    }
  } catch (err) {
    console.error("Błąd:", err);
    res.statusCode = 500;
    res.end("<p>Wystąpił błąd serwera.</p>");
  }
});

server.listen(3000, () => {
  console.log("Serwer działa na http://localhost:3000");
});