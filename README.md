# AI Fit Finder

**This app answers one question: does this job need AI, or not?**

You tell it about one job. It asks you ten easy questions. Then a red pin lands on a map and shows you the answer.

![The app. A red pin sits on a colourful map. The answer is written next to it.](docs/result.png)

## Words to know

- **AI** is a computer program that can read, write and make guesses.
- **Automation** is a computer program that follows fixed steps. It does not guess.
- **A job** here means one thing that people do again and again at work.

## How to use it

1. Type the name of the job, or tap the microphone and say it.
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

The place where the pin stops is your answer. No AI picks the answer. The app only adds up points.

**One safety rule never changes:** if a mistake could hurt someone, the app will never tell you to let AI do the job with only a quick check.

## Say it instead of typing

The app can listen to you. It writes your words **while you talk**, and it works out your language by itself.

1. Tap the microphone at the end of the box.
2. Say the name of the job. Your words show up as you speak.
3. Tap the red square to stop.
4. Fix any wrong words, then press **Start**.

It knows English and many Indian languages, such as Assamese, Bengali, Gujarati, Hindi, Kannada, Malayalam, Marathi, Odia, Punjabi, Tamil and Telugu. You can mix in English words.

Good to know:

- It can make mistakes, so always read the words first.
- Hindi, Marathi and some other languages use the same letters. For these, the app says "Hindi or a similar language".
- Urdu and Kashmiri often come out in Hindi letters.

You need to [turn on the speech helper](#turn-on-the-speech-helper) to use this. Typing works without it.

## Is it private?

Yes. Your answers stay on your own computer. The app does not send them anywhere. It only remembers if you like light or dark colours.

Your voice stays on your computer too. The speech helper turns it into words, then deletes the sound.

If you copy the link and give it to someone, they can see your answers. So only share it with people you trust.

## Good to know

- I chose the points myself. They are my opinion, not a fact from a study.
- The hours it shows are a guess. Try it with real work before you believe the number.

## Run it on your computer

1. Install [Node.js](https://nodejs.org), version 22.12 or newer.
2. Get the app. At the top of this page, press the green **Code** button, then **Download ZIP**. Unzip it.
3. Open a terminal inside that folder. On Windows, open the folder, click the address bar, type `cmd` and press Enter.
4. Type these lines, one at a time:

   ```bash
   npm install
   npm run dev
   ```

The first line gets the parts the app needs. The second line starts the app and shows a web address. Open that address in Chrome or Edge.

Keep the terminal open while you use the app. To stop it, press **Ctrl+C**.

To check that everything works, type `npm test`.

## Turn on the speech helper

You only need this if you want to talk instead of type.

The speech helper is a small program that listens to your voice. It uses a free AI model called [SraVaani 1.5](https://huggingface.co/ARTPARK-IISc/SraVaani-1.5), made by ARTPARK at the Indian Institute of Science. It needs about 3 GB of free memory.

**Do this once:**

1. Install [Python](https://www.python.org/downloads/), version 3.10 or newer. On Windows, tick **Add python.exe to PATH** in the installer.
2. Make a free account on Hugging Face. Open the [model page](https://huggingface.co/ARTPARK-IISc/SraVaani-1.5) and agree to its rules.
3. Open a **new** terminal in the app's folder. Leave the other one running.
4. **Only on Mac and Linux**, type these two lines first:

   ```bash
   python3 -m venv .venv
   source .venv/bin/activate
   ```

5. Now type these lines, one at a time. The second one asks you to sign in. Use the same account as in step 2.

   ```bash
   python -m pip install -r speech/requirements.txt
   hf auth login
   ```

**Do this every time you want to talk:**

```bash
npm run speech
```

Wait until it says **Ready**, then tap the microphone in the app. The first start is slow, because it downloads about 1 GB.

On Mac and Linux, type `source .venv/bin/activate` first if you opened a new terminal.

### If something goes wrong

| What you see | What to do |
|---|---|
| "The speech helper is not running" | Start it with `npm run speech` and wait for **Ready**. |
| "Could not get the speech model" | Agree to the rules on the model page, then sign in with that same account. |
| "A speech helper is already running" | You started it twice. Use the one that is open. |
| "The microphone is off" | Click the icon next to the web address and allow the microphone. |
| "running scripts is disabled" (Windows) | You are in PowerShell. Use `cmd` instead, as in step 3 above. |

## What is inside

Every code file starts with a short note that says what it is for. The tricky parts have a note too.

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
| `src/components/SpeakButton.tsx` | The small microphone in the box. |
| `src/components/useSpeech.ts` | Listens while you talk, and writes the words live. |
| `src/components/shake.ts` | Shakes a box when the answer in it is wrong. |
| **The words** | |
| `src/logic/questions.ts` | The ten questions. |
| `src/content/results.ts` | The words for each answer. |
| **The rules** | |
| `src/logic/scoring.ts` | Adds up the points and picks the answer. |
| `src/logic/share.ts` | Makes the link you can share. |
| `src/logic/logic.test.ts` | Checks that the rules work. It tries all 11,664 mixes of answers. |
| `src/logic/speech.ts` | Records your voice, asks the helper for the words, and names the language. |
| `src/logic/speech.test.ts` | Checks that the voice part works. |
| **The speech helper** | |
| `speech/server.py` | Takes the sound from the app and sends back words. |
| `speech/model.py` | Loads the AI model that understands speech. |
| `speech/requirements.txt` | The list of parts the helper needs. |
| `speech/test_server.py` | Checks that the helper works and is safe. |
| **Settings** | |
| `package.json` | The list of parts the app needs. |
| `vite.config.ts`, `tsconfig.json` | Settings for the tools that build the app. |
| `.github/workflows/ci.yml` | Tells GitHub to run the checks after every change. |

**New here?** Read `App.tsx` first, then `scoring.ts`.

## Can I use this code?

Yes, for free. Please keep the [licence](LICENSE) with it.

Made by [Krishnanunni K J](https://github.com/Krishnanunnikj) with React, TypeScript, Vite and Python.
