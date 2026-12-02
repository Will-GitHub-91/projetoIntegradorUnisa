import { fetchDailyLoad, resetDailyTasks, resetMonthlyCycle } from "../api/task.api.js";
import { storage } from "../utils/storage.js";
import { dateUtils } from "../utils/date.utils.js";
import { timeContext } from "./time.context.js";

class TimeManager {
  constructor() {
    this.timeStats = {
      totalEstimate: 0,
      totalExtended: 0,
      startTime: "00:00",
      endTime: "23:00",
      efficiency: 0.7,
      availableMinutes: 0,
      validMinutes: 0,
      balance: 0,
      currentMode: "personal",
    };
  }

  async checkAndResetDailyTasks() {
    const lastReset = storage.get("last_reset_date");
    const today = dateUtils.getTodayKey();

    if (lastReset !== today) {
      const currentDay = dateUtils.getCurrentDayOfWeek();

      await resetDailyTasks(["diarias", currentDay]);

      storage.set("last_reset_date", today);
      console.log("Tarefas resetadas");
    }
  }

  async checkAndResetMonthlyTasks() {
    const lastMonthlyReset = storage.get("last_monthly_reset");

    const now = new Date();
    const currentMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

    if (lastMonthlyReset !== currentMonthKey) {
      await resetMonthlyCycle();

      storage.set("last_monthly_reset", currentMonthKey);
      console.log("Tarefas mensais resetadas para o novo ciclo");
    }
  }

  async refreshStats() {
    try {
      const context = timeContext.getContext();
      this.timeStats.currentMode = context.mode;
      this.timeStats.endTime = context.endTime;

      const dailyData = await fetchDailyLoad(context.allowedCategories);

      this.update(dailyData);
    } catch (err) {
      console.error("Erro ao atualizar estatísticas de tempo:", err);
    }
  }

  update(apiData) {
    this.timeStats.totalEstimate = apiData.totalEstimate || 0;
    this.timeStats.totalExtended = apiData.totalExtended || 0;

    this.calculateAvailability();
  }

  calculateAvailability() {
    const now = new Date();
    const currentH = now.getHours();
    const currentM = now.getMinutes();

    this.timeStats.startTime = `${String(currentH).padStart(2, "0")}:${String(currentM).padStart(2, "0")}`;

    const startTotal = currentH * 60 + currentM;
    const endTotal = dateUtils.timeToMinutes(this.timeStats.endTime);

    this.timeStats.availableMinutes = Math.max(0, endTotal - startTotal);

    this.timeStats.validMinutes = Math.round(this.timeStats.availableMinutes * this.timeStats.efficiency);

    this.timeStats.balance = this.timeStats.validMinutes - this.timeStats.totalExtended;
  }
}

export const timeManager = new TimeManager();
