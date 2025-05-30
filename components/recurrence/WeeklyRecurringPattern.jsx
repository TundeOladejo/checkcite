// components/recurrence/WeeklyRecurringPattern.jsx

import React from 'react';

const WeeklyRecurringPattern = ({
    weeksInterval,
    setWeeksInterval,
    selectedWeekdays,
    toggleWeekday,
    startDate = 'November 11, 2025',
    endDate = 'March 11, 2026'
}) => {
    const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

    const formatDateReadable = (dateStr) => {
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        return new Date(dateStr).toLocaleDateString('en-US', options);
    };


    return (
        <div className="flex flex-col h-full">
            <div className="space-y-6 flex-grow">
                {/* Recur Every N Weeks */}
                <div>
                    <label className="flex items-center space-x-3">
                        <span className="text-sm text-gray-800 flex items-center">
                            Recur every
                            <input
                                type="number"
                                value={weeksInterval}
                                onChange={(e) => setWeeksInterval(e.target.value)}
                                min={1}
                                className="mx-2 w-12 h-8 border border-gray-300 rounded focus:ring-[#D22779] focus:border-[#D22779] text-center text-sm"
                            />
                            week(s)
                        </span>
                    </label>
                </div>

                {/* Weekday Selection */}
                <div>
                    <p className="text-sm font-medium text-gray-800 mb-2">Select weekdays:</p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-4 gap-2">
                        {weekdays.map((day) => (
                            <label key={day} className="flex items-center space-x-2">
                                <input
                                    type="checkbox"
                                    checked={selectedWeekdays.includes(day)}
                                    onChange={() => toggleWeekday(day)}
                                    className="accent-[#D22779] w-5 h-5"
                                />
                                <span className="text-sm text-gray-800">{day}</span>
                            </label>
                        ))}
                    </div>
                </div>
            </div>

            {/* Info Box */}
            <div className="bg-gray-100 mt-6 text-gray-800 text-sm px-4 py-3 sm:border-b-0 sm:border-l border-[#D22779]">
                The inspection will occur every <strong>{weeksInterval}</strong> week(s) on <strong>{selectedWeekdays.length > 0 ? selectedWeekdays.join(', ') : '...'}</strong> starting from <strong>{formatDateReadable(startDate)}</strong> until <strong>{formatDateReadable(endDate)}</strong>.
            </div>

        </div>
    );
};

export default WeeklyRecurringPattern;
