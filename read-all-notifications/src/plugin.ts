import { markAllGuildsAsRead } from "./core/actions";
import { Logger } from "./utils/logger";
import { getErrorMessage } from "./utils/errors";

let isRunning = false;
let button: Phoenix.ButtonRemover | undefined;
let unloadRegistered = false;

async function handleReadAll(): Promise<void> {
  if (isRunning) {
    phoenix.ui.toast("Read All is already running.");
    return;
  }

  isRunning = true;

  button?.update({
    label: "Reading...",
  });

  try {
    Logger.info("Starting Read All operation.");

    const count = await markAllGuildsAsRead();

    if (count === 0) {
      //phoenix.ui.toast("No unread server notifications found.");
      Logger.info("No unread servers found.");
      return;
    }

    //phoenix.ui.toast(`Marked ${count} server(s) as read.`);
    Logger.info(`Successfully marked ${count} server(s) as read.`);
  } catch (error) {
    Logger.warn(`Failed to mark servers as read: ${getErrorMessage(error)}`);
    phoenix.ui.toast("Failed to mark servers as read. Check the console.");
  } finally {
    isRunning = false;

    button?.update({
      label: "Read All",
    });
  }
}

export function startPlugin(): void {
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
      },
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
      button = undefined;

      isRunning = false;
      unloadRegistered = false;

      Logger.info("Plugin unloaded.");
    });
  }

  Logger.info("Plugin initialized successfully.");
}
