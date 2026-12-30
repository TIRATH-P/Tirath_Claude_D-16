import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { z } from "zod";

// Notes are saved next to this file, so they survive restarts.
const NOTES_FILE = fileURLToPath(new URL("./notes.json", import.meta.url));

const loadNotes = () =>
  existsSync(NOTES_FILE) ? JSON.parse(readFileSync(NOTES_FILE, "utf8")) : [];

const text = (value) => ({ content: [{ type: "text", text: value }] });

function createServer() {
  const server = new McpServer({ name: "notes", version: "1.0.0" });

  server.registerTool(
    "add_note",
    {
      description: "Save a short text note.",
      inputSchema: z.object({
        text: z.string().trim().min(1).describe("The note to save"),
      }),
    },
    async ({ text: noteText }) => {
      const notes = loadNotes();
      const note = { id: notes.length + 1, text: noteText };
      writeFileSync(NOTES_FILE, JSON.stringify([...notes, note], null, 2));
      return text(`Saved note #${note.id}: ${note.text}`);
    },
  );

  server.registerTool(
    "search_notes",
    {
      description:
        "Find saved notes that contain a word or phrase (case-insensitive). Leave query empty to list all notes.",
      inputSchema: z.object({
        query: z.string().default("").describe("Word or phrase to look for"),
      }),
      annotations: { readOnlyHint: true },
    },
    async ({ query }) => {
      const matches = loadNotes().filter((note) =>
        note.text.toLowerCase().includes(query.trim().toLowerCase()),
      );
      return text(
        matches.length
          ? matches.map((note) => `#${note.id}: ${note.text}`).join("\n")
          : "No matching notes.",
      );
    },
  );

  return server;
}

// stdout carries the MCP messages, so log only with console.error.
serveStdio(createServer);
console.error("Notes MCP server is running");
