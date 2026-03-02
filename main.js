const fs = require("fs");
const { Command } = require("commander");

const program = new Command();

program
    .option("-i, --input <path>", "input json file path")
    .option("-o, --output <path>", "output file path")
    .option("-d, --display", "display result in console")
    .option("-s, --survived", "display only survived passengers")
    .option("-a, --age", "display passenger age");

function exitWithMessage(message) {
    console.log(message);
    process.exit(1);
}

function readJsonFile(path) {
    if (!fs.existsSync(path)) {
        exitWithMessage("Cannot find input file");
    }

    const raw = fs.readFileSync(path, "utf-8");

    try {
        if (raw.trim().startsWith("[")) {
            return JSON.parse(raw);
        }
        return raw
            .trim()
            .split("\n")
            .filter(line => line.trim() !== "")
            .map(line => JSON.parse(line));

    } catch {
        exitWithMessage("Invalid JSON format");
    }
}

function isSurvived(v) {
    if (v === true) return true;
    if (v === false) return false;
    const s = String(v).trim().toLowerCase();
    return s === "1" || s === "true" || s === "yes";
}

function formatData(rows, showAge) {
    return rows
        .map((row) => {
            const name = row?.Name;
            const ticket = row?.Ticket;

            if (showAge) {
                const age = row?.Age;
                return `${name} ${age} ${ticket}`;
            }

            return `${name} ${ticket}`;
        })
        .join("\n");
}

program.parse(process.argv);
const opts = program.opts();

if (!opts.input) {
    exitWithMessage("Please, specify input file");
}

const data = readJsonFile(opts.input);

const rows = Array.isArray(data)
    ? data
    : Array.isArray(data?.data)
        ? data.data
        : [];

let filtered = rows;

if (opts.survived) {
    filtered = filtered.filter((row) => isSurvived(row?.Survived));
}

const result = formatData(filtered, Boolean(opts.age));

const shouldWrite = typeof opts.output === "string";
const shouldDisplay = Boolean(opts.display);

if (!shouldWrite && !shouldDisplay) {
    process.exit(0);
}

if (shouldWrite) {
    fs.writeFileSync(opts.output, result, "utf-8");
}

if (shouldDisplay) {
    console.log(result);
}