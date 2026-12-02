export const timeContext = {
  config: {
    work: {
      days: [1, 2, 3, 4, 5],
      start: "07:00",
      end: "14:00",
      categories: ["trabalho"],
    },
    personal: {
      end: "23:00",
    },
  },

  getContext() {
    const now = new Date();
    const day = now.getDay();
    const currentTime = now.getHours() * 60 + now.getMinutes();

    const isWorkDay = this.config.work.days.includes(day);
    const workStart = this.timeToMinutes(this.config.work.start);
    const workEnd = this.timeToMinutes(this.config.work.end);

    if (isWorkDay && currentTime >= workStart && currentTime < workEnd) {
      return {
        mode: "work",
        endTime: this.config.work.end,
        allowedCategories: this.config.work.categories,
      };
    }

    return {
      mode: "personal",
      endTime: this.config.personal.end,
      allowedCategories: null,
    };
  },

  timeToMinutes(timeStr) {
    const [h, m] = timeStr.split(":").map(Number);
    return h * 60 + m;
  },
};
