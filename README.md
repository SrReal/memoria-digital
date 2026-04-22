# Memory - Digital Legacy Manager 🛡️

**Memory** is a full-stack application designed to organize and protect your vital information (passwords, bank accesses, personal notes, folder paths, etc.) so that your loved ones can access it in the future. It is a private, secure, and easy-to-use "digital legacy" tool.

![Memory Preview](./preview.jpeg)

## ✨ Features

- 🔒 **Total Privacy**: Data is stored locally in a SQLite database. Nothing leaves your server unless you decide so.
- 🤖 **Flexible AI Assistant**: Integrated chat with conversation history that can work with Ollama (local) or Groq (cloud), selectable via environment variables.
- 🌎 **Multilanguage Support**: Full interface and AI support for both **English** and **Spanish**, switchable with a simple toggle in the header.
- 🖨️ **Elegant Print Mode**: Export a compact document with entry blocks, ideal for printing or saving as PDF.
- 🗺️ **Path Field**: Add critical links or directories associated with each entry, showing them in both the dashboard and the print view.
- 🗒️ **Global Legacy Note**: Draft a general message that is saved and appears at the beginning of the printed document, also included in exports/imports.
- 🎨 **Customization**: Assign specific icons and colors to each entry for quick visual organization.
- 📂 **Categorization**: Organize your data by Banks, Social Media, Devices, Subscriptions, Personal Notes, or Others.
- 📥 **Export/Import**: Backup your data in JSON format (includes entries and global note).

## 🚀 Technologies

- **Frontend**: React 19, Vite, Tailwind CSS, Lucide React, Motion.
- **Backend**: Node.js, Express.
- **Database**: SQLite (via `better-sqlite3`).
- **AI**: Integration with Ollama (local models), Groq (cloud models), or any engine compatible with the configured environment variables.

## 🛠️ Installation and Setup

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher).
- OPTIONAL: API keys or endpoints for your preferred AI engine (local Ollama or Groq).

### Installation Steps

1. **Clone the repository**:

   ```bash
   git clone https://github.com/SrReal/memoria-digital.git
   cd memoria
   ```

2. **Install dependencies**:

   ```bash
   npm install
   ```

3. **Configure environment variables**: Create a `.env` file in the project root (you can use `.env.example` as a guide) with the values you need:

   ```env
   # Example using local Ollama (default)
   OLLAMA_API="http://localhost:11434"
   MODELO="gemma4:31b-cloud"
   MODELO_API="ollama"

   # Example using Groq
   GROQ_API_KEY="your_api_key"
   MODELO="llama-3.3-70b-versatile"
   MODELO_API="groq"

   # Express server port
   PORT=3101
   ```

4. **Start the application**:

   ```bash
   npm run dev
   ```

   The application will be available at `http://localhost:3101` (or the port defined in `.env`).

5. **(Optional) Prepare existing database**:

   - The application automatically creates and migrates the `vault.db` file.
   - If you import a JSON backup, entries and the global legacy note will be restored.

## 📦 Deployment

To generate the production version:

```bash
npm run build
npm start
```

You can also deploy it on a home server or VPS. Make sure to protect physical or network access to the machine, as the information is highly sensitive.

## 🔐 Note on Security and Privacy

Memory has been designed under the principle of **data sovereignty**:

- The `vault.db` database is created locally in the project folder.
- The AI assistant receives the context of your entries to answer questions but does not permanently store your data in external services. Review the terms of the AI provider you use.
- **Recommendation**: If you are going to use this seriously, make sure to protect access to the machine where it runs or encrypt the hard drive.

## 📄 License

This project is open source. Feel free to use, modify, and share it to help others secure their digital legacy.

---
Created with ❤️ to ensure that what's important is never forgotten.
