<div align="center">

<img width="200" alt="Fork Pineapple" src="site/public/assets/fork-pineapple.png" />

# Fork Pineapple

### An experimental, build-in-public fork of Node Banana

[![GitHub stars](https://img.shields.io/github/stars/LiquidError/fork-pineapple?style=flat&logo=github)](https://github.com/LiquidError/fork-pineapple/stargazers)
[![License](https://img.shields.io/github/license/LiquidError/fork-pineapple?style=flat)](LICENSE)

<br />

An open visual workflow editor for AI image, video, audio, 3D and text generation.<br />
Multi-provider support. Dynamic prompting. Local, private, bring your own key.

<br />

[**Source & issues**](https://github.com/LiquidError/fork-pineapple) &nbsp;&bull;&nbsp; [**Website**](https://forkpineapple.app/) &nbsp;&bull;&nbsp; [**Upstream project**](https://github.com/shrimbly/node-banana)

<br />

</div>

## What this is

Fork Pineapple is my personal fork of [Node Banana](https://github.com/shrimbly/node-banana), the node-based AI media editor by William Falloon. I'm using it to learn what it feels like to build in public: the changes are mine, the feedback loop is open, and the upstream project remains the place to go for the original app.

> **Unofficial fork.** Not affiliated with or endorsed by the Node Banana author. The original work is MIT licensed and is attributed in [NOTICE](NOTICE). The fork keeps the upstream feature set and adds what I want to use myself.

**Fork point:** Node Banana 2.3.0.

The fork keeps its state completely separate from the original: its own `Fork Pineapple` media folder, `~/.fork-pineapple` config directory, and `fork-pineapple-*` storage keys. It does not read or overwrite the original app's settings. If you want your old projects, use **Bring in your projects** on the welcome screen and point it at the old folder.

## What I'm working on

- **OpenRouter support** - one key for many image models, and a third way to run the agent (through the OpenRouter Agent SDK).
- **Style Lab starter workflow** - one reference drawing branches into four style studies, then a Style Mix node combines them. Each connected reference gets an influence slider (0-100); the shares travel in the prompt as approximate guidance, since image models do not take numeric weights directly.
- Small quality-of-life fixes as I hit them in my own workflows.
- Keeping the fork buildable from source, with the desktop app built locally.

This is a personal project, not a product with a support contract. I'll document what I change and why.

## Build Complex AI Pipelines Visually

Fork Pineapple is a node-based workflow editor for AI media generation. Drag nodes onto an infinite canvas, connect them with typed handles, and execute pipelines that call AI APIs in dependency order.

- **Build dynamic prompts** with variables, LLM/VLM-powered prompt construction, and reusable prompt chains
- **Generate workflows from natural language** or choose from preset templates
- **Chain multiple AI models together** across providers in a single pipeline
- **Generate images, video, 3D models, and audio** from a single workflow
- **Annotate and edit images** with a full-screen drawing editor
- **Save and share workflows** as portable JSON files

## Features

| Feature | Description |
|:--------|:------------|
| **Desktop app** | A self-built Mac app (Apple Silicon) or Windows installer. Keys are encrypted at rest; workflows and media stay on your disk |
| **Agent** | A chat window that builds workflows, edits the canvas and changes node settings, running on your own Claude Code or Codex (ChatGPT) subscription through the vendor's CLI, or on your OpenRouter credits through the OpenRouter Agent SDK |
| **Asset library** | Everything you generate is saved as it is made and browsable in the Assets view, with filters, favourites, tags, and the workflow that made it |
| **Dynamic Prompting** | Build prompts with variables, LLM-powered text construction, and reusable prompt chains that adapt per run and per input |
| **Prompt to Workflow** | Generate complete workflows from natural language descriptions |
| **Visual Node Editor** | Drag-and-drop nodes onto an infinite canvas with pan and zoom |
| **Image Generation** | Generate images using Google Gemini, Replicate, fal.ai, Kie.ai, and more |
| **Video Generation** | Generate video via AI API providers |
| **Audio Generation** | Text-to-speech and AI audio generation |
| **3D Generation** | Generate 3D models or use them as node inputs |
| **Image Annotation** | Full-screen editor with drawing tools (rectangles, circles, arrows, freehand, text) |
| **Text Generation** | Generate text using Google Gemini, OpenAI, or Anthropic models |
| **Workflow Chaining** | Connect multiple nodes to create complex multi-step pipelines |
| **Group Locking** | Lock node groups to skip them during execution |
| **Batch runs** | Run a workflow or a group N times, with each output tagged by its run |
| **Save/Load** | Cmd/Ctrl+S saves, autosave follows your edits, and workflows are portable JSON files |

## Supported Providers

| Provider | Status |
|:---------|:-------|
| [Google Gemini](https://ai.google.dev/) | Fully supported |
| [Replicate](https://replicate.com/) | Supported |
| [fal.ai](https://fal.ai/) | Supported |
| [Kie.ai](https://kie.ai/) | Supported |
| [WaveSpeed](https://wavespeed.ai/) | Supported |
| [ComfyUI](https://platform.comfy.org/) (Comfy Router: Flux, GPT Image, Nano Banana, Seedream, Kling, Veo, Runway, LTX and more) | Supported |
| [OpenAI](https://openai.com/) | LLM and image models |
| [OpenRouter](https://openrouter.ai/) | Supported: image models and the agent harness |

## Getting Started

### Run from source

#### Prerequisites

- Node.js 18+
- npm

#### Quick Start

```bash
git clone https://github.com/LiquidError/fork-pineapple.git
cd fork-pineapple
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

`npm run dev` and `npm start` (after `npm run build`) listen on `127.0.0.1`
only, and the API answers Fork Pineapple's own page, not other websites. To
reach the app from another device, set `HOST=0.0.0.0` (for example
`HOST=0.0.0.0 npm start`). Do that only on a trusted network or behind an
authenticated proxy: the API reads and writes local workflow files and spends
the provider keys in `.env.local`.

### Local Electron app

Use Node.js 22.12 or newer for the Electron tooling. After `npm install`, launch
the desktop development app:

```bash
npm run electron:dev
```

This opens Fork Pineapple in an Electron window and starts its own local
Next.js server. UI edits reload automatically. Restart the command after
changing files in `electron/`. No separate `npm run dev` process is needed.

To run a production build locally:

```bash
npm run build
npm run electron:start
```

When running from source, the app reads the same `.env.local` as the browser
version, and API keys can also be entered in Settings. Desktop settings use a
separate persistent Electron profile; existing browser settings are not imported
automatically. Workflows remain ordinary files that either version can open.
Folder selection uses a native desktop dialog.

The desktop server binds to `127.0.0.1:47831` and only accepts authenticated
requests from the Electron session. Set `FORK_PINEAPPLE_ELECTRON_PORT` to override
the port if it is occupied. Keep that port consistent: browser storage is tied
to the origin. `FORK_PINEAPPLE_ELECTRON_USER_DATA` can point to an alternate
absolute profile directory. Electron development output lives in
`.next-electron`, so the browser dev server can run separately.

Run `npm run electron:smoke` to check the real desktop window, editor
interaction, local file save/load, native dialog bridge, settings persistence,
and server shutdown using a temporary profile. It needs a graphical desktop (or
Xvfb on Linux). Add `-- --production` to test an existing production build.
Use `npm run electron:package` for an unsigned Apple Silicon app, DMG and ZIP
(on Windows it makes the installer), and `npm run electron:acceptance` for
packaged crash/recovery checks. See the [desktop guide](docs/desktop-preview.md)
for installation, encrypted credentials, recovery, and how releases are cut.

### Building a desktop build yourself

This fork does not publish signed installers. Build locally:

```bash
npm run electron:package
```

The output lands in `dist-electron/`. The Mac build needs macOS with Xcode
command-line tools; the Windows build needs Windows x64 and ImageMagick. Windows
builds are unsigned unless you connect a code-signing certificate. I have an
Azure Trusted Signing certificate from a Tauri build that can be wired into the
Windows packaging step later; the current release workflow is upstream's Apple
Developer ID setup for macOS.

The app and site icons are generated from
`site/public/assets/fork-pineapple.png`:

```bash
npm run icons
```

That writes the Electron icon, the in-app icon, the site favicon and the social
card. The source stays the one image; edit it and rerun the command.

If you publish your own releases, change the `GITHUB_RELEASES` owner/repo in
`scripts/package-electron.cjs` and the fallback URL in `electron/main.cjs`
before you build. Both currently point at this fork's repository, so a local
build will check this fork for updates and fail silently when none exist.

### Environment Variables

Create a `.env.local` file in the root directory:

```env
GEMINI_API_KEY=your_gemini_api_key          # Required for prompt-to-workflow
OPENAI_API_KEY=your_openai_api_key          # Optional
ANTHROPIC_API_KEY=your_anthropic_api_key    # Optional
REPLICATE_API_KEY=your_replicate_api_key    # Optional
FAL_API_KEY=your_fal_api_key                # Optional
KIE_API_KEY=your_kie_api_key                # Optional
WAVESPEED_API_KEY=your_wavespeed_api_key    # Optional
COMFY_API_KEY=your_comfy_api_key            # Optional, ComfyUI-hosted models via Comfy Router

# Optional: this fork disables the upstream community-workflow catalog by default.
# Set a URL only if you run your own catalog endpoint.
COMMUNITY_WORKFLOWS_API_URL=

# Optional: turn off Next.js' own build/dev telemetry.
NEXT_TELEMETRY_DISABLED=1
```

API keys can also be entered in the app (Settings → Providers), which is the
usual way — the environment variables are for headless or shared deployments.

### Running ComfyUI workflows

Drop any ComfyUI workflow onto the canvas and it becomes a node. `Shift + C`
adds an empty ComfyUI node and opens the same dialog to pick a workflow for it.
If the workflow was set up as an app in ComfyUI — using **App Mode** to pick
its inputs and outputs — those selections become the node's handles and
settings directly; otherwise Fork Pineapple detects them and asks you to confirm.
The **Blueprints** tab lists the ready-made pipelines your ComfyUI already
ships, so there is nothing to upload at all.

Choose where they run in **Settings → ComfyUI**:

- **Comfy Cloud** (default) — no GPU or install needed; add an API key from
  [platform.comfy.org](https://platform.comfy.org/profile/api-keys).
- **This computer** — your own ComfyUI at `http://127.0.0.1:8188`. It needs the
  models and custom nodes the workflow uses.
- **Remote** — a ComfyUI elsewhere on your network.

### Build

```bash
npm run build
npm run start
```

## Example Workflows

The `/examples` directory contains example workflow files. To try them:

1. Start the dev server with `npm run dev`
2. Drag any `.json` file from the `/examples` folder into the browser window
3. Review the prompts in each node before running — they're targeted to specific use cases

## Node Types

| Type | Purpose |
|:-----|:--------|
| **Image Input** | Load or upload reference images |
| **Audio Input** | Load or upload audio files |
| **Prompt** | Text prompt input |
| **Prompt Constructor** | Build dynamic prompts with variables and LLM-powered text construction |
| **Array** | Batch process multiple inputs through a workflow |
| **Generate** | AI image generation (multi-provider) |
| **Generate Video** | AI video generation |
| **Generate Audio** | Text-to-speech and AI audio generation |
| **Generate 3D** | AI 3D model generation |
| **LLM** | AI text generation (Gemini, OpenAI, Anthropic) |
| **Annotation** | Draw on images with full-screen editor |
| **Split Grid** | Split image into grid cells |
| **Edit Video** | Edit clips on a timeline (trim, split, stack, audio clips with volume curves) and render them into one video. Bare E opens the Edit video view, for edits saved on their own that use videos and audio from any project |
| **Video Trim** | Trim video clips to a specific range |
| **Video Frame Grab** | Extract frames from video |
| **Image Compare** | Side-by-side image comparison |
| **Ease Curve** | Define easing curves for parameter interpolation |
| **Router** | Route data to different branches |
| **Switch** | Toggle between execution paths |
| **Conditional Switch** | Route data based on conditions |
| **GLB Viewer** | Load and display 3D GLB models |
| **Output** | Display final result |
| **Output Gallery** | Display multiple results in a gallery |

## Tech Stack

<p>
  <a href="https://nextjs.org/"><img src="https://img.shields.io/badge/Next.js-000000?logo=next.js&logoColor=white" alt="Next.js" /></a>
  <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white" alt="TypeScript" /></a>
  <a href="https://reactflow.dev/"><img src="https://img.shields.io/badge/React%20Flow-FF0072?logo=react&logoColor=white" alt="React Flow" /></a>
  <a href="https://konvajs.org/"><img src="https://img.shields.io/badge/Konva.js-0D83CD?logo=konva&logoColor=white" alt="Konva.js" /></a>
  <a href="https://zustand-demo.pmnd.rs/"><img src="https://img.shields.io/badge/Zustand-443E38?logo=react&logoColor=white" alt="Zustand" /></a>
  <a href="https://tailwindcss.com/"><img src="https://img.shields.io/badge/Tailwindcss-%2338B2AC.svg?logo=tailwind-css&logoColor=white" alt="TailwindCSS" /></a>
</p>

## Testing

```bash
npm test              # Watch mode
npm run test:run      # Single run
npm run test:coverage # With coverage report
npm run electron:test # The desktop shell's own tests
npm run lint          # ESLint (Next.js rules)
npm run typecheck     # Type-check the app without its tests
```

## Contributing

This is a personal fork, so I may not accept PRs or may take a while to reply. If you want to contribute to the original project, use [upstream](https://github.com/shrimbly/node-banana) instead. If you find a bug in something I changed, open an issue here.

## Community

- **[GitHub Issues](https://github.com/LiquidError/fork-pineapple/issues)** — Bugs and feature requests for this fork
- **[Upstream Node Banana](https://github.com/shrimbly/node-banana)** — The original project, its docs and its Discord
- **[Upstream documentation](https://node-banana-docs.vercel.app/)** — Guides for every node and provider, written for the upstream app

## Privacy and network calls

The app has no analytics, crash reporting or account system. Logs stay on disk. It contacts the AI providers you configure, GitHub Releases for update checks, and — unless you remove the feature — `staticimgly.com` the first time Remove Background downloads its model. The community-workflow catalog is disabled unless you set `COMMUNITY_WORKFLOWS_API_URL`. The landing page at `forkpineapple.app` uses cookieless Vercel Web Analytics.

## License

MIT for the original Node Banana code and for the modifications in this fork. See [LICENSE](LICENSE) and [NOTICE](NOTICE).

One component is not MIT: the optional Remove Background node bundles [`@imgly/background-removal`](https://github.com/imgly/background-removal-js), which is **AGPL-3.0**. If you distribute a built application, the AGPL's source and notice requirements apply to that combined work. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) and [`LICENSES/AGPL-3.0.txt`](LICENSES/AGPL-3.0.txt) for the details.
