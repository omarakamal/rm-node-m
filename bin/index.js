#!/usr/bin/env node

const fs = require("node:fs");
const path = require("node:path");

function removeNodeModules(directory, options = {}) {
  const fileSystem = options.fileSystem || fs;
  const output = options.output || console;
  const result = { deletedCount: 0, failedCount: 0 };
  let entries;

  try {
    entries = fileSystem.readdirSync(directory, { withFileTypes: true });
  } catch (error) {
    output.error(`Could not read: ${directory} (${error.message})`);
    result.failedCount += 1;
    return result;
  }

  for (const entry of entries) {
    if (!entry.isDirectory()) {
      continue;
    }

    const fullPath = path.join(directory, entry.name);

    if (entry.name === "node_modules") {
      try {
        fileSystem.rmSync(fullPath, { recursive: true, force: true });
        output.log(`Removed: ${fullPath}`);
        result.deletedCount += 1;
      } catch (error) {
        output.error(`Failed to remove: ${fullPath} (${error.message})`);
        result.failedCount += 1;
      }

      continue;
    }

    const nestedResult = removeNodeModules(fullPath, options);
    result.deletedCount += nestedResult.deletedCount;
    result.failedCount += nestedResult.failedCount;
  }

  return result;
}

function run(argv = process.argv.slice(2), currentDirectory = process.cwd()) {
  const targetDirectory = path.resolve(currentDirectory, argv[0] || ".");

  console.log(`Scanning: ${targetDirectory}\n`);

  const result = removeNodeModules(targetDirectory);

  console.log();

  if (result.deletedCount === 0 && result.failedCount === 0) {
    console.log("No node_modules directories found.");
  } else if (result.deletedCount > 0) {
    const noun = result.deletedCount === 1 ? "directory" : "directories";
    console.log(`Removed ${result.deletedCount} node_modules ${noun}.`);
  }

  if (result.failedCount > 0) {
    console.error(`${result.failedCount} operation(s) failed.`);
    process.exitCode = 1;
  }

  return result;
}

if (require.main === module) {
  run();
}

module.exports = { removeNodeModules, run };
