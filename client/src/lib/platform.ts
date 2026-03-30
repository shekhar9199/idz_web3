export const Platform = {
  OS: "web" as "web" | "ios" | "android",
  isWeb: true,
  isMobile: false,
  select: <T>(options: { web?: T; ios?: T; android?: T; default?: T }): T => {
    return (options.web ?? options.default) as T;
  },
};
