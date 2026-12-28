# Monkey Discord Bot 🐒

A Discord bot that responds to `/showmonkey` with a random monkey from a pre-determined list of **100 monkey species**, complete with its scientific name, native region, a fun fact, a Wikipedia link, and a photo.

## Features
- `/showmonkey` slash command powered by `discord.js` v14
- Curated list of 100 distinct monkey species in `src/data/monkeys.json`
- Automatic photo lookup via Wikipedia's REST API with in-memory caching and graceful fallback
- Built-in `/health` HTTP endpoint for Railway health checks
- Automatic slash command registration on startup

## Environment Variables

Copy `.env.example` to `.env` (or configure these in Railway):

| Variable | Required | Description |
| --- | --- | --- |
| `DISCORD_TOKEN` | Yes | Bot token from Discord Developer Portal → **Bot** |
| `DISCORD_CLIENT_ID` | Yes | Application ID from Discord Developer Portal → **General Information** |
| `DISCORD_GUILD_ID` | No | Optional server ID for instant guild-only slash command registration during development |
| `PORT` | No | Port for the health check server (Railway sets this automatically; defaults to `3000`) |

## Local Development

```bash
npm install
npm test
npm start
```

To manually register slash commands without starting the bot:

```bash
npm run deploy-commands
```

## Inviting the Bot to Your Discord Server

1. Open the [Discord Developer Portal](https://discord.com/developers/applications) and create an application.
2. Under **Bot**, reset/copy the token (`DISCORD_TOKEN`).
3. Under **General Information**, copy the Application ID (`DISCORD_CLIENT_ID`).
4. Under **OAuth2 → URL Generator**, select `bot` and `applications.commands`, then open the generated URL to invite the bot to your server.
5. Set `DISCORD_TOKEN` and `DISCORD_CLIENT_ID` in Railway Variables, and run `/showmonkey` in Discord!
