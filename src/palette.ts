export const colors = (dark: boolean) =>
  dark
    ? {
        bg: "#101019",
        card: "#1C1C29",
        line: "#31313F",
        text: "#F7F6FF",
        sub: "#ADAEC4",
        accent: "#C0AEFF",
        on: "#231940",
        mint: "#7BE4C3",
        areas: ["#B6A1FF", "#7FD8F6", "#FFAB91", "#7DE1BD"],
        warn: "#FFACAB",
      }
    : {
        bg: "#F9F9FE",
        card: "#FFFFFF",
        line: "#DEDEEB",
        text: "#201C34",
        sub: "#626078",
        accent: "#6243B9",
        on: "#FFF",
        mint: "#127658",
        areas: ["#6949CA", "#136D9F", "#AC4B2C", "#08765D"],
        warn: "#AD293F",
      };
