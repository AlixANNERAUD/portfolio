---
title: "Fronde: self-hosted personal agent server in Rust"
description: "A self-hosted personal agent server in Rust: a web chat on the owner’s own subscriptions, and one memory, calendar and tool set over MCP for every agent."
---

# Fronde: one binary between your agents and your tools

I wanted an assistant that is always on, at home, for me and my family: one that knows the calendar, sends reminders and remembers what we tell it. I installed an existing one, and gave up because it was too painful to configure. Another one was far too heavy. Neither could talk to my calendar server on its own.

So in November 2026 I started Fronde. It does not contain a model. It drives the coding agents that I already pay for by subscription, and gives them a memory, a calendar and tools that stay on my machine. I talk to it in a web page. Other agents, on other computers, can use the same memory and the same tools through [MCP](https://modelcontextprotocol.io), a common protocol for that.

A _fronde_ is a sling, the weapon of the small against giants. _La Fronde_ was also a French revolt against central power, in the 17th century. The giants here are the platforms.

## What I changed my mind about

The project is a few weeks old, and has already gone back on several decisions. I write each one down, with its price, in [the documentation](https://github.com/AlixANNERAUD/fronde/tree/main/docs/src/explanation/decisions).

### The interface, twice

The plan was Rust everywhere. The first web page used Leptos, and I replaced it with Dioxus on the first day. Three weeks later I moved to React. It gives me one modern set of tools for the chat and its notifications. The types still come from the Rust code, so the page and the server agree on the messages.

### An agent without a shell

At first the agent could only use the tools that I gave it, plus web search. That was safer, and too limited: one task can need hundreds of calls to an accounting tool or a document archive. It now has a shell and can write scripts. The price is that I must confine it. On Linux, Fronde limits the files that it can reach. On macOS and Windows it cannot, and there the agent can read and change all your files.

### Plugins in WebAssembly

A service without a good MCP server was meant to get its own small isolated component. The calendar and the reminders work that way, and still do. But Fronde now reaches other services through their MCP server, their API or a browser extension. I froze the components rather than maintain one more path.

### One server for the whole family

Sharing accounts and conversations between people added code everywhere. Now one server belongs to one person. A family needs one for each member, and can add a second program that signs people in and sends them to their own.

## What I kept

Nothing on the screen can be lost. Each piece of an answer is saved before it is displayed. If the server crashes or the phone loses its connection, the page asks only for what it missed.

The memory is made of text files. I can read what the assistant knows about me, correct it, and keep the history in git.

The agent searches for a tool when it needs one. With a dozen services connected, a complete list would add hundreds of tool descriptions to every request.

## Where it stands

There is no release yet, and some messages are still only in French. You need a subscription of your own, and when its limit is reached, the assistant waits like everyone else. One of the four supported agents can use a paid API key instead.

My order of priorities is also written down: simplicity, then features and comfort, then security. So some protections are postponed, on purpose.

## Read more

- [Source code and documentation](https://github.com/AlixANNERAUD/fronde)
- [The decisions, one page each](https://github.com/AlixANNERAUD/fronde/tree/main/docs/src/explanation/decisions)
