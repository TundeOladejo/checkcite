import React, { useState, useEffect } from 'react';
import MonthlyRecurringPattern from './recurrence/MonthlyRecurringPattern';
import WeeklyRecurringPattern from './recurrence/WeeklyRecurringPattern';
import DailyRecurringPattern from './recurrence/DailyRecurringPattern';
import { toast } from "sonner";

const tabs = ['Daily', 'Weekly', 'Monthly'];

const RecurringPattern = ({ startDate, endDate }) => {
    const [selectedTab, setSelectedTab] = useState('Daily');
    const [dailyOption, setDailyOption] = useState('everyNDays');
    const [daysInterval, setDaysInterval] = useState(1);
    const [weeklyOption, setWeeklyOption] = useState('everyNWeeks');
    const [weeksInterval, setWeeksInterval] = useState(1);
    const [selectedWeekdays, setSelectedWeekdays] = useState([]);
    const [monthlyOption, setMonthlyOption] = useState('dayOfMonth');
    // const [monthlyDay, setMonthlyDay] = useState('1st');
    const [monthlyInterval1, setMonthlyInterval1] = useState(1);

    const [monthlyWeekOccurrence, setMonthlyWeekOccurrence] = useState('1st');
    const [monthlyWeekday, setMonthlyWeekday] = useState('Monday');
    const [monthlyInterval2, setMonthlyInterval2] = useState(1);
    const [monthlyDay, setMonthlyDay] = useState(1); // not "1st"


    const toggleWeekday = (day) => {
        setSelectedWeekdays((prev) =>
            prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
        );
    };

    const generateDailyInspectionDates = ({ startDate, endDate, daysInterval, dailyOption }) => {
        const result = [];
        const start = new Date(startDate);
        const end = new Date(endDate);
        let current = new Date(start);

        if (dailyOption === 'everyNDays') {
            while (current <= end) {
                result.push({
                    inspectionDay: current.toDateString(), // e.g. "Tue Aug 12 2025"
                    inspectionDate: current.toISOString().split('T')[0], // e.g. "2025-08-12"
                });
                current.setDate(current.getDate() + Number(daysInterval));
            }
        } else if (dailyOption === 'weekdayOnly') {
            while (current <= end) {
                const day = current.getDay(); // 0 (Sun) - 6 (Sat)
                if (day >= 1 && day <= 5) {
                    result.push({
                        inspectionDay: current.toDateString(),
                        inspectionDate: current.toISOString().split('T')[0],
                    });
                }
                current.setDate(current.getDate() + 1);
            }
        }

        return result;
    };

    const generateWeeklyInspectionDates = ({ startDate, endDate, weeksInterval, selectedWeekdays }) => {
        const result = [];
        const start = new Date(startDate);
        const end = new Date(endDate);
        let current = new Date(start);

        const dayNameToIndex = {
            Sunday: 0,
            Monday: 1,
            Tuesday: 2,
            Wednesday: 3,
            Thursday: 4,
            Friday: 5,
            Saturday: 6,
        };

        // Ensure weekdays are sorted by weekday index for consistency
        const selectedIndices = selectedWeekdays.map(day => dayNameToIndex[day]);

        while (current <= end) {
            const weekStart = new Date(current);

            for (let i = 0; i < 7; i++) {
                const day = new Date(weekStart);
                day.setDate(weekStart.getDate() + i);

                if (day > end) break;

                if (selectedIndices.includes(day.getDay())) {
                    result.push({
                        inspectionDay: day.toDateString(),
                        inspectionDate: day.toISOString().split('T')[0],
                    });
                }
            }

            // Move forward by N weeks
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
                        inspectionDate: date.toISOString().split('T')[0],
                    });
                }
            } else if (monthlyOption === 'weekdayOfMonth') {
                const weekdayIndex = weekdayMap[monthlyWeekday];
                const nthDate = getNthWeekday(year, month, weekdayIndex, monthlyWeekOccurrence);
                if (nthDate && nthDate >= start && nthDate <= end) {
                    result.push({
                        inspectionDay: nthDate.toDateString(),
                        inspectionDate: nthDate.toISOString().split('T')[0],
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
                            inspectionDate: date.toISOString().split('T')[0],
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
                            inspectionDate: nthDate.toISOString().split('T')[0],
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

        if (selectedTab === 'Daily' && startDate && endDate) {
            const result = generateDailyInspectionDates({
                startDate,
                endDate,
                daysInterval,
                dailyOption
            });

            result.forEach(({ inspectionDay, inspectionDate }) => {
                console.log(`inspectionDay: '${inspectionDay}', inspectionDate: '${inspectionDate}'`);
            });
        }

        if (selectedTab === 'Weekly' && startDate && endDate) {
            const result = generateWeeklyInspectionDates({
                startDate,
                endDate,
                weeksInterval,
                selectedWeekdays
            });

            result.forEach(({ inspectionDay, inspectionDate }) => {
                console.log(`inspectionDay: '${inspectionDay}', inspectionDate: '${inspectionDate}'`);
            });
        }

        if (selectedTab === 'Monthly' && startDate && endDate) {
            const result = generateMonthlyInspectionDates({
                startDate,
                endDate,
                monthlyOption,
                monthlyDay,
                monthlyInterval1,
                monthlyWeekOccurrence,
                monthlyWeekday,
                monthlyInterval2,
            });

            result.forEach(({ inspectionDay, inspectionDate }) => {
                console.log(`inspectionDay: '${inspectionDay}', inspectionDate: '${inspectionDate}'`);
            });
            if (result.length === 0) {
                toast.error("No monthly dates generated. Check logic or inputs.");
            }

        }

    },
        [
            selectedTab,
            startDate,
            endDate,
            daysInterval,
            dailyOption,
            weeksInterval,
            selectedWeekdays,
            monthlyOption,
            monthlyDay,
            monthlyInterval1,
            monthlyWeekOccurrence,
            monthlyWeekday,
            monthlyInterval2
        ]
        // [selectedTab, startDate, endDate, daysInterval, dailyOption, weeksInterval, selectedWeekdays]
    );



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
                                className="w-5 h-5 accent-[#D22779]  focus:ring-2 focus:ring-[#D22779] rounded-full"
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
