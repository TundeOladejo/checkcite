import React, { useState } from 'react';

const tabs = ['Daily', 'Weekly', 'Monthly'];

const RecurringPattern = () => {
    const [selectedTab, setSelectedTab] = useState('Daily');
    const [dailyOption, setDailyOption] = useState('everyNDays'); // default selected
    const [daysInterval, setDaysInterval] = useState(1);
    const [weeklyOption, setWeeklyOption] = useState('everyNWeeks');
    const [weeksInterval, setWeeksInterval] = useState(1);
    const [selectedWeekdays, setSelectedWeekdays] = useState([]);
    const [monthlyOption, setMonthlyOption] = useState('dayOfMonth');
    const [monthlyDay, setMonthlyDay] = useState('1st');
    const [monthlyInterval1, setMonthlyInterval1] = useState(1);

    const [monthlyWeekOccurrence, setMonthlyWeekOccurrence] = useState('1st');
    const [monthlyWeekday, setMonthlyWeekday] = useState('Monday');
    const [monthlyInterval2, setMonthlyInterval2] = useState(1);


    const toggleWeekday = (day) => {
        setSelectedWeekdays((prev) =>
            prev.includes(day)
                ? prev.filter((d) => d !== day)
                : [...prev, day]
        );
    };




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
                                        className="mx-2 w-8 h-8 border border-gray-300 rounded focus:ring-[#D22779] focus:border-[#D22779] text-center text-sm"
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
                                The inspection will occur on the <strong>11th</strong> of each month starting from <strong>November 11, 2025</strong> until <strong>March 11, 2026</strong>.
                            </div>
                        </div>
                    )}


                    {/* {selectedTab === 'Weekly' && <div>Weekly options go here.</div>} */}

                    {selectedTab === 'Weekly' && (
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
                                                className="mx-2 w-8 h-8 border border-gray-300 rounded focus:ring-[#D22779] focus:border-[#D22779] text-center text-sm"
                                            />
                                            week(s)
                                        </span>
                                    </label>
                                </div>

                                {/* Weekday Selection */}
                                <div>
                                    <p className="text-sm font-medium text-gray-800 mb-2">Select weekdays:</p>
                                    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-4 gap-2">
                                        {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => (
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

                            {/* Info Box - aligned at bottom */}
                            <div className="bg-gray-100 mt-6 text-gray-800 text-sm px-4 py-3 sm:border-b-0 sm:border-l border-[#D22779]">
                                The inspection will occur every <strong>{weeksInterval}</strong> week(s) on <strong>{selectedWeekdays.join(', ') || '...'}</strong> starting from <strong>November 11, 2025</strong> until <strong>March 11, 2026</strong>.
                            </div>
                        </div>
                    )}


                    {/* {selectedTab === 'Monthly' && <div>Monthly options go here.</div>} */}

                    {selectedTab === 'Monthly' && (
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
                                    onChange={(e) => setMonthlyDay(e.target.value)}
                                    className="border border-gray-300 rounded px-2 py-1 focus:ring-[#D22779] focus:border-[#D22779]"
                                >
                                    {Array.from({ length: 31 }, (_, i) => `${i + 1}${['st', 'nd', 'rd'][((i + 1) % 10) - 1] || 'th'}`).map((day) => (
                                        <option key={day} value={day}>{day}</option>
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
                                    <>The inspection will occur on the <strong>{monthlyDay}</strong> day of every <strong>{monthlyInterval1}</strong> month(s) starting from <strong>November 11, 2025</strong> until <strong>March 11, 2026</strong>.</>
                                ) : (
                                    <>The inspection will occur on the <strong>{monthlyWeekOccurrence} {monthlyWeekday}</strong> of every <strong>{monthlyInterval2}</strong> month(s) starting from <strong>November 11, 2025</strong> until <strong>March 11, 2026</strong>.</>
                                )}
                            </div>
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
};

export default RecurringPattern;
