import {
  eachDayOfInterval,
  isWeekend,
  isWeekday,
  addDays,
  addWeeks,
  getDay,
  isBefore,
  isAfter,
  isSameDay,
  getDate,
  getMonth,
  getYear,
  lastDayOfMonth
} from "date-fns";

/**
 * 
 * @param {Date} startDate 
 * @param {Date} endDate 
 * @param {string} pattern - e.g., 'Everyday', 'Weekdays', 'Custom', 'Every 2 weeks', 'Once a Month'
 * @param {object} options - additional options based on pattern
 * @returns {Date[]} Array of recurring dates
 */
export const generateRecurringDates = (startDate, endDate, pattern, options = {}) => {
  const allDates = eachDayOfInterval({ start: startDate, end: endDate });
  const result = [];

  switch (pattern) {
    case "Everyday":
      return allDates;

    case "Weekdays":
      return allDates.filter(date => isWeekday(date));

    case "Custom":
      // options.days: array of strings like ["Mon", "Wed", "Fri"]
      const customDays = options.days || [];
      const dayMap = {
        Sun: 0,
        Mon: 1,
        Tue: 2,
        Wed: 3,
        Thu: 4,
        Fri: 5,
        Sat: 6,
      };
      const allowedDays = customDays.map(day => dayMap[day]);
      return allDates.filter(date => allowedDays.includes(getDay(date)));

    case "Every 2 weeks":
      let current = startDate;
      let weekCount = 0;
      while (isBefore(current, endDate) || isSameDay(current, endDate)) {
        const weekDates = eachDayOfInterval({ start: current, end: addDays(current, 6) });
        if (weekCount % 2 === 0) {
          result.push(...weekDates.filter(date => !isAfter(date, endDate)));
        }
        current = addWeeks(current, 1);
        weekCount++;
      }
      return result;

    case "Once a Month":
      // options.days: array of numbers like [1, 15, 30]
      const dayNums = options.days || [];
      let monthCursor = new Date(startDate);
      monthCursor.setDate(1);

      while (isBefore(monthCursor, endDate)) {
        const year = getYear(monthCursor);
        const month = getMonth(monthCursor);
        const daysInMonth = getDate(lastDayOfMonth(monthCursor));

        dayNums.forEach(day => {
          if (day <= daysInMonth) {
            const date = new Date(year, month, day);
            if (isAfter(date, endDate) || isBefore(date, startDate)) return;
            result.push(date);
          }
        });

        monthCursor.setMonth(monthCursor.getMonth() + 1);
      }
      return result;

    default:
      return []; // One-off or undefined
  }
};
