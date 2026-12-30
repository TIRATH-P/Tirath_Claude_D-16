# Notes MCP server

Two tools: `add_note` saves a note, `search_notes` finds notes (an empty query lists all).
Notes are stored in `notes.json` next to `server.js`.

## Connect to Claude Code

Needs Node.js 20 or later. Run these in this folder:

    npm install
    claude mcp add --scope user notes -- node "/full/path/to/mcp-notes-server/server.js"
    claude mcp get notes

The last command should show `Connected`. Start `claude` and ask:
"Save a note: buy tent pegs. Then search my notes for tent."

Remove it with `claude mcp remove notes -s user`.

## Test with MCP Inspector

The current Inspector needs a recent Node.js release (22.23.4+, 24.22.1+ or 26.12.1+).

    npx @modelcontextprotocol/inspector node server.js
