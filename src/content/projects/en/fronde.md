---
title: "Fronde: self-hosted personal agent server in Rust"
description: "A self-hosted personal agent server in Rust: a web chat on the owner’s own subscriptions, and one memory, calendar and tool set over MCP for every agent."
---

# Fronde: one binary between your agents and your tools

## Overview

Fronde is a self-hosted personal assistant. It is one Rust binary with two layers.

- The **hub** keeps one set of tools and serves it over the Model Context Protocol (MCP): a memory in Markdown files, a CalDAV calendar with reminders, and the tools of other MCP servers. Any MCP client reaches the same tools at `/mcp`, with a bearer token.
- The **assistant** drives a coding agent through the Agent Client Protocol (ACP) and shows the conversation in a web chat. Four agent providers have a profile. With three of them, the agent is signed in with the owner's own subscription, not with a paid API key. The fourth can use an API key. Each conversation keeps its provider and its model.

Fronde runs as one binary or one container, configured with one TOML file. Secrets live in files or environment variables, never in the configuration. The chat interface is in French only for now. The project started on 16 November 2026 and is in active development, without a release yet.

A _fronde_ is a sling, the small one's weapon against giants, and _la Fronde_ was the 17th-century French revolt against central power. Here, the giants are the platforms: Fronde uses their agents through subscriptions that the owner already pays for, and keeps the memory and the tools at home.

## Technical choices

- **Tools found on demand.** The tools of upstream MCP servers stay out of the tool list. An agent finds them with `search_tools` and calls them with `use_tool`. With a dozen servers, the list would otherwise put hundreds of tool schemas in the context of every turn.
- **Tool components in WebAssembly.** The calendar and the reminders are WebAssembly components, run by Wasmtime through a WIT interface. A component that fails to load is skipped with a warning. An upstream server that is down is retried with a backoff. Exact calculations run in a sandboxed CPython build for WASI, with the standard library only, and no files or network.
- **A confined agent on Linux.** Each conversation has its own agent process. It starts through a chain of programs, and each program replaces itself with the next one. When a systemd user manager is present, the first step is a systemd scope with memory, CPU and task limits. Then a `fronde __confine` step keeps only the environment that the agent needs and confines it with Landlock and seccomp. On macOS and Windows, the agent runs without this confinement.
- **Providers as data.** What differs between agents is one profile per provider, data rather than code: the session metadata, the permission options a card may offer, where the sign-in token goes and where the agent reports its usage of the subscription.
- **Nothing on screen that a crash can lose.** Fronde numbers each event of a turn and commits it to SQLite before it sends it to the open pages. A page that reconnects gets only the entries it missed. The session id is saved with its conversation, so a restart resumes the same conversation.
- **Memory in plain files.** `USER.md`, `MEMORY.md` and a dated journal hold what the assistant remembers. They are searchable and can be versioned with git. Stored secrets are encrypted with XChaCha20-Poly1305.
- **Clients.** The web chat is a React application. Tauri makes it a desktop application for Linux, with experimental builds for macOS and Windows, and an Android development client that connects to a server. A browser extension for Chrome, Edge and Firefox lets the server reach a site as the owner, with the owner's cookies, on the sites that the owner allows.
- **Documented decisions.** The documentation follows the Diátaxis structure, and 27 decision records explain the design.

## Explore the project

- [Source code](https://github.com/AlixANNERAUD/fronde)
