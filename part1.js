const path = require("node:path");
const fs = require("node:fs");
const fsp = require("node:fs/promises");

// 1. Logs the current file path and directory
function logCurrentFileAndDir() {
  const currentFile = __filename;
  const currentDir = __dirname;
  console.log(`File: "${currentFile}", Dir: "${currentDir}"`);
  return { file: currentFile, dir: currentDir };
}

// 2. Takes a file path and returns its file name
function getFileName(filePath) {
  return path.basename(filePath);
}

// 3. Builds a path from an object ({ dir, name, ext })
function buildPathFromObject(pathObj) {
  return path.format(pathObj);
}

// 4. Returns the file extension from a given file path
function getFileExtension(filePath) {
  return path.extname(filePath);
}

// 5. Parses a given path and returns its name and ext
function parseNameAndExt(filePath) {
  const { name, ext } = path.parse(filePath);
  return { Name: name, Ext: ext };
}

// 6. Checks whether a given path is absolute
function isAbsolutePath(targetPath) {
  return path.isAbsolute(targetPath);
}

// 7. Joins multiple segments
function joinSegments(...segments) {
  return path.join(...segments);
}

// 8. Resolves a relative path to an absolute one
function resolveToAbsolute(relativePath) {
  return path.resolve(relativePath);
}

// 9. Joins two paths
function joinTwoPaths(firstPath, secondPath) {
  return path.join(firstPath, secondPath);
}

// 10. Deletes a file asynchronously
async function deleteFileAsync(filePath) {
  await fsp.unlink(filePath);
  const fileName = path.basename(filePath);
  console.log(`The ${fileName} is deleted.`);
}

// --- Example usage / quick tests ---
logCurrentFileAndDir();
console.log(getFileName("/user/files/report.pdf")); // "report.pdf"
console.log(buildPathFromObject({ dir: "/folder", name: "app", ext: ".js" })); // "/folder/app.js"
console.log(getFileExtension("/docs/readme.md")); // ".md"
console.log(parseNameAndExt("/home/app/main.js")); // { Name: "main", Ext: ".js" }
console.log(isAbsolutePath("/user/file.txt")); // true
console.log(joinSegments("src", "components", "App.js")); // "src/components/App.js"
console.log(resolveToAbsolute("./index.js")); // resolves relative to current working directory
console.log(joinTwoPaths("/folder1", "folder2/file.txt")); // "/folder1/folder2/file.txt"
// deleteFileAsync("./temp.txt"); // call with an existing test file path when testing deletion


const fs = require("node:fs");
const fsp = require("node:fs/promises");
const os = require("node:os");
const { EventEmitter } = require("node:events");
const { pipeline } = require("node:stream/promises");
const zlib = require("node:zlib");

// 11. Creates a folder synchronously
function createFolderSync(folderPath) {
  fs.mkdirSync(folderPath, { recursive: true });
  return "Success";
}

// 12. Creates an event emitter that listens for a "start" event and logs a welcome message
function setupStartEvent() {
  const emitter = new EventEmitter();
  emitter.on("start", () => {
    console.log("Welcome event triggered!");
  });
  return emitter;
}

// 13. Emits a custom "login" event with a username parameter
function emitLoginEvent(emitter, username) {
  emitter.on("login", (user) => {
    console.log(`User logged in: ${user}`);
  });
  emitter.emit("login", username);
}

// 14. Reads a file synchronously and logs its contents
function readFileSyncAndLog(filePath) {
  const content = fs.readFileSync(filePath, "utf8");
  console.log(`the file content => "${content}"`);
  return content;
}

// 15. Writes asynchronously to a file
async function writeFileAsync(filePath, content) {
  await fsp.writeFile(filePath, content, "utf8");
}

// 16. Checks if a directory/path exists
function checkPathExists(targetPath) {
  return fs.existsSync(targetPath);
}

// 17. Returns the OS platform and CPU architecture
function getOsPlatformAndArch() {
  return {
    Platform: os.platform(),
    Arch: os.arch(),
  };
}

// 18. Uses a readable stream to read a file in chunks and logs each chunk
function readFileInChunks(filePath) {
  const readableStream = fs.createReadStream(filePath, { encoding: "utf8" });
  readableStream.on("data", (chunk) => {
    console.log("Chunk:", chunk);
  });
  readableStream.on("error", (err) => {
    console.error("Read stream error:", err.message);
  });
  return readableStream;
}

// 19. Uses readable and writable streams to copy content from one file to another
async function copyFileWithStreams(sourcePath, destPath) {
  const readable = fs.createReadStream(sourcePath);
  const writable = fs.createWriteStream(destPath);
  await pipeline(readable, writable);
  console.log("File copied using streams");
}

// 20. Creates a pipeline that reads a file, compresses it, and writes it to another file
async function compressFileWithPipeline(sourcePath, gzDestPath) {
  const readable = fs.createReadStream(sourcePath);
  const gzip = zlib.createGzip();
  const writable = fs.createWriteStream(gzDestPath);
  await pipeline(readable, gzip, writable);
}

// --- Example usage / quick tests ---
console.log(createFolderSync("./new-folder")); // "Success"

const startEmitter = setupStartEvent();
startEmitter.emit("start"); // "Welcome event triggered!"

const loginEmitter = new EventEmitter();
emitLoginEvent(loginEmitter, "Ahmed"); // "User logged in: Ahmed"

console.log(getOsPlatformAndArch()); // { Platform: ..., Arch: ... }
console.log(checkPathExists("./notes.txt")); // true or false

// Uncomment below when test files exist:
// readFileSyncAndLog("./notes.txt");
// writeFileAsync("./async.txt", "Async save");
// readFileInChunks("./big.txt");
// copyFileWithStreams("./source.txt", "./dest.txt");
// compressFileWithPipeline("./data.txt", "./data.txt.gz");