import dayjs from "dayjs";
import utc from "dayjs/plugin/utc.js";

dayjs.extend(utc);

export const DateHelpers = {
  getCurrentDbDateTime() {
    return dayjs().utc().format("YYYY-MM-DD HH:mm:ss");
  },

  isExpired(completedAt, startOfCycle) {
    if (!completedAt) return true;
    return dayjs.utc(completedAt).isBefore(startOfCycle);
  },

  getDayOfWeekIndex(dayName) {
    if (!dayName) return undefined;
    const days = {
      domingo: 0,
      segunda: 1,
      terça: 2,
      quarta: 3,
      quinta: 4,
      sexta: 5,
      sabado: 6,
    };
    return days[dayName.toLowerCase()];
  },

  isBeforeDays(dateStr, days, userOffset = 0) {
    if (!dateStr) return false;

    const completionDate = dayjs.utc(dateStr);
    if (!completionDate.isValid()) return false;

    const userLocalNow = dayjs.utc().subtract(userOffset, "minute");
    const userLocalStartOfToday = userLocalNow.startOf("day");

    const limitInUtc = userLocalStartOfToday.add(userOffset, "minute").subtract(days - 1, "day");

    return completionDate.isBefore(limitInUtc);
  },

  getStartOfLastOccurrence(dayIndex, userOffset = 0) {
    let target = dayjs.utc().subtract(userOffset, "minute");

    while (target.day() !== dayIndex) {
      target = target.subtract(1, "day");
    }

    return target.startOf("day").add(userOffset, "minute");
  },
};
