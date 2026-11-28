/**
 * The questions people ask about Fork Pineapple, answered in plain sentences
 * an answer engine can quote whole. Rendered on the page (Faq.astro), as
 * FAQPage structured data, and in /llms.txt, so the three never disagree.
 */
import { minMac, minWindows } from "./release";

export interface FaqEntry {
  question: string;
  answer: string;
  /** A closing sentence of links, "<lead> A and B.", with the addresses spelled out in the data. */
  links?: { lead: string; items: { label: string; href: string }[] };
}

/** The answer as one plain sentence run, with the link's address spelled out. */
export const faqAnswerText = ({ answer, links }: FaqEntry) =>
  links ? `${answer} ${links.lead} ${joinNaturally(links.items.map((link) => `${link.label} (${link.href})`))}.` : answer;

/** "A", "A and B", "A, B and C". */
export const joinNaturally = (parts: string[]) =>
  parts.length <= 1 ? parts.join("") : `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;

export const FAQ: FaqEntry[] = [
  {
    question: "What is Fork Pineapple?",
    answer:
      "Fork Pineapple is an experimental, open-source fork of Node Banana. It is a node-based canvas for AI image, video, audio, 3D and text workflows: you connect nodes into a graph, and each node calls an AI provider with your own API key. I am building it in public, starting with OpenRouter support, and keeping the upstream feature set as the base.",
  },
  {
    question: "Is Fork Pineapple free?",
    answer:
      "Yes. The source is MIT licensed, with one exception: the optional Remove Background node bundles @imgly/background-removal, which is AGPL-3.0. The app has no account, no subscription and no telemetry. You pay the AI providers directly for what you generate, with the API keys you bring.",
  },
  {
    question: "Is Fork Pineapple affiliated with Node Banana?",
    answer:
      "No. Fork Pineapple is an unofficial fork. Node Banana is the original project by William Falloon (Shrimbly on GitHub), and it remains the place to go for the upstream app, docs and community. The fork keeps the MIT attribution in NOTICE and adds its own changes on top.",
  },
  {
    question: "Is Fork Pineapple the same as Google's Nano Banana?",
    answer:
      "No. Nano Banana is Google's name for its Gemini image generation models. Fork Pineapple is an independent open source app that can run those models, alongside models from OpenAI, Replicate, fal.ai, Kie.ai, WaveSpeed and ComfyUI, on one canvas.",
  },
  {
    question: "Which AI providers and models does Fork Pineapple support?",
    answer:
      "Google Gemini (Nano Banana image models, Veo video, Gemini text), OpenAI (GPT Image and text models), Anthropic text models, Replicate, fal.ai, Kie.ai, WaveSpeed, and ComfyUI, whose Comfy Router serves over 150 partner models from FLUX, Kling, Seedream, Ideogram, Runway, ElevenLabs and others under one key. OpenRouter support is the next addition. Every model becomes a node with typed sockets for images, video, audio, text and 3D.",
  },
  {
    question: "What does Fork Pineapple run on?",
    answer:
      `The source runs in a browser on any computer with Node.js. A desktop build can be made for Apple Silicon Macs with ${minMac} or later and for 64-bit Windows with ${minWindows} or later. This fork does not publish signed installers, so the desktop app is built locally for now.`,
  },
  {
    question: "Does Fork Pineapple work offline?",
    answer:
      "The app, your workflows and your generated media live on your own disk, and nothing is uploaded to Fork Pineapple. Generating needs an internet connection, because each node sends its request to the provider you chose, such as Google or OpenAI. The optional Remove Background node downloads its model from staticimgly.com the first time it runs; the image itself stays local.",
  },
  {
    question: "Where are my API keys and files stored?",
    answer:
      "API keys are encrypted in your operating system's profile for the app and are sent only to the provider they belong to. Workflows are JSON files and generated media are ordinary image, video and audio files, saved in the Fork Pineapple folder in your Documents or in a project folder you choose.",
  },
  {
    question: "What is the Fork Pineapple agent and what does it cost?",
    answer:
      "The agent is a chat window inside the app that creates workflows, edits the canvas and changes node settings for you. It runs on your existing Claude Code or ChatGPT (Codex) subscription through the vendor's own command-line tool, never on API credits, and it stops rather than spend extra usage.",
  },
  {
    question: "Can Fork Pineapple run ComfyUI workflows?",
    answer:
      "Yes. Drop a ComfyUI workflow onto the canvas and it becomes a node: the workflow's App Mode inputs become sockets, its widgets become settings and its outputs become handles. The node runs on Comfy Cloud, on a ComfyUI on the same computer, or on one elsewhere on your network.",
  },
  {
    question: "How do I install Fork Pineapple?",
    answer:
      "Clone the repository and run it from source with npm run dev, or build the desktop app yourself with npm run electron:package. The README has the commands and the desktop guide covers packaging, keys, recovery and updates. There are no published installers yet.",
    links: {
      lead: "Start at",
      items: [
        { label: "the repository", href: "https://github.com/LiquidError/fork-pineapple" },
        { label: "the README", href: "https://github.com/LiquidError/fork-pineapple#readme" },
      ],
    },
  },
  {
    question: "Who made Fork Pineapple?",
    answer:
      "Fork Pineapple is maintained by LiquidError as a personal, build-in-public project. It is based on Node Banana, made by Willie (Shrimbly on GitHub) with help from the open source community. Willie is a product designer at ComfyUI, and Node Banana is his passion project for experimenting with node-based interfaces.",
    links: {
      lead: "Find the upstream project at",
      items: [
        { label: "GitHub", href: "https://github.com/shrimbly/node-banana" },
        { label: "the license notices", href: "https://github.com/LiquidError/fork-pineapple/blob/develop/THIRD_PARTY_NOTICES.md" },
      ],
    },
  },
];
