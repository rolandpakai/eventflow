import pino from "pino";

const createLogger = () => {
  const isDevelopment = process.env.NODE_ENV === "development";
  
  if (isDevelopment) {
    return pino({
      level: "debug",
      transport: {
        target: "pino-pretty",
        options: {
          colorize: true,
          translateTime: "HH:MM:ss Z",
          ignore: "pid,hostname",
        },
      },
    });
  } else {
    return pino({
      level: "info",
      formatters: {
        level: (label) => {
          return { level: label };
        },
      },
      timestamp: pino.stdTimeFunctions.isoTime,
    });
  }
};

export const logger = createLogger();

export const createModuleLogger = (module: string) => {
  return logger.child({ module });
};

export const serverLogger = createModuleLogger("server");
