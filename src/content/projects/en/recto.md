---
title: "recto: print and scan server in Rust"
description: "A self-hosted print and scan server in Rust: a web app plus a driverless AirPrint and eSCL printer and scanner, with prices, quotas and single sign-on."
---

# recto: one place to print and scan at home or in a small office

I have two printers at home: an old laser printer that predates driverless printing, and an inkjet that also scans. I was tired of installing their drivers again on each computer. I wanted one server to hold the drivers, with a web page on top, like PaperCut but for a household.

I did not find a maintained self-hosted application that did both. The usual answer is two tools side by side, for example [scanservjs](https://github.com/sbs20/scanservjs) for the scanner and another page for the printers. So I wrote recto, in Rust.

[CUPS](https://www.cups.org) and [SANE](http://www.sane-project.org) talk to the hardware. recto adds a web page, and also acts as a network printer and scanner that a phone or a computer adds without a driver, through AirPrint, IPP Everywhere or eSCL. People sign in with a local account or with OpenID Connect. Administrators set prices and quotas, and read usage reports.

## Two choices and their cost

### Adding a database for quotas

The first version had no database. CUPS already knew the printers and the jobs, so I had nothing to store.

Then I wanted accounts, and a limit on what each person prints. A quota must refuse a job before it prints, and many printers never tell CUPS how many pages came out. So recto counts the pages itself. It writes each job in a ledger, with its pages, sheets and cost, and a quota adds up the lines of its period. A new rule therefore applies immediately, even to last week's pages. The price of counting early is that a job canceled halfway counts in full. The check and the write are in the same transaction. Otherwise, two jobs sent at the same moment could both use the last page.

The database is a SQLite file, or PostgreSQL if you already run one.

### Loading the scanner library instead of calling a command

The simple way to scan is to run the `scanimage` command. If a scanner driver crashes, only that command dies. But its options come back as text to parse, and progress is hard to follow.

I chose to load SANE's library directly, with [bindings that I maintain](https://github.com/AlixANNERAUD/libsane_rust). The page can then offer exactly what your scanner supports, and tell you that the paper is jammed. In return, a driver that crashes can take recto down with it. The library is also not made for several threads, so one thread owns it and scans wait for each other. For a household, I accept that.

## Small things that would have annoyed me

recto can save a scan in a folder that [Paperless-ngx](https://docs.paperless-ngx.com) watches. If it wrote the file there directly, Paperless could pick up half a document. So, on most file systems, it writes the file under a hidden name, then gives it its final name in one step, without replacing another one.

By default, a document sent from a phone does not print at once. It waits until its owner picks a printer in recto, which then checks the quota. Each device has its own password, a random one that recto shows once and stores only as a digest. If I lose my phone, I revoke that password and nothing else changes.

Printing and cancelling are plain HTML forms, rendered on the server with [Leptos](https://leptos.dev). They work without JavaScript. WebAssembly handles the interactive parts, such as the scan preview and its area selection.

## What still gets in the way

Adding recto to a phone or a computer is still experimental on Windows, iOS and Android, and I have not checked it on real macOS and Linux computers yet. The web page does not have this limit.

My own scanner needed manual setup. It does not speak eSCL, and automatic discovery does not cross Docker's default network. I had to find the address of its scan service and write it in a configuration file.

recto does not convert Office documents either. It would have to open each uploaded file with something like LibreOffice, which is a security risk, so you export to PDF first.

## Read more

- [Source code](https://github.com/AlixANNERAUD/recto), under the Apache-2.0 license, with a container for amd64 and arm64
- [Documentation](https://alixanneraud.github.io/recto/), including [a comparison with other setups](https://alixanneraud.github.io/recto/explanation/compared-with-other-setups.html)
- Two of my crates that recto uses: [getargs-derive](/projects/getargs-derive) for its command line and [embedded-i18n](/projects/embedded-i18n) for its translations
