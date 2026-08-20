const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const test = require("node:test");
const { removeNodeModules } = require("../bin/index.js");

const cliPath = path.resolve(__dirname, "../bin/index.js");

function createTemporaryDirectory(t) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "rm-node-m-"));
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  return directory;
}

test("removes every node_modules directory under an explicit target", (t) => {
  const target = createTemporaryDirectory(t);
  const firstNodeModules = path.join(target, "node_modules");
  const nestedNodeModules = path.join(target, "packages/app/node_modules");
  const retainedFile = path.join(target, "packages/app/index.js");

  fs.mkdirSync(firstNodeModules, { recursive: true });
  fs.mkdirSync(nestedNodeModules, { recursive: true });
  fs.writeFileSync(path.join(firstNodeModules, "package.json"), "{}");
  fs.writeFileSync(retainedFile, "module.exports = true;\n");

  const result = spawnSync(process.execPath, [cliPath, target], {
    encoding: "utf8",
  });

  assert.equal(result.status, 0, result.stderr);
  assert.equal(fs.existsSync(firstNodeModules), false);
  assert.equal(fs.existsSync(nestedNodeModules), false);
  assert.equal(fs.existsSync(retainedFile), true);
  assert.match(result.stdout, /Removed 2 node_modules directories\./);
});

test("uses the current directory when no target is provided", (t) => {
  const target = createTemporaryDirectory(t);
  const nodeModules = path.join(target, "project/node_modules");

  fs.mkdirSync(nodeModules, { recursive: true });

  const result = spawnSync(process.execPath, [cliPath], {
    cwd: target,
    encoding: "utf8",
  });

  assert.equal(result.status, 0, result.stderr);
  assert.equal(fs.existsSync(nodeModules), false);
  assert.match(result.stdout, /Removed 1 node_modules directory\./);
});

test("reports when no node_modules directories are found", (t) => {
  const target = createTemporaryDirectory(t);

  const result = spawnSync(process.execPath, [cliPath, target], {
    encoding: "utf8",
  });

  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /No node_modules directories found\./);
});

test("reports an unreadable target and exits with a failure status", (t) => {
  const target = path.join(createTemporaryDirectory(t), "missing");

  const result = spawnSync(process.execPath, [cliPath, target], {
    encoding: "utf8",
  });

  assert.equal(result.status, 1);
  assert.match(result.stderr, /Could not read:/);
  assert.match(result.stderr, /1 operation\(s\) failed\./);
});

test("continues after an unreadable subtree", () => {
  const removedPaths = [];
  const errors = [];
  const directory = path.resolve("test-root");
  const unreadableDirectory = path.join(directory, "unreadable");
  const nodeModules = path.join(directory, "node_modules");
  const directoryEntry = (name) => ({ name, isDirectory: () => true });
  const fileSystem = {
    readdirSync(currentDirectory) {
      if (currentDirectory === unreadableDirectory) {
        throw new Error("permission denied");
      }

      return [directoryEntry("unreadable"), directoryEntry("node_modules")];
    },
    rmSync(currentDirectory) {
      removedPaths.push(currentDirectory);
    },
  };

  const result = removeNodeModules(directory, {
    fileSystem,
    output: {
      error(message) {
        errors.push(message);
      },
      log() {},
    },
  });

  assert.deepEqual(result, { deletedCount: 1, failedCount: 1 });
  assert.deepEqual(removedPaths, [nodeModules]);
  assert.match(errors[0], /Could not read:.*permission denied/);
});
