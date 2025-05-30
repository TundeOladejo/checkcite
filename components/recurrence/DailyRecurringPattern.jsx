// components/recurrence/DailyRecurringPattern.jsx

import React from 'react';

const DailyRecurringPattern = ({
    dailyOption,
    setDailyOption,
    daysInterval,
    setDaysInterval,
    startDate = 'November 11, 2025',
    endDate = 'March 11, 2026'
}) => {
    const formatDateReadable = (dateStr) => {
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        return new Date(dateStr).toLocaleDateString('en-US', options);
    };

    return (
        <div className="space-y-6">
            {/* Every [n] day(s) */}
            <label className="flex items-center space-x-3">
                <input
                    type="radio"
                    name="dailyOption"
                    value="everyNDays"
                    checked={dailyOption === 'everyNDays'}
                    onChange={() => setDailyOption('everyNDays')}
                    className="accent-[#D22779] w-5 h-5"
                />
                <span className="text-sm text-gray-800 flex items-center">
                    Every
                    <input
                        type="number"
                        value={daysInterval}
                        onChange={(e) => setDaysInterval(e.target.value)}
                        min={1}
                        className="mx-2 w-12 h-8 border border-gray-300 rounded focus:ring-[#D22779] focus:border-[#D22779] text-center text-sm"
                    />
                    day(s)
                </span>
            </label>

            {/* Every Weekday only */}
            <label className="flex items-center space-x-3">
                <input
                    type="radio"
                    name="dailyOption"
                    value="weekdayOnly"
                    checked={dailyOption === 'weekdayOnly'}
                    onChange={() => setDailyOption('weekdayOnly')}
                    className="accent-[#D22779] w-5 h-5"
                />
                <span className="text-sm text-gray-800">Every Weekday</span>
            </label>

            {/* Info Box */}
            <div className="bg-gray-100 text-gray-800 text-sm px-4 py-3 sm:border-b-0 sm:border-l border-[#D22779]">
                {dailyOption === 'everyNDays' ? (
                    <>The inspection will occur every <strong>{daysInterval}</strong> day(s) starting from <strong>{formatDateReadable(startDate)}</strong> until <strong>{formatDateReadable(endDate)}</strong>.</>
                ) : (
                    <>The inspection will occur on <strong>weekdays</strong> starting from <strong>{formatDateReadable(startDate)}</strong> until <strong>{formatDateReadable(endDate)}</strong>.</>
                )}
            </div>

            {/* <div className="bg-gray-100 text-gray-800 text-sm px-4 py-3 sm:border-b-0 sm:border-l border-[#D22779]">
                {dailyOption === 'everyNDays' ? (
                    <>The inspection will occur every <strong>{daysInterval}</strong> day(s) starting from <strong>{startDate}</strong> until <strong>{endDate}</strong>.</>
                ) : (
                    <>The inspection will occur on <strong>weekdays</strong> starting from <strong>{startDate}</strong> until <strong>{endDate}</strong>.</>
                )}
            </div> */}
        </div>
    );
};

export default DailyRecurringPattern;
