import React, { useState, useEffect } from 'react';
import MonthlyRecurringPattern from './recurrence/MonthlyRecurringPattern';
import WeeklyRecurringPattern from './recurrence/WeeklyRecurringPattern';
import DailyRecurringPattern from './recurrence/DailyRecurringPattern';

const tabs = ['Daily', 'Weekly', 'Monthly'];

const RecurringPattern = ({ startDate, endDate, onGenerate, initialConfig, onConfigChange }) => {
    const safeConfig = initialConfig || {}; // 👈 fallback if null

    const [selectedTab, setSelectedTab] = useState(safeConfig.selectedTab || 'Daily');
    const [dailyOption, setDailyOption] = useState(safeConfig.dailyOption || 'everyNDays');
    const [daysInterval, setDaysInterval] = useState(safeConfig.daysInterval || 1);
    const [weeklyOption, setWeeklyOption] = useState(safeConfig.weeklyOption || 'everyNWeeks');
    const [weeksInterval, setWeeksInterval] = useState(safeConfig.weeksInterval || 1);
    const [selectedWeekdays, setSelectedWeekdays] = useState(safeConfig.selectedWeekdays || []);
    const [monthlyOption, setMonthlyOption] = useState(safeConfig.monthlyOption || 'dayOfMonth');
    const [monthlyDay, setMonthlyDay] = useState(safeConfig.monthlyDay || 1);
    const [monthlyInterval1, setMonthlyInterval1] = useState(safeConfig.monthlyInterval1 || 1);
    const [monthlyWeekOccurrence, setMonthlyWeekOccurrence] = useState(safeConfig.monthlyWeekOccurrence || '1st');
    const [monthlyWeekday, setMonthlyWeekday] = useState(safeConfig.monthlyWeekday || 'Monday');
    const [monthlyInterval2, setMonthlyInterval2] = useState(safeConfig.monthlyInterval2 || 1);



    const toggleWeekday = (day) => {
        setSelectedWeekdays((prev) =>
            prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
        );
    };

    const generateDailyInspectionDates = ({ startDate, endDate, daysInterval, dailyOption }) => {
        const result = [];

        const normalizeDate = (date) => {
            const d = new Date(date);
            d.setHours(0, 0, 0, 0);
            return d;
        };

        const start = normalizeDate(startDate);
        const end = normalizeDate(endDate);
        let current = new Date(start);

        if (dailyOption === 'everyNDays') {
            while (current <= end) {
                result.push({
                    inspectionDay: current.toDateString(),
                    inspectionDate: current.toLocaleDateString('en-CA'),
                });
                current.setDate(current.getDate() + Number(daysInterval));
            }
        } else if (dailyOption === 'weekdayOnly') {
            while (current <= end) {
                const day = current.getDay();
                if (day >= 1 && day <= 5) {
                    result.push({
                        inspectionDay: current.toDateString(),
                        inspectionDate: current.toLocaleDateString('en-CA'),
                    });
                }
                current.setDate(current.getDate() + 1);
            }
        }

        return result;
    };

    const generateWeeklyInspectionDates = ({ startDate, endDate, weeksInterval, selectedWeekdays }) => {
        const result = [];

        const dayNameToIndex = {
            Sunday: 0,
            Monday: 1,
            Tuesday: 2,
            Wednesday: 3,
            Thursday: 4,
            Friday: 5,
            Saturday: 6,
        };

        const selectedIndices = selectedWeekdays.map(day => dayNameToIndex[day]);
        const normalizeDate = (date) => {
            const d = new Date(date);
            d.setHours(0, 0, 0, 0);
            return d;
        };

        let current = normalizeDate(startDate);
        const end = normalizeDate(endDate);

        while (current <= end) {
            const weekStart = new Date(current);

            for (let i = 0; i < 7; i++) {
                const date = new Date(weekStart);
                date.setDate(weekStart.getDate() + i);
                if (date > end) break;

                if (selectedIndices.includes(date.getDay())) {
                    result.push({
                        inspectionDay: date.toDateString(),
                        inspectionDate: date.toLocaleDateString('en-CA'), // ✅ Local format
                    });
                }
            }

            current.setDate(current.getDate() + 7 * Number(weeksInterval));
        }

        return result;
    };

    const generateMonthlyInspectionDates = ({
        startDate,
        endDate,
        monthlyOption,
        monthlyDay,
        monthlyInterval1,
        monthlyWeekOccurrence,
        monthlyWeekday,
        monthlyInterval2,
    }) => {
        const result = [];
        const start = new Date(startDate);
        const end = new Date(endDate);
        const current = new Date(start);

        const weekdayMap = {
            Sunday: 0,
            Monday: 1,
            Tuesday: 2,
            Wednesday: 3,
            Thursday: 4,
            Friday: 5,
            Saturday: 6,
        };

        const getNthWeekday = (year, month, weekday, nth) => {
            const firstDay = new Date(year, month, 1);
            let count = 0;
            for (let day = 1; day <= 31; day++) {
                const date = new Date(year, month, day);
                if (date.getMonth() !== month) break;
                if (date.getDay() === weekday) {
                    count++;
                    if (
                        (nth === 'last' && new Date(year, month + 1, 0).getDay() === weekday && date.getDate() === new Date(year, month + 1, 0).getDate()) ||
                        (nth === '1st' && count === 1) ||
                        (nth === '2nd' && count === 2) ||
                        (nth === '3rd' && count === 3) ||
                        (nth === '4th' && count === 4)
                    ) {
                        return date;
                    }
                }
            }
            return null;
        };

        if (start.toDateString() === end.toDateString()) {
            const year = start.getFullYear();
            const month = start.getMonth();

            // If we're using 'dayOfMonth' option
            if (monthlyOption === 'dayOfMonth') {
                const day = Math.min(parseInt(monthlyDay), 31); // Ensure we don't go beyond the last day of the month
                const date = new Date(year, month, day);

                // Include the '1st' of the month if it is within the range (start date to end date)
                if (date >= start && date <= end) {
                    result.push({
                        inspectionDay: date.toDateString(),
                        inspectionDate: date.toLocaleDateString('en-CA'),
                    });
                }
            } else if (monthlyOption === 'weekdayOfMonth') {
                const weekdayIndex = weekdayMap[monthlyWeekday];
                const nthDate = getNthWeekday(year, month, weekdayIndex, monthlyWeekOccurrence);
                if (nthDate && nthDate >= start && nthDate <= end) {
                    result.push({
                        inspectionDay: nthDate.toDateString(),
                        inspectionDate: nthDate.toLocaleDateString('en-CA'),
                    });
                }
            }
        } else {
            let current = new Date(start);

            // For the "dayOfMonth" case, check the 1st day of each month
            if (monthlyOption === 'dayOfMonth') {
                while (current <= end) {
                    const year = current.getFullYear();
                    const month = current.getMonth();

                    const day = Math.min(parseInt(monthlyDay), 31);
                    const date = new Date(year, month, day);

                    // If the date is within the range, push it
                    if (date >= start && date <= end) {
                        result.push({
                            inspectionDay: date.toDateString(),
                           inspectionDate: date.toLocaleDateString('en-CA')
                        });
                    }

                    // Move forward by the interval
                    current.setMonth(current.getMonth() + Number(monthlyInterval1));
                }
            } else if (monthlyOption === 'weekdayOfMonth') {
                const weekdayIndex = weekdayMap[monthlyWeekday];

                while (current <= end) {
                    const year = current.getFullYear();
                    const month = current.getMonth();
                    const nthDate = getNthWeekday(year, month, weekdayIndex, monthlyWeekOccurrence);

                    if (nthDate && nthDate >= start && nthDate <= end) {
                        result.push({
                            inspectionDay: nthDate.toDateString(),
                            inspectionDate: nthDate.toLocaleDateString('en-CA'),
                        });
                    }

                    current.setMonth(current.getMonth() + Number(monthlyInterval2));
                }
            }
        }

        return result;
    };

    useEffect(() => {
        console.log('Selected Type:', selectedTab);
        console.log('Start Date:', startDate);
        console.log('End Date:', endDate);
        let result = [];

        if (selectedTab === 'Daily' && startDate && endDate) {
            result = generateDailyInspectionDates({
                startDate,
                endDate,
                daysInterval,
                dailyOption,
            });
        } else if (selectedTab === 'Weekly' && startDate && endDate) {
            result = generateWeeklyInspectionDates({
                startDate,
                endDate,
                weeksInterval,
                selectedWeekdays,
            });
        } else if (selectedTab === 'Monthly' && startDate && endDate) {
            result = generateMonthlyInspectionDates({
                startDate,
                endDate,
                monthlyOption,
                monthlyDay,
                monthlyInterval1,
                monthlyWeekOccurrence,
                monthlyWeekday,
                monthlyInterval2,
            });
        }

        if (onGenerate) {
            onGenerate(result, selectedTab);
        }

        const currentConfig = {
            selectedTab,
            dailyOption,
            daysInterval,
            weeklyOption,
            weeksInterval,
            selectedWeekdays,
            monthlyOption,
            monthlyDay,
            monthlyInterval1,
            monthlyWeekOccurrence,
            monthlyWeekday,
            monthlyInterval2,
        };

        if (onConfigChange) {
            onConfigChange(currentConfig);
        }

    },
        [
            selectedTab,
            startDate,
            endDate,
            dailyOption,
            daysInterval,
            weeksInterval,
            selectedWeekdays,
            monthlyOption,
            monthlyDay,
            monthlyInterval1,
            monthlyWeekOccurrence,
            monthlyWeekday,
            monthlyInterval2
    ]);

    return (
        <div className="mt-6">
            <h3 className="text-lg font-semibold mb-4">Recurring Pattern</h3>

            <div className="flex flex-col sm:flex-row rounded-lg overflow-hidden min-h-[200px]">

                {/* Left - Tabs */}
                <div className="sm:w-[20%] w-full border-b sm:border-b-0 sm:border-r border-[#D22779] p-4 space-y-4">
                    {tabs.map((tab) => (
                        <div key={tab} className="flex items-center space-x-3">
                            <input
                                type="radio"
                                name="recurring"
                                id={tab}
                                value={tab}
                                checked={selectedTab === tab}
                                onChange={() => setSelectedTab(tab)}
                                className="w-5 h-5 accent-[#D22779] focus:ring-2 focus:ring-[#D22779] rounded-full"
                            />
                            <label htmlFor={tab} className="text-sm font-medium text-gray-800">
                                {tab}
                            </label>
                        </div>
                    ))}
                </div>

                {/* Right - Tab Content */}
                <div className="sm:w-[80%] w-full p-4">
                    {selectedTab === 'Daily' && (
                        <DailyRecurringPattern
                            dailyOption={dailyOption}
                            setDailyOption={setDailyOption}
                            daysInterval={daysInterval}
                            setDaysInterval={setDaysInterval}
                            startDate={startDate}
                            endDate={endDate}
                        />
                    )}

                    {selectedTab === 'Weekly' && (
                        <WeeklyRecurringPattern
                            weeksInterval={weeksInterval}
                            setWeeksInterval={setWeeksInterval}
                            selectedWeekdays={selectedWeekdays}
                            toggleWeekday={toggleWeekday}
                            startDate={startDate}
                            endDate={endDate}
                        />
                    )}

                    {selectedTab === 'Monthly' && (
                        <MonthlyRecurringPattern
                            monthlyOption={monthlyOption}
                            setMonthlyOption={setMonthlyOption}
                            monthlyDay={monthlyDay}
                            setMonthlyDay={setMonthlyDay}
                            monthlyInterval1={monthlyInterval1}
                            setMonthlyInterval1={setMonthlyInterval1}
                            monthlyWeekOccurrence={monthlyWeekOccurrence}
                            setMonthlyWeekOccurrence={setMonthlyWeekOccurrence}
                            monthlyWeekday={monthlyWeekday}
                            setMonthlyWeekday={setMonthlyWeekday}
                            monthlyInterval2={monthlyInterval2}
                            setMonthlyInterval2={setMonthlyInterval2}
                            startDate={startDate}
                            endDate={endDate}
                        />
                    )}
                </div>

            </div>
        </div>
    );
};

export default RecurringPattern;
