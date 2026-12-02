export const dateUtils = {
  getCurrentDayOfWeek() {
    const days = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sabado"];
    return days[new Date().getDay()];
  },

  getTodayKey() {
    return new Date().toLocaleDateString("pt-BR");
  },

  getISODate() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  },

  timeToMinutes(timeStr) {
    const [h, m] = timeStr.split(":").map(Number);
    return h * 60 + m;
  },

  minutesToTime(totalMinutes) {
    const h = Math.floor(totalMinutes / 60);
    const m = totalMinutes % 60;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  },

  isValidDate(dateStr) {
    const regex = /^(\d{2})\/(\d{2})\/(\d{4})$/;
    if (!dateStr.match(regex)) return false;

    const [_, day, month, year] = dateStr.match(regex);
    const date = new Date(year, month - 1, day);

    return (
      date.getFullYear() === parseInt(year) &&
      date.getMonth() === parseInt(month) - 1 &&
      date.getDate() === parseInt(day)
    );
  },

  toIsoFormat(dateStr) {
    const [day, month, year] = dateStr.split("/");
    return `${year}-${month}-${day}`;
  },

  isValidTime(timeStr) {
    const regex = /^([01]\d|2[0-3]):([0-5]\d)$/;
    return regex.test(timeStr);
  },

  maskDate(value) {
    let v = value.replace(/\D/g, "").slice(0, 8);

    if (v.length >= 5) {
      return `${v.slice(0, 2)}/${v.slice(2, 4)}/${v.slice(4)}`;
    } else if (v.length >= 3) {
      return `${v.slice(0, 2)}/${v.slice(2)}`;
    }
    return v;
  },

  maskTime(value) {
    let v = value.replace(/\D/g, "").slice(0, 4);

    if (v.length >= 3) {
      return `${v.slice(0, 2)}:${v.slice(2)}`;
    }
    return v;
  },

  daysSince(createdStr) {
    if (!createdStr) return 0;

    let utcStr = createdStr.replace(" ", "T");
    if (!utcStr.endsWith("Z") && !utcStr.includes("-03") && !utcStr.includes("+")) {
      utcStr += "Z";
    }

    const createdDate = new Date(utcStr);
    const today = new Date();

    createdDate.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);

    const diffTime = today.getTime() - createdDate.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    return diffDays < 0 ? 0 : diffDays;
  },

  daysUntil(deadlineStr) {
    if (!deadlineStr) return 0;

    const cleanDate = deadlineStr.split(" ")[0].split("T")[0];
    const [year, month, day] = cleanDate.split("-").map(Number);

    const deadlineDate = new Date(year, month - 1, day, 0, 0, 0);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const diffTime = deadlineDate.getTime() - today.getTime();
    return Math.round(diffTime / (1000 * 60 * 60 * 24));
  },

  formatTotalMinutes(totalMinutes) {
    if (!totalMinutes || totalMinutes <= 0) return "0 min";

    if (totalMinutes < 60) {
      return `${totalMinutes} min`;
    }

    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    return minutes > 0 ? `${hours}h ${minutes}min` : `${hours}h`;
  },
};
