import { extractUnreadGuildIds } from "./notifications";

export async function getUnreadGuildIds(): Promise<string[]> {
  const unread = await phoenix.discord.command<unknown>("list_unread_channels");

  return extractUnreadGuildIds(unread);
}
