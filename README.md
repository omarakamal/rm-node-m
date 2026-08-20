# rm-node-m

A tiny CLI tool to **remove all `node_modules` directories** from a directory tree.

We've all been there and seen the memes about how heavy `node_modules` can get.

## Installation

### Run without installing (recommended)

```bash
npx rm-node-m
```

### Or install globally

```bash
npm install -g rm-node-m
```

## Usage

From the directory you want to clean:

```bash
rm-node-m
```

Or pass the directory to clean explicitly:

```bash
rm-node-m ~/Projects
```

The command will:

* Start from the **current directory**
  (or the directory path you provide)
* Recursively search its subdirectories
* Delete every `node_modules` directory it finds
* Continue scanning if a directory cannot be read or removed, then exit with a
  non-zero status after reporting the failures

## Warning

This command **permanently deletes** `node_modules` directories.

Make sure:

* You run it in the correct directory
* You can reinstall dependencies with `npm install`
* You understand that deleted files cannot be recovered by this tool
