---
title: "recto: print and scan server in Rust"
description: "A self-hosted print and scan server in Rust: a web app plus a driverless AirPrint and eSCL printer and scanner, with prices, quotas and single sign-on."
---

# recto: one place to print and scan at home or in a small office

## Overview

`recto` is a self-hosted print and scan server. It puts the printers of a CUPS server and the scanners of SANE on one web page, and it also acts as a network printer and scanner that computers and phones add without a driver. A device adds it from its own print dialog or scan application, through AirPrint, IPP Everywhere or eSCL. A scan can be downloaded or saved in a folder, such as the consume folder of [Paperless-ngx](https://docs.paperless-ngx.com). People sign in with local accounts or with an OpenID Connect provider. Administrators set prices and quotas on printers and read usage reports. recto is published as one non-root container for amd64 and arm64, with a SQLite file or PostgreSQL, under the Apache-2.0 license. Versions 0.1.0 to 0.1.4 came out on 23 November 2026.

recto is for homelabs, families, associations and small offices. It is a lightweight alternative to sharing printers from a desktop, and to a print management suite for a handful of printers.

## Technical choices

- **A web layer on top of CUPS and SANE.** recto does not handle drivers, page description languages or device protocols. It is an IPP client of CUPS: it sends PDF, JPEG and PNG as they are, and CUPS converts them for each printer. The options of the Print page are the ones CUPS reports for the selected printer.
- **recto is also a printer.** It speaks IPP the other way round, so a computer or a phone can add it as a driverless network printer. The routes run in the same process, behind the same reverse proxy and certificate. Each device has its own revocable password: 160 random bits, shown once and stored as a SHA-256 digest. A document from a device is held until its owner chooses a printer, which keeps a print dialog from going around the quotas.
- **libsane in one worker thread.** libsane is not thread-safe, so recto loads it in its own process and one thread owns it. Every request to list scanners, read options or scan is a message to that thread. Scans run one at a time, in arrival order. Each page is compressed when it is read, so a long batch from a feeder uses little memory.
- **Saving a scan never confuses a folder watcher.** The file gets a hidden name first, is flushed to disk, and then gets its final name in a step that refuses to replace an existing file. The watcher sees a complete file, once, and a new scan never overwrites an older one.
- **Quotas over a ledger.** Each job is written in a ledger with its pages, sheets and cost. A quota rule sums the ledger rows of its current window, so a changed rule applies at once and rolling periods are exact. The check and the write happen in one database transaction, so two jobs sent together cannot both use the last page.
- **Passwords and sign-in.** Local passwords are hashed with Argon2id, and attempts are rate limited per client address. Single sign-on uses OpenID Connect with PKCE. Sessions are kept in the database, so an upgrade does not sign anyone out.
- **An interface that works without JavaScript.** The pages are written with [Leptos](https://leptos.dev) and rendered on the server. Printing and cancelling are plain HTML forms. WebAssembly islands add the interactive parts: the print form, the job list and the scan page, with its preview and area selection. The interface is in English and French.
- **Shared with my other crates.** The command line is parsed with [getargs-derive](/projects/getargs-derive), and the interface translations come from [embedded-i18n](/projects/embedded-i18n). I wrote both libraries.

## Explore the project

- [Source code](https://github.com/AlixANNERAUD/recto)
- [Documentation: tutorials, how-to guides, reference and explanation](https://alixanneraud.github.io/recto/)
