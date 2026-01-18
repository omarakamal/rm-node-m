#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

let numberFilesDeletes = 0

function removeNodeModules(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      if (entry.name === "node_modules") {
        console.log(` Removing: ${fullPath}`);
        fs.rmSync(fullPath, { recursive: true, force: true });
        numberFilesDeletes++
      } else {
        removeNodeModules(fullPath);
      }
    }
  }
}

// Start from current directory
removeNodeModules(process.cwd());
if(numberFilesDeletes){
    console.log("Done removing node_modules");
    console.log(`Number of files deleted: ${numberFilesDeletes}`)
}
else{
    console.log('No node_modules was found')
}
