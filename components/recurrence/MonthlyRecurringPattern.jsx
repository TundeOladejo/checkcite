// components/recurrence/MonthlyRecurringPattern.jsx

import React from 'react';

const MonthlyRecurringPattern = ({
    monthlyOption,
    setMonthlyOption,
    monthlyDay,
    setMonthlyDay,
    monthlyInterval1,
    setMonthlyInterval1,
    monthlyWeekOccurrence,
    setMonthlyWeekOccurrence,
    monthlyWeekday,
    setMonthlyWeekday,
    monthlyInterval2,
    setMonthlyInterval2,
    startDate,
    endDate
}) => {

    const formatDateReadable = (dateStr) => {
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        return new Date(dateStr).toLocaleDateString('en-US', options);
        
    };

    return (
        <div className="flex flex-col h-full space-y-6">
            {/* Option 1: Day of every X month(s) */}
            <label className="flex flex-wrap items-center gap-3 text-sm text-gray-800">
                <input
                    type="radio"
                    name="monthlyOption"
                    value="dayOfMonth"
                    checked={monthlyOption === 'dayOfMonth'}
                    onChange={() => setMonthlyOption('dayOfMonth')}
                    className="accent-[#D22779] w-5 h-5"
                />
                <select
                    value={monthlyDay}
                    onChange={(e) => setMonthlyDay(Number(e.target.value))}
                    className="border border-gray-300 rounded px-2 py-1 focus:ring-[#D22779] focus:border-[#D22779]"
                >
                    {Array.from({ length: 31 }, (_, i) => (
                        <option key={i + 1} value={i + 1}>
                            {i + 1}
                        </option>
                    ))}
                </select>
                <span>day of every</span>
                <input
                    type="number"
                    value={monthlyInterval1}
                    onChange={(e) => setMonthlyInterval1(e.target.value)}
                    min={1}
                    className="w-16 h-8 border border-gray-300 rounded text-center focus:ring-[#D22779] focus:border-[#D22779]"
                />
                <span>month(s)</span>
            </label>

            {/* Option 2: Nth Weekday of every X month(s) */}
            <label className="flex flex-wrap items-center gap-3 text-sm text-gray-800">
                <input
                    type="radio"
                    name="monthlyOption"
                    value="weekdayOfMonth"
                    checked={monthlyOption === 'weekdayOfMonth'}
                    onChange={() => setMonthlyOption('weekdayOfMonth')}
                    className="accent-[#D22779] w-5 h-5"
                />
                <select
                    value={monthlyWeekOccurrence}
                    onChange={(e) => setMonthlyWeekOccurrence(e.target.value)}
                    className="border border-gray-300 rounded px-2 py-1 focus:ring-[#D22779] focus:border-[#D22779]"
                >
                    {['1st', '2nd', '3rd', '4th', 'last'].map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                    ))}
                </select>

                <select
                    value={monthlyWeekday}
                    onChange={(e) => setMonthlyWeekday(e.target.value)}
                    className="border border-gray-300 rounded px-2 py-1 focus:ring-[#D22779] focus:border-[#D22779]"
                >
                    {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => (
                        <option key={day} value={day}>{day}</option>
                    ))}
                </select>

                <input
                    type="number"
                    value={monthlyInterval2}
                    onChange={(e) => setMonthlyInterval2(e.target.value)}
                    min={1}
                    className="w-16 h-8 border border-gray-300 rounded text-center focus:ring-[#D22779] focus:border-[#D22779]"
                />
                <span>of every</span>
                <span>{monthlyInterval2}</span>
                <span>month(s)</span>
            </label>

            {/* Info Box */}
            <div className="bg-gray-100 mt-auto text-gray-800 text-sm px-4 py-3 sm:border-b-0 sm:border-l border-[#D22779]">
                {monthlyOption === 'dayOfMonth' ? (
                    <>The inspection will occur on the <strong>{monthlyDay}</strong> day of every <strong>{monthlyInterval1}</strong> month(s) starting from <strong>{formatDateReadable(startDate)}</strong> until <strong>{formatDateReadable(endDate)}</strong>.</>
                ) : (
                    <>The inspection will occur on the <strong>{monthlyWeekOccurrence} {monthlyWeekday}</strong> of every <strong>{monthlyInterval2}</strong> month(s) starting from <strong>{formatDateReadable(startDate)}</strong> until <strong>{formatDateReadable(endDate)}</strong>.</>
                )}
            </div>
        </div>
    );
};

export default MonthlyRecurringPattern;
