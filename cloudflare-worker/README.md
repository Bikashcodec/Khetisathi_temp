# Chat backend on Cloudflare Workers (free)

GitHub Pages can only show files. This small program runs the chat part for free.
It keeps your Gemini key secret and only answers your own website.

## Steps (about 10 minutes)

1. **Gemini key:** make a free key in Google AI Studio (https://aistudio.google.com). Keep it private.
2. **Cloudflare account:** sign up free at https://dash.cloudflare.com.
3. **Create the Worker:** Workers & Pages -> Create -> Create Worker (the "Hello World" one). Name it `khetisathi-chat`, press Deploy.
4. **Paste the code:** press "Edit code", delete everything, paste the whole of `worker.js` from this folder, press Deploy.
5. **Add the settings:** Worker -> Settings -> Variables and Secrets -> Add:
   - `GEMINI_API_KEY`  type **Secret**  -> your Gemini key
   - `ALLOWED_ORIGINS` type **Text**    -> `https://YOUR-NAME.github.io,http://localhost:3000`
     (only the website address, with NO repository name and NO slash at the end)
   Press Deploy again.
6. **Copy the Worker address** (looks like `https://khetisathi-chat.something.workers.dev`).
7. **Connect the website:** in `js/chatbot.js` change the line
   `var REMOTE_API = window.KS_CHAT_API || '';`
   to
   `var REMOTE_API = window.KS_CHAT_API || 'https://khetisathi-chat.something.workers.dev/api/chat';`
   Commit and push to GitHub.
8. **Test:** open your GitHub Pages site and press Ctrl+F5 (the site is an installable app, so this makes sure the new file is loaded).
   Ask "When should I sow wheat?". A real answer has no `[Demo]` at the start.

## If it still shows [Demo]
- Press F12 -> Network, send a message, and click the `chat` request.
  - **403:** `ALLOWED_ORIGINS` does not exactly match your site address (check `https` and the username).
  - **500 "GEMINI_API_KEY is not set":** add the secret and Deploy again.
  - **429:** too many messages, or the free Gemini limit is used up. Wait a minute or until tomorrow.
  - **404 / blocked:** the address in `chatbot.js` is wrong or missing `/api/chat`.
- Wrong model name? Add a Text variable `GEMINI_MODEL` (for example `gemini-2.5-flash`).

## Safety
- Never put the Gemini key in any file in the website or on GitHub. It only goes into Cloudflare as a Secret.
- Never upload your `.env` file. If you ever did, make a new key in AI Studio and delete the old one.
