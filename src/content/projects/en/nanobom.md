---
title: "nanobom: SBOM vulnerability tracking in Rust"
description: "A self-hosted SBOM vulnerability tracker in one container: CI uploads matched against OSV, exploited vulnerabilities flagged first, risky builds stopped."
---

# nanobom: know what you ship, and what is actually exploited

I wanted to know when a dependency of my projects, or of a service that I host, has a known vulnerability. The reference tool for that is [OWASP Dependency-Track](https://dependencytrack.org). Version 4, the one I looked at, asked for at least 2 GB of memory for its server alone, and recommended 8. Version 5 has replaced it since, and also starts at 2 GB. I found that very heavy for a list of packages.

I looked for a lighter tool that does the same job, and did not find one. I started nanobom, in Rust, the same day.

The CI of each project sends an SBOM (software bill of materials, the list of the components of a program), in the CycloneDX or SPDX format. nanobom compares it with [OSV](https://osv.dev), a public vulnerability database, at each upload and again every night. A new vulnerability in old code therefore shows up without a new build. My own instance watches nanobom itself and the services that I host.

## Asking OSV instead of copying it

Dependency-Track keeps its own copy of the vulnerability databases, and compares versions itself. nanobom sends package names and versions to OSV, which already knows the version rules of each ecosystem, and keeps the records it receives.

That leaves much less to run. nanobom is one container of less than 30 MB to download, and an empty instance uses less than 10 MiB of memory. Dependency-Track 5 needs three containers and 285 MB. The [method and the other measurements](https://alixanneraud.github.io/nanobom/explanation/compared-with-dependency-track.html) are public.

In return, nanobom knows only what OSV knows, and it needs OSV to answer. If OSV is unreachable, no finding is added or closed. A CI job that waits for a verdict gets an error, not a green light.

## Showing what is exploited first

A list sorted by severity is long, and says little about what attackers really use. nanobom puts first the vulnerabilities listed as exploited by the CISA, the American cybersecurity agency, or by ENISA, the European one. Then it sorts by severity, and by EPSS, an estimate of the probability of exploitation.

These sources only know CVE identifiers. A vulnerability without one is sorted by severity alone.

Since September 11, 2026, the European Cyber Resilience Act also gives manufacturers 24 hours to send a first warning about an exploited vulnerability in their product. nanobom can list the candidates, show the deadlines and prepare the text of the reports. [It never sends one](https://alixanneraud.github.io/nanobom/explanation/cra-reporting.html): a person decides.

## One process, one database file

There is no queue server and no cache server: one process, and a SQLite file, or PostgreSQL if you prefer. My own instance uses PostgreSQL. The checks therefore run one at a time, and an upload can wait for the previous one.

## Small things that matter every day

The same vulnerability often has several names: one at GitHub, one in the CVE list, one in the Rust database. nanobom merges them into one finding, with its history. When the SBOM contains the dependency graph, it also names the direct dependency to upgrade, not only the library buried four levels down.

You can ignore a finding, but you must give a reason. You can also give an end date, and the finding then comes back by itself.

If you ask for an organization that you do not belong to, the answer is "not found", not "forbidden". The names of the others do not leak.

A [GitHub Action](https://github.com/AlixANNERAUD/nanobom-action) creates the SBOM, sends it and fails the job from a chosen severity. Elsewhere, one `curl` command is enough. nanobom also answers [part of the Dependency-Track API](https://alixanneraud.github.io/nanobom/explanation/dependency-track.html), so some existing pipelines only need a new address and a new key.

## What it does not do

nanobom does not scan anything: a component missing from the SBOM is invisible, and one without a package URL, its standard identifier, is not checked. It does not know whether your program calls the vulnerable code either. That judgment stays yours.

Dependency-Track has more sources, more policies and more integrations. For a large portfolio with a team to manage it, take Dependency-Track.

## Read more

- [Source code](https://github.com/AlixANNERAUD/nanobom), under the Apache-2.0 license, with a container for amd64 and arm64
- [Documentation](https://alixanneraud.github.io/nanobom/)
- [CycloneDX Tool Center](https://cyclonedx.org/tool-center/), which lists nanobom
