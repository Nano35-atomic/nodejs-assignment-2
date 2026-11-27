const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const PORT = 3000;
const USERS_FILE = path.join(__dirname, "users.json");

function ensureUsersFile() {
  if (!fs.existsSync(USERS_FILE)) {
    fs.writeFileSync(USERS_FILE, JSON.stringify([], null, 2), "utf8");
  }
}

function readUsers() {
  ensureUsersFile();
  const data = fs.readFileSync(USERS_FILE, "utf8").trim();
  if (!data) return [];
  return JSON.parse(data);
}

function writeUsers(users) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), "utf8");
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { "Content-Type": "application/json" });
  res.end(JSON.stringify(payload));
}

function parseRequestBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk.toString();
    });
    req.on("end", () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch (err) {
        reject(err);
      }
    });
    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  const { method, url } = req;
  const cleanUrl = url.split("?")[0];

  // 1) POST /user - Add new user
  if (method === "POST" && cleanUrl === "/user") {
    try {
      const { name, age, email } = await parseRequestBody(req);
      const users = readUsers();

      const emailExists = users.some((u) => u.email === email);
      if (emailExists) {
        return sendJson(res, 409, { message: "Email already exists." });
      }

      const nextId =
        users.length > 0 ? Math.max(...users.map((u) => Number(u.id) || 0)) + 1 : 1;

      const newUser = {
        id: nextId,
        name,
        age,
        email,
      };

      users.push(newUser);
      writeUsers(users);

      return sendJson(res, 201, { message: "User added successfully." });
    } catch {
      return sendJson(res, 400, { message: "Invalid JSON body." });
    }
  }

  // 4) GET /user - Get all users
  if (method === "GET" && cleanUrl === "/user") {
    const users = readUsers();
    return sendJson(res, 200, users);
  }

  // Match /user/:id for PATCH, DELETE, GET
  const idMatch = cleanUrl.match(/^\/user\/(\d+)$/);

  // 2) PATCH /user/:id - Update user name, age, or email by ID
  if (method === "PATCH" && idMatch) {
    try {
      const userId = Number(idMatch[1]);
      const updates = await parseRequestBody(req);
      const users = readUsers();

      const userIndex = users.findIndex((u) => Number(u.id) === userId);
      if (userIndex === -1) {
        return sendJson(res, 404, { message: "User ID not found." });
      }

      if (updates.name !== undefined) users[userIndex].name = updates.name;
      if (updates.age !== undefined) users[userIndex].age = updates.age;
      if (updates.email !== undefined) users[userIndex].email = updates.email;

      writeUsers(users);

      return sendJson(res, 200, { message: "User age updated successfully." });
    } catch {
      return sendJson(res, 400, { message: "Invalid JSON body." });
    }
  }

  // 3) DELETE /user/:id - Delete user by ID
  if (method === "DELETE" && idMatch) {
    const userId = Number(idMatch[1]);
    const users = readUsers();

    const userIndex = users.findIndex((u) => Number(u.id) === userId);
    if (userIndex === -1) {
      return sendJson(res, 404, { message: "User ID not found." });
    }

    users.splice(userIndex, 1);
    writeUsers(users);

    return sendJson(res, 200, { message: "User deleted successfully." });
  }

  // 5) GET /user/:id - Get user by ID
  if (method === "GET" && idMatch) {
    const userId = Number(idMatch[1]);
    const users = readUsers();

    const user = users.find((u) => Number(u.id) === userId);
    if (!user) {
      return sendJson(res, 404, { message: "User not found." });
    }

    return sendJson(res, 200, user);
  }

  return sendJson(res, 404, { message: "Route not found." });
});

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});