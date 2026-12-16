# AI Fit Finder

**Does this task really need AI?** Answer ten questions about one task at work. A pin moves across a map as you answer, and lands on an honest result. Sometimes that result is "you don't need AI".

![The result page: a map with a red pin on "AI agent with approval", next to the recommendation](docs/result.png)

## Why I built it

Teams often start with "let's use AI" and look for a problem afterwards. This tool starts with the task. It can tell you to use AI, use ordinary automation, fix the process first, keep people in charge, or leave the task alone.

## How it decides

There is no AI inside, and no hidden score. Your answers place the pin on two axes:

| Axis | Questions that move it |
|---|---|
| **Needs judgement** (left to right) | Clear rules, type of input, unusual cases |
| **Ready to hand over** (bottom to top) | Same steps for everyone, quick checks, cost of a mistake, past examples |

The area under the pin is the result.

| Result | When |
|---|---|
| Simple automation | Clear rules and tidy input |
| AI agent with approval | Some reading or judgement, and results are easy to check |
| AI assistant | More judgement, or a higher cost of mistakes |
| Fix the process first | Not ready, and mostly rule-based |
| Keep it with people | Not ready, and mostly judgement |
| Leave it | Under one hour of work a week |

Some answers set a hard limit, because an average can hide one serious problem. If a mistake could harm someone, the tool never suggests an AI agent. The tests check this against **all 11,664 combinations** of answers.

Every question, weight and limit is in [`src/model.ts`](src/model.ts).

## Privacy

Everything runs in your browser. There is no server code, no tracking and no cookies. The [security policy](public/_headers) also blocks the page from sending data anywhere. A shared link contains your answers, so share it only with people who may see them.

## Limits

- The weights are my own judgement, not research findings. Use the result to start a discussion, not to end one.
- The hours saved are a rough estimate based on fixed percentages. Test with real cases before you promise a number.
- It looks at one task at a time.

## Run it

You need Node.js 22 or newer.

```bash
npm install
npm run dev     # open the address it prints
npm test        # run the tests
npm run build   # create the site in dist/
```

It is a static site, so any web host works. `wrangler.jsonc` is set up for Cloudflare Workers.

Built with React, TypeScript and Vite.

## Licence

[MIT](LICENSE)
