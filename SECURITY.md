# Security

Fork Pineapple runs locally and spends the API keys you configure. Treat a
vulnerability that could expose those keys, read or write files outside the
project folders, or run code from a workflow as important.

## Reporting a vulnerability

Please do not open a public issue with exploit details.

Use GitHub's private vulnerability reporting for this repository:
**Security → Report a vulnerability**. If that form is not available, open a
regular issue that says only that you have a security report and asks for a
private channel; leave the details out until one exists.

This is a personal fork without a security team or a response-time promise.
I will acknowledge what I can and credit the reporter if they want.

## Scope

In scope:

- The Next.js app and its API routes
- The Electron shell, its local server and the desktop bridge
- Workflow files, the asset library and project-folder handling
- Credential storage and the agent's subprocess environment

Out of scope:

- Vulnerabilities in the upstream project that this fork has not changed
  (report those to [Node Banana](https://github.com/shrimbly/node-banana))
- Vulnerabilities in AI providers or third-party APIs
- Denial of service against your own machine with your own keys
- Issues that require an already-compromised local account or a modified build
