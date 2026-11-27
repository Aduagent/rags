<div align="center">
  <h1>✦ TGMCP</h1>
  <p><strong>Telegram Model Context Protocol</strong></p>
  <p>Bring Telegram workflows into MCP-compatible AI assistants.</p>
  <p>
    <a href="https://github.com/Adarshukumar/">
      <img src="https://img.shields.io/badge/MAINTAINER-Adarsh%20Kumar-18181B?style=for-the-badge" alt="Maintainer: Adarsh Kumar">
    </a>
    <img src="https://img.shields.io/badge/Python-3.8%2B-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python 3.8 or newer">
    <a href="https://modelcontextprotocol.io/">
      <img src="https://img.shields.io/badge/PROTOCOL-MCP-7657D6?style=for-the-badge" alt="Model Context Protocol">
    </a>
    <a href="LICENSE">
      <img src="https://img.shields.io/badge/LICENSE-MIT-0F766E?style=for-the-badge" alt="MIT License">
    </a>
  </p>
  <p>
    <a href="https://github.com/Adarshukumar/">GitHub · Adarsh Kumar</a>
    &nbsp;•&nbsp;
    <a href="https://modelcontextprotocol.io/">Model Context Protocol</a>
    &nbsp;•&nbsp;
    <a href="https://core.telegram.org/api">Telegram API</a>
  </p>
</div>

---

## ✨ What is TGMCP?

**TGMCP** is a Python-based Model Context Protocol (MCP) integration for Telegram. It exposes Telegram account capabilities as tools that an MCP-compatible AI application can discover and call.

Use it to work with conversations, messages, contacts, groups, channels, media, and profile operations from an AI client—using your own Telegram API credentials.

> TGMCP runs as a local MCP process, but it communicates with Telegram over the network. Local execution does not mean that Telegram API requests or account data never leave your device.

## At a glance

| Area | What it provides |
|---|---|
| **Chats** | Discover conversations, inspect chats, send messages, archive and mute chats |
| **Messages** | Read history, search, reply, forward, edit, delete, and pin messages |
| **Contacts** | Search, add, remove, import, export, block, and unblock contacts |
| **Groups & channels** | Create and manage groups/channels, members, invitations, and permissions |
| **Media** | Send files, voice messages, stickers, and GIFs; inspect and download media |
| **Profile** | Read account details and manage supported profile and privacy settings |

## How it fits together

```mermaid
flowchart LR
    A[AI assistant / MCP host] <-->|MCP requests and results| B[TGMCP server]
    B <-->|Telegram API requests| C[Telegram]
```

The MCP client launches TGMCP as a local process. The assistant calls the tools exposed by TGMCP, and TGMCP performs the corresponding Telegram operation using the configured account credentials.

## 🧰 Tool showcase

The project documentation describes the following tool groups. The tools available to a running server depend on the installed code version and the corresponding `TGMCP_ENABLE_*_TOOLS` settings.

<details open>
  <summary><strong>Chats</strong></summary>

  - `get_chats` — List chats with pagination
  - `list_chats` — List detailed metadata for users, groups, and channels
  - `get_chat` — Get information about a specific chat
  - `get_direct_chat_by_contact` — Find a direct chat for a contact
  - `send_message` — Send a text message
  - `archive_chat` / `unarchive_chat` — Archive or restore a chat
  - `mute_chat` / `unmute_chat` — Manage chat notifications
  - `get_invite_link` / `export_chat_invite` — Retrieve or export an invite link
  - `join_chat_by_link` / `import_chat_invite` — Join using an invite link
</details>

<details>
  <summary><strong>Messages</strong></summary>

  - `get_messages` / `list_messages` — Retrieve messages
  - `get_message_context` — Get context around a message
  - `get_history` — Retrieve chat history with filters
  - `search_messages` — Search messages in a chat
  - `reply_to_message` — Reply to a message
  - `forward_message` — Forward a message
  - `edit_message` — Edit a sent message
  - `delete_message` — Delete messages
  - `pin_message` / `unpin_message` — Manage pinned messages
  - `mark_as_read` — Mark messages as read
  - `get_pinned_messages` — List pinned messages
</details>

<details>
  <summary><strong>Contacts</strong></summary>

  - `list_contacts` — List account contacts
  - `search_contacts` — Search by name, username, or phone
  - `get_contact_ids` — Resolve contact IDs
  - `get_contact_chats` — Find chats for contacts
  - `get_last_interaction` — Get the most recent interaction with a contact
  - `add_contact` / `delete_contact` — Manage contacts
  - `import_contacts` / `export_contacts` — Import or export contacts
  - `block_user` / `unblock_user` — Manage blocked users
  - `get_blocked_users` — List blocked users
  - `resolve_username` — Resolve a Telegram username
  - `search_public_chats` — Search public chats
</details>

<details>
  <summary><strong>Groups and channels</strong></summary>

  - `create_group` / `create_channel` — Create a group or channel
  - `invite_to_group` — Invite members
  - `leave_chat` — Leave a group or channel
  - `get_participants` — List participants
  - `edit_chat_title` — Change a chat title
  - `edit_chat_photo` / `delete_chat_photo` — Manage a chat photo
  - `promote_admin` / `demote_admin` — Manage administrator roles
  - `ban_user` / `unban_user` — Manage membership restrictions
  - `get_admins` — List administrators
  - `get_banned_users` — List banned users
  - `get_recent_actions` — View recent administrative actions
</details>

<details>
  <summary><strong>Media</strong></summary>

  - `send_file` — Send a document, photo, or video
  - `download_media` — Download media from a message
  - `get_media_info` — Inspect media metadata
  - `send_voice` — Send a voice message
  - `send_sticker` — Send a sticker
  - `get_sticker_sets` — List available sticker sets
  - `get_gif_search` — Search for GIFs
  - `send_gif` — Send a GIF
</details>

<details>
  <summary><strong>Profile</strong></summary>

  - `get_me` — Get information about the authenticated account
  - `update_profile` — Update supported profile fields
  - `set_profile_photo` / `delete_profile_photo` — Manage profile photos
  - `get_privacy_settings` / `set_privacy_settings` — Read or update privacy settings
  - `get_user_photos` — Retrieve a user's profile photos
  - `get_user_status` — Check a user's online status
  - `get_bot_info` — Get bot information
  - `set_bot_commands` — Configure bot commands
</details>

## 🚀 Installation

Use the source in this repository. Run the installation command from the project root, where `pyproject.toml` is located:

```bash
python -m pip install -e .
```

The published PyPI distribution named `tgmcp` is a separate release channel. Installing it with `pip install tgmcp` does not necessarily install the code in this maintained repository. Use the source-install command above when you specifically want this checkout.

## 🔐 Telegram credentials

Create a `.env` file in your local project directory, or provide the same variables through your MCP client's environment configuration:

```dotenv
TELEGRAM_API_ID=your_api_id
TELEGRAM_API_HASH=your_api_hash
TELEGRAM_SESSION_NAME=tgmcp
# Optional alternative to a session file:
# TELEGRAM_SESSION_STRING=your_session_string

# Optional tool switches (all default to true)
# TGMCP_ENABLE_CHAT_TOOLS=true
# TGMCP_ENABLE_CONTACT_TOOLS=true
# TGMCP_ENABLE_MESSAGE_TOOLS=true
# TGMCP_ENABLE_GROUP_TOOLS=true
# TGMCP_ENABLE_MEDIA_TOOLS=true
# TGMCP_ENABLE_PROFILE_TOOLS=true
# TGMCP_ENABLE_ADMIN_TOOLS=true
```

Get your Telegram API ID and API hash through [Telegram's official API development page](https://my.telegram.org/apps). Do not publish your API hash, session string, or `.session` file.

### First-time authentication

Choose one authentication method:

**Session string (portable):**

```bash
python -m tgmcp.session_string_generator
```

Add the generated value to `TELEGRAM_SESSION_STRING` in your private environment. Treat it like a password: anyone who obtains it may be able to access the authenticated Telegram session.

**Session file:**

```bash
python -m tgmcp.authenticate
```

This creates a local `.session` file. Keep it private and out of version control.

## 🔌 Connect to an MCP client

### Visual Studio Code

For the VS Code editor-managed MCP configuration, create or update `.vscode/mcp.json`. This example prompts for credentials instead of putting real secrets in the repository:

```json
{
  "servers": {
    "telegram": {
      "type": "stdio",
      "command": "tgmcp",
      "args": ["start"],
      "env": {
        "TELEGRAM_API_ID": "${input:telegram-api-id}",
        "TELEGRAM_API_HASH": "${input:telegram-api-hash}",
        "TELEGRAM_SESSION_STRING": "${input:telegram-session-string}",
        "MCP_NONINTERACTIVE": "true"
      }
    }
  },
  "inputs": [
    {
      "id": "telegram-api-id",
      "type": "promptString",
      "description": "Telegram API ID"
    },
    {
      "id": "telegram-api-hash",
      "type": "promptString",
      "description": "Telegram API hash",
      "password": true
    },
    {
      "id": "telegram-session-string",
      "type": "promptString",
      "description": "Telegram session string",
      "password": true
    }
  ]
}
```

The example uses the session-string method. For file-based authentication, replace `TELEGRAM_SESSION_STRING` with `TELEGRAM_SESSION_NAME` and use the session name configured on your machine. Keep the session file local.

MCP configuration formats vary between clients. Use the configuration format documented by your chosen client; do not assume that a VS Code `servers` block can be pasted unchanged into another application.

## ▶️ Run locally

Start the server using the module entry point documented by the project:

```bash
python -m tgmcp
```

The VS Code example above uses the installed `tgmcp start` command. If the executable is not available in your shell, check that the project environment is installed and activated, then try the module entry point.

## 🐍 Use from Python

```python
import asyncio
from tgmcp import client


async def main() -> None:
    await client.start()
    try:
        me = await client.get_me()
        print(f"Connected account: {me.first_name}")

        await client.send_message("username", "Hello from TGMCP!")
    finally:
        await client.disconnect()


if __name__ == "__main__":
    asyncio.run(main())
```

Replace `username` with the intended Telegram username or chat reference. Use this example only with an account and conversations you are authorized to access.

## 🎛️ Configure the available tool groups

Each tool group can be enabled or disabled with an environment variable. The documented default is `true` for every group.

| Environment variable | Tool group |
|---|---|
| `TGMCP_ENABLE_CHAT_TOOLS` | Chats |
| `TGMCP_ENABLE_CONTACT_TOOLS` | Contacts |
| `TGMCP_ENABLE_MESSAGE_TOOLS` | Messages |
| `TGMCP_ENABLE_GROUP_TOOLS` | Groups and channels |
| `TGMCP_ENABLE_MEDIA_TOOLS` | Media |
| `TGMCP_ENABLE_PROFILE_TOOLS` | Profile |
| `TGMCP_ENABLE_ADMIN_TOOLS` | Administrative actions |

For example, disable administrative and group operations when they are not needed:

```dotenv
TGMCP_ENABLE_ADMIN_TOOLS=false
TGMCP_ENABLE_GROUP_TOOLS=false
```

Set these values before starting the server. Tool availability is determined by the configuration loaded by the process.

## 🛡️ Security notes

- Keep `TELEGRAM_API_HASH`, `TELEGRAM_SESSION_STRING`, and `.session` files private.
- Add `.env`, `*.session`, and local credential files to `.gitignore` before committing.
- Prefer environment variables or your MCP client's secret/input mechanism over hard-coded credentials.
- Enable only the tool groups required for the task, especially administrative tools.
- Review Telegram actions before allowing an AI client to send, edit, delete, forward, or administer content.
- TGMCP needs network access to Telegram. Review the account permissions and trust boundary of every MCP client you connect.

## 🧪 Verification checklist

Before calling a deployment or release production-ready, verify these items in the actual checkout:

- [ ] Install the package successfully in a clean virtual environment.
- [ ] Generate a session using the chosen authentication method.
- [ ] Start the MCP server and confirm that the client can discover its tools.
- [ ] Test read-only operations before enabling message-sending or administrative actions.
- [ ] Confirm that disabled tool groups are not exposed by the running server.
- [ ] Confirm that `.env` and session files are excluded from Git.

This README documents the commands and tool names present in the supplied project documentation. The checklist is intentionally included so that live behavior can be verified against the exact code being published; it is not a claim that these tests have already been run.

## 🤝 Contributing

Contributions, bug reports, and documentation improvements are welcome. Please include the Python version, the MCP client being used, the relevant tool name, and a sanitized error message when reporting a problem. Never include API hashes, session strings, phone numbers, or private chat content in an issue.

## 📄 License and maintenance

This repository retains its existing MIT license. Keep the original copyright and license notice in [`LICENSE`](LICENSE) intact when redistributing or modifying the code.

Documentation and ongoing maintenance for this repository are presented under **Adarsh Kumar**. This maintainer credit does not transfer authorship or ownership of previously published material.

<div align="center">
  <sub>Maintained by <a href="https://github.com/Adarshukumar/">Adarsh Kumar</a> · Built for AI-assisted Telegram workflows</sub>
</div>
