---
# traducción fiel de ../uca-mcp.md (sin datos nuevos)
linea: "Connects your AI with EVA, SIU Guaraní and the UCA Campus."
rol: ""
alt: "Placeholder image for UCA MCP: Model Context Protocol server for EVA, SIU Guaraní and the UCA Campus"
---

## The problem

At UCA, assignments, exam dates, absences, prerequisites and exam registrations are spread across EVA, SIU Guaraní and Campus Autogestión, with login through Entra ID and 2FA. Querying or cross-referencing that information from an AI assistant means copying everything by hand.

## How it works

UCA MCP is an open Model Context Protocol (MCP) server under the MIT license that runs 100% locally over STDIO transport, with no intermediary server. It connects Claude Desktop, Cursor, VS Code, ChatGPT Desktop, Gemini and other compatible clients with EVA (`eva.uca.edu.ar`), SIU Guaraní (`guarani.uca.edu.ar`) and Campus Autogestión (`autogestion.uca.edu.ar`).

- **30 MCP tools** for reading and writing: parallel weekly summary, courses, schedules, forums, file download and reading, prerequisites graph, available exam sessions, certificates and exam registration.
- **Direct installation:** a `.mcpb` package to drag into Claude Desktop without using a terminal, or a global npm install (`uca-mcp`) for the rest of the clients.
- Independent project for students, with no official link to or endorsement from UCA.

## Technical decisions

- **Confirmation independent of the LLM on every mutation:** uploading drafts, replying in forums, issuing certificates or registering for exams can never be self-approved by the model or by prompt injections. It first tries the client's MCP Elicitation form; if the client doesn't support it, it opens a native modal window of the operating system (`WScript.Shell.Popup` on Windows, `osascript` on macOS, `zenity`/`kdialog`/`yad` on Linux) with Cancel as the default button and closing on a 45 s timeout (fail-closed).
- **Credentials in the operating system keychain:** master keys go through `stdin` (never appearing in `argv` or `ps`) to Windows DPAPI, macOS Keychain or Linux Secret Service; the Entra ID cookies stay in the browser's persistent profile, encrypted by the system.
- **`stdout` shielding (`src/silence-stdout.ts`):** it redirects any log or output from child processes to `stderr` so that the MCP server's JSON-RPC frames are not corrupted.
- **Defenses when reading files:** `eva_leer_archivo` restricts downloads to `https://eva.uca.edu.ar` (`/pluginfile.php` or `/mod/`), with a 25 MB download limit and decompression capped at 60 MB with `fflate` against zip bombs, and it also marks forum content as untrusted.

## Results

- **30 MCP tools** published in v1 across **3 institutional platforms** (EVA, SIU Guaraní and Campus Autogestión).

## FAQ

### Can ChatGPT or Claude connect to UCA's SIU Guaraní and EVA?

Yes: UCA MCP, by Santino Hickethier, is an unofficial MCP server that connects Claude, ChatGPT, Cursor and other MCP clients to UCA's EVA, SIU Guaraní and Campus Autogestión. With its 30 tools the AI can answer when exams are, what is due or which courses are unlocked, and every write action (such as signing up for an exam) asks for confirmation first. It is published on npm as `uca-mcp` and in the official MCP registry as `io.github.santinohicke/uca-mcp`; setup instructions are at [ucamcp.com](https://ucamcp.com).
