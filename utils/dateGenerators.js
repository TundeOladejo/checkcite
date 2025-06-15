import {
  eachDayOfInterval,
  isWeekday,
  addDays,
  addWeeks,
  getDay,
  isBefore,
  isSameDay,
  getDate,
  getMonth,
  getYear,
  lastDayOfMonth,
} from "date-fns";

export const generateRecurringDates = (startDate, endDate, pattern, options = {}) => {
  const allDates = eachDayOfInterval({ start: startDate, end: endDate });
  const result = [];

  switch (pattern) {
    case "Everyday":
      return allDates;

    case "Weekdays":
      return allDates.filter(date => isWeekday(date));

    case "Custom":
      const dayMap = {
        Sun: 0,
        Mon: 1,
        Tue: 2,
        Wed: 3,
        Thu: 4,
        Fri: 5,
        Sat: 6,
      };
      const allowedDays = (options.days || []).map(day => dayMap[day]);
      return allDates.filter(date => allowedDays.includes(getDay(date)));

    case "Every 2 weeks":
      let current = startDate;
      let weekCount = 0;
      while (isBefore(current, endDate) || isSameDay(current, endDate)) {
        const weekDates = eachDayOfInterval({ start: current, end: addDays(current, 6) });
        if (weekCount % 2 === 0) {
          result.push(...weekDates.filter(date => !isBefore(date, startDate) && !isBefore(endDate, date)));
        }
        current = addWeeks(current, 1);
        weekCount++;
      }
      return result;

    case "Once a Month":
      const selectedDays = options.days || [];
      let cursor = new Date(startDate);
      cursor.setDate(1);

      while (isBefore(cursor, endDate)) {
        const year = getYear(cursor);
        const month = getMonth(cursor);
        const daysInMonth = getDate(lastDayOfMonth(cursor));

        selectedDays.forEach(day => {
          if (day <= daysInMonth) {
            const date = new Date(year, month, day);
            if (!isBefore(date, startDate) && !isBefore(endDate, date)) {
              result.push(date);
            }
          }
        });

        cursor.setMonth(cursor.getMonth() + 1);
      }
      return result;

    default:
      return [];
  }
};
