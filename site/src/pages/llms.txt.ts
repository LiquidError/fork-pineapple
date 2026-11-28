import type { APIRoute } from "astro";
import { FAQ, faqAnswerText } from "../lib/faq";
import { minMac, minWindows, version } from "../lib/release";

// /llms.txt: the page's facts as Markdown for language models that read a
// site before answering about it, with the links that carry the detail.
export const GET: APIRoute = ({ site }) => {
  const base = site ?? new URL("https://forkpineapple.app");
  const url = (path: string) => new URL(path, base).href;
  const lines = [
    "# Fork Pineapple",
    "",
    "> Fork Pineapple is an experimental, open-source fork of Node Banana. You build AI image, video, audio, 3D and text workflows by connecting nodes on a canvas; each node calls an AI provider with your own API key. The app has no account, no subscription and no telemetry. The source is MIT licensed, except the optional Remove Background node's AGPL-3.0 component.",
    "",
    `Based on Node Banana ${version}. The source runs on any Node.js machine; a desktop build can be made for Apple Silicon Macs (${minMac} or later) and 64-bit Windows (${minWindows} or later).`,
    "",
    "## Facts",
    "",
    ...FAQ.map((entry) => `- **${entry.question}** ${faqAnswerText(entry)}`),
    "",
    "## Links",
    "",
    `- [Website](${url("/")}): what the project is and how to run it`,
    "- [Source code](https://github.com/LiquidError/fork-pineapple): the repository",
    "- [README](https://github.com/LiquidError/fork-pineapple#readme): build and run instructions",
    "- [Upstream Node Banana](https://github.com/shrimbly/node-banana): the original project, MIT licensed",
    "- [Changelog](https://github.com/LiquidError/fork-pineapple/blob/develop/CHANGELOG.md)",
    "- [License](https://github.com/LiquidError/fork-pineapple/blob/develop/LICENSE)",
    "- [Third-party notices](https://github.com/LiquidError/fork-pineapple/blob/develop/THIRD_PARTY_NOTICES.md)",
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
