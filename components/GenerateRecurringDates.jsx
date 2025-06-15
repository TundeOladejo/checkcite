import {
  eachDayOfInterval,
  isWeekend,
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
 * @param {string} pattern - 'Everyday', 'Weekdays', 'Custom', 'Every 2 weeks', 'Once a Month'
 * @param {object} options - additional options
 * @returns {Date[]} Array of recurring dates
 */
export const GenerateRecurringDates = (startDate, endDate, pattern, options = {}) => {
  const allDates = eachDayOfInterval({ start: startDate, end: endDate });
  const result = [];

  switch (pattern) {
    case "Everyday":
      return allDates;

    case "Weekdays":
      return allDates.filter(date => !isWeekend(date));

    case "Custom": {
      const customDays = options.days || []; // ["Mon", "Wed"]
      const dayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      const allowedDays = customDays.map(day => dayMap[day]);
      return allDates.filter(date => allowedDays.includes(getDay(date)));
    }

    case "Every 2 weeks": {
      let current = startDate;
      while (isBefore(current, endDate) || isSameDay(current, endDate)) {
        const weekDates = eachDayOfInterval({ start: current, end: addDays(current, 6) });
        result.push(...weekDates.filter(date => !isAfter(date, endDate)));
        current = addWeeks(current, 2);
      }
      return result;
    }

    case "Once a Month": {
      const dayNums = options.days || []; // e.g. [1, 15, 30]
      let monthCursor = new Date(startDate);
      monthCursor.setDate(1);

      while (isBefore(monthCursor, endDate) || isSameDay(monthCursor, endDate)) {
        const year = getYear(monthCursor);
        const month = getMonth(monthCursor);
        const daysInMonth = getDate(lastDayOfMonth(monthCursor));

        dayNums.forEach(day => {
          if (day <= daysInMonth) {
            const date = new Date(year, month, day);
            if (!isBefore(date, startDate) && !isAfter(date, endDate)) {
              result.push(date);
            }
          }
        });

        monthCursor.setMonth(monthCursor.getMonth() + 1);
      }
      return result;
    }

    default:
      return [];
  }
};
