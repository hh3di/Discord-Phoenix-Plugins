const PREFIX = "[ReadAllNotifications]";

export const Logger = {
  info(message: string): void {
    phoenix.log.info(`${PREFIX} ${message}`);
  },

  warn(message: string): void {
    phoenix.log.warn(`${PREFIX} ${message}`);
  },
};
