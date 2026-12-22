# HelloFit — Customer Website

Next.js 16 customer-facing website for the HelloFit fitness booking platform, built on React 19 and Tailwind CSS.

**Stack:** Next.js 16 · React 19 · TypeScript · Tailwind CSS · Turbopack

## Overview

The web entry point for HelloFit customers: browse services, check whether a trainer covers the address, book a home session and manage bookings and profile from the browser. It talks to the same NestJS API as the two Flutter apps and the admin panel.

## Features

- Service discovery and booking from the browser
- Customer sign-in, profile and booking history
- Notifications surface shared with the mobile clients
- Responsive layout built with Tailwind CSS

## Technical highlights

- Next.js 16 App Router on React 19, with Turbopack for the Tailwind pipeline
- TypeScript throughout, linted with eslint-config-next
- Consumes the same REST contract as the Flutter and React clients, so behaviour stays consistent across all four

## Related repositories

- [`hello_fit_backend`](https://github.com/riteshlahabar/hello_fit_backend) — NestJS 12 + Prisma + PostgreSQL API
- [`hello_fit_admin_panel`](https://github.com/riteshlahabar/hello_fit_admin_panel) — React 19 admin panel
- [`customer_hello_fit_app`](https://github.com/riteshlahabar/customer_hello_fit_app) — Flutter customer app

---

Built with **Claude Code (Claude Max)** as the primary development workflow — agent-driven feature delivery, specification and documentation-first development, AI code review and automated test generation.

**Ritesh Lahabar** — Flutter & Laravel developer, Amravati, India  
[GitHub](https://github.com/riteshlahabar) · [LinkedIn](https://www.linkedin.com/in/ritesh-lahabar-0a674b170)
