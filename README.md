# AI Fit Finder

**This app answers one question: does this job need AI, or not?**

You tell it about one job. It asks you ten easy questions. Then a red pin lands on a map and shows you the answer.

![The app. A red pin sits on a colourful map. The answer is written next to it.](docs/result.png)

## Words to know

- **AI** is a computer program that can read, write and make guesses.
- **Automation** is a computer program that follows fixed steps. It does not guess.
- **A job** here means one thing that people do again and again at work.

## How to use it

1. Type the name of the job.
2. Answer ten questions. Most of them are just a tap on a button.
3. Watch the red pin move while you answer.
4. Read your answer.

Like dark colours? Tap the moon at the top.

## What the answers mean

| The pin lands on | What it means |
|---|---|
| **Simple automation** | The steps are clear. You do not need AI. |
| **AI agent with approval** | AI can do the job. A person checks it and says yes or no. |
| **AI assistant** | AI can help a person. The person still does the thinking. |
| **Fix the process first** | People do the job in a messy way. Tidy that up before you use a computer. |
| **Keep it with people** | The job needs careful thinking. A person should do it. |

There is one more answer, **Leave it**. You get it when the job takes less than one hour a week. It is too small to worry about.

## How it picks the answer

Each answer you give is worth some points. The points move the pin.

- The pin moves **right** when the job needs more thinking.
- The pin moves **up** when the job is safer to give to a computer.

The place where the pin stops is your answer. There is no AI inside this app. It only adds up points.

**One safety rule never changes:** if a mistake could hurt someone, the app will never tell you to let AI do the job with only a quick check.

## Is it private?

Yes. Your answers stay on your own computer. The app does not send them anywhere. It only remembers if you like light or dark colours.

If you copy the link and give it to someone, they can see your answers. So only share it with people you trust.

## Good to know

- I chose the points myself. They are my opinion, not a fact from a study.
- The hours it shows are a guess. Try it with real work before you believe the number.

## Run it on your computer

First install [Node.js](https://nodejs.org), version 22 or newer. Then open a terminal in this folder and type these lines, one at a time:

```bash
npm install
npm run dev
```

The first line gets the parts the app needs. The second line starts the app and shows a web address. Open that address in your browser.

To check that everything works, type:

```bash
npm test
```

## What is inside

Every file starts with a note that says what it is for. Inside each file, every part has a **SECTION** label that says what that part does.

| File | What it does |
|---|---|
| `index.html` | The one web page. The app opens inside it. |
| `src/main.tsx` | Starts the app. |
| `src/App.tsx` | Remembers your answers and picks which screen to show. |
| `src/tokens.css` | The list of colours, fonts and speeds. |
| `src/styles.css` | Uses that list to make the app look right. |
| **The screens** | |
| `src/components/StartScreen.tsx` | The first page. |
| `src/components/QuestionScreen.tsx` | Shows one question at a time. |
| `src/components/ResultScreen.tsx` | Shows your answer. |
| `src/components/FitMap.tsx` | Draws the map and moves the pin. |
| `src/components/ThemeButton.tsx` | The button for light and dark colours. |
| `src/components/shake.ts` | Shakes a box when the answer in it is wrong. |
| **The words** | |
| `src/logic/questions.ts` | The ten questions. |
| `src/content/results.ts` | The words for each answer. |
| **The rules** | |
| `src/logic/scoring.ts` | Adds up the points and picks the answer. |
| `src/logic/share.ts` | Makes the link you can share. |
| `src/logic/logic.test.ts` | Checks that the rules work. It tries all 11,664 mixes of answers. |
| **Settings** | |
| `package.json` | The list of parts the app needs. |
| `vite.config.ts`, `tsconfig.json` | Settings for the tools that build the app. |
| `.github/workflows/ci.yml` | Tells GitHub to run the checks after every change. |

**New here?** Read `App.tsx` first, then `scoring.ts`.

## Can I use this code?

Yes, for free. Please keep the [licence](LICENSE) with it.

Made by [Krishnanunni K J](https://github.com/Krishnanunnikj) with React, TypeScript and Vite.
