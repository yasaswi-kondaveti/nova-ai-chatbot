# Nova Chatbot 🤖

A free AI chatbot built as a **single HTML file**, powered by [OpenRouter](https://openrouter.ai) free models. No backend, no credit card, no cost.

---

## ⚡ Quick Start

1. Get a free API key at [openrouter.ai/keys](https://openrouter.ai/keys) (sign up with Google/GitHub)
2. Run via a local server (see below)
3. Paste your key in the banner and start chatting

---

## 🆓 Free Models Available

| Model | Speed | Best For |
|---|---|---|
| ⚡ Auto (Recommended) | Varies | Always picks a working model |
| Llama 3.3 70B | Fast | General purpose |
| Llama 4 Scout | Fast | Latest Meta model |
| Mistral Small 24B | Very Fast | Concise answers |
| DeepSeek R1 | Medium | Complex reasoning |
| DeepSeek V3 | Fast | Coding & technical |
| Gemini 2.5 Pro | Medium | Long context |
| Qwen3 8B | Very Fast | Quick replies |

> ✅ Use **Auto** mode — it automatically picks a working free model so you never hit "no endpoints" errors.

---

## 💻 Run Locally

> ⚠️ **Never open `index.html` by double-clicking** — that causes CORS errors. Always use a local server.

**Python** (recommended):
```bash
cd chatbot-openrouter
python -m http.server 8080
```
Open → `http://localhost:8080`

**Node.js:**
```bash
npx serve .
```
Open → `http://localhost:3000`

**VS Code:**
Install the **Live Server** extension → right-click `index.html` → Open with Live Server

---

## 🌐 Deploy Free

### Netlify (Easiest)
1. Go to [netlify.com](https://netlify.com) and sign up
2. Drag the project folder onto the dashboard
3. Live at `https://your-site.netlify.app` ✅

### GitHub Pages
```bash
git init
git add .
git commit -m "nova chatbot"
gh repo create nova-chatbot --public --push
```
Enable Pages in repo **Settings → Pages → Branch: main**

### Vercel
```bash
npx vercel
```

---

## ⚙️ Customization

| What | How |
|---|---|
| Bot name | Search "Nova" in the HTML and replace |
| Personality | Edit the `system:` prompt in `sendMessage()` |
| Colors | Edit CSS variables in `:root` |
| Add models | Add `<option>` to the dropdown, find free models at [openrouter.ai/models?q=free](https://openrouter.ai/models?q=free) |
| Response length | Change `max_tokens: 1024` in `callAPI()` |

---

## 🐛 Troubleshooting

| Error | Fix |
|---|---|
| `Failed to fetch` | Use a local server, don't double-click the file |
| `No endpoints found` | Switch model or use Auto mode |
| `401 Unauthorized` | Invalid API key — re-copy from openrouter.ai/keys |
| `All models failed` | Check internet connection, try Auto mode |

---

## 📁 Project Structure

```
chatbot-openrouter/
├── index.html   ← Entire app (HTML + CSS + JS in one file)
└── README.md    ← This file
```

---

## 🚀 What to Build Next

- 💬 Streaming responses (text appears word by word)
- 📄 PDF chatbot — upload a file and ask questions
- 🔐 Add a Node.js backend to keep the API key private
- 🌍 Deploy publicly and share with friends

---

Built with [OpenRouter](https://openrouter.ai) free API · No cost · No credit card · Deploy anywhere
