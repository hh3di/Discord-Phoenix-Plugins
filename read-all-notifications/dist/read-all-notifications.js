// @description Adds a button to mark all unread server notifications as read.
// @version 1.0.0
// @author HEDI
// @permissions discord

"use strict";
(() => {
  // src/core/notifications.ts
  function extractUnreadGuildIds(data) {
    if (!Array.isArray(data)) {
      return [];
    }
    const guildIds = /* @__PURE__ */ new Set();
    for (const entry of data) {
      if (typeof entry !== "object" || entry === null || Array.isArray(entry)) {
        continue;
      }
      const notification = entry;
      const guildId = notification.guild_id;
      if (typeof guildId !== "string" || guildId.length === 0) {
        continue;
      }
      guildIds.add(guildId);
    }
    return [...guildIds];
  }

  // src/core/read-state.ts
  async function getUnreadGuildIds() {
    const unread = await phoenix.discord.command("list_unread_channels");
    return extractUnreadGuildIds(unread);
  }

  // src/core/actions.ts
  async function markAllGuildsAsRead() {
    const guildIds = await getUnreadGuildIds();
    if (guildIds.length === 0) {
      return 0;
    }
    await phoenix.discord.command("ack_guilds", {
      guild_ids: guildIds
    });
    return guildIds.length;
  }

  // src/utils/logger.ts
  var PREFIX = "[ReadAllNotifications]";
  var Logger = {
    info(message) {
      phoenix.log.info(`${PREFIX} ${message}`);
    },
    warn(message) {
      phoenix.log.warn(`${PREFIX} ${message}`);
    }
  };

  // src/utils/errors.ts
  function getErrorMessage(error) {
    if (error instanceof Error) {
      return `${error.name}: ${error.message}`;
    }
    return String(error);
  }

  // src/plugin.ts
  var isRunning = false;
  var button;
  var unloadRegistered = false;
  async function handleReadAll() {
    if (isRunning) {
      phoenix.ui.toast("Read All is already running.");
      return;
    }
    isRunning = true;
    button?.update({
      label: "Reading..."
    });
    try {
      Logger.info("Starting Read All operation.");
      const count = await markAllGuildsAsRead();
      if (count === 0) {
        phoenix.ui.toast("No unread server notifications found.");
        Logger.info("No unread servers found.");
        return;
      }
      phoenix.ui.toast(`Marked ${count} server(s) as read.`);
      Logger.info(`Successfully marked ${count} server(s) as read.`);
    } catch (error) {
      Logger.warn(`Failed to mark servers as read: ${getErrorMessage(error)}`);
      phoenix.ui.toast("Failed to mark servers as read. Check the console.");
    } finally {
      isRunning = false;
      button?.update({
        label: "Read All"
      });
    }
  }
  function startPlugin() {
    Logger.info("Initializing plugin.");
    if (typeof phoenix.ui.addHeaderButton !== "function") {
      Logger.warn("Header button API is unavailable.");
      return;
    }
    try {
      button = phoenix.ui.addHeaderButton({
        icon: "res://ic_mana_panel_open",
        label: "Read All",
        priority: 100,
        onPress() {
          void handleReadAll();
        }
      });
      Logger.info("Header button registered successfully.");
    } catch (error) {
      Logger.warn(`Failed to register header button: ${getErrorMessage(error)}`);
      return;
    }
    if (!unloadRegistered) {
      unloadRegistered = true;
      phoenix.onUnload(() => {
        button?.();
        button = void 0;
        isRunning = false;
        unloadRegistered = false;
        Logger.info("Plugin unloaded.");
      });
    }
    Logger.info("Plugin initialized successfully.");
  }

  // src/index.ts
  startPlugin();
})();
