# Security Policy

Gazi Rehber is an open-source, community-maintained static/Markdown web guide for Gazi University students. We appreciate responsible disclosure of any security vulnerabilities in this repository or its hosted deployment.

## Scope

In scope:
- This repository (`Squezilia/gazirehber`) and its server routes (`/api/report`, `/llms.txt`, content-negotiated endpoints).
- The hosted deployment at `https://gazirehber.wiki`.

Out of scope:
- Official Gazi University systems and domains (`*.gazi.edu.tr`). Gazi Rehber is an independent student project and is not affiliated with Gazi University IT (BİDB). Please report vulnerabilities in university systems directly to Gazi University.
- Denial-of-service (DoS/DDoS), volumetric spam against `/api/report`, or automated scanner noise without concrete impact.
- Missing HTTP security headers or theoretical issues without a demonstrable exploit path.

## Supported Versions

Only the latest code on the `main` branch and the active production deployment are maintained and supported.

## Reporting a Vulnerability

Please **do not** report security vulnerabilities through public GitHub Issues or `/katki`.

Instead, report them privately via GitHub Private Vulnerability Reporting:
- https://github.com/Squezilia/gazirehber/security/advisories/new

Include as much of the following as possible:
- Affected URL, file path, or endpoint
- Clear step-by-step reproduction instructions or proof of concept
- Expected impact and any suggested remediation

## Response & Disclosure Process

- We aim to acknowledge reports within 72 hours and provide status updates as fixes are prepared.
- This is a non-profit student open-source project and does not offer a financial bug bounty program.
- We ask that you allow reasonable time to verify and deploy a fix before public disclosure.

## Safe Harbor

We consider good-faith security research conducted within this scope to be authorized. As long as you avoid privacy violations, service disruption, data destruction, or testing out-of-scope university infrastructure, we will not pursue legal action against you for reporting a finding in good faith.
