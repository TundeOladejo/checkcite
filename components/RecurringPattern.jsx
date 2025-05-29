import React, { useState } from 'react';
import MonthlyRecurringPattern from './recurrence/MonthlyRecurringPattern';
import WeeklyRecurringPattern from './recurrence/WeeklyRecurringPattern';
import DailyRecurringPattern from './recurrence/DailyRecurringPattern';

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


    // const toggleWeekday = (day) => {
    //     setSelectedWeekdays((prev) =>
    //         prev.includes(day)
    //             ? prev.filter((d) => d !== day)
    //             : [...prev, day]
    //     );
    // };

    const toggleWeekday = (day) => {
        setSelectedWeekdays((prev) =>
            prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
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

                        <DailyRecurringPattern
                            dailyOption={dailyOption}
                            setDailyOption={setDailyOption}
                            daysInterval={daysInterval}
                            setDaysInterval={setDaysInterval}
                        />
                    )}

                    {/* {selectedTab === 'Weekly' && <div>Weekly options go here.</div>} */}

                    {selectedTab === 'Weekly' && (
                        <WeeklyRecurringPattern
                            weeksInterval={weeksInterval}
                            setWeeksInterval={setWeeksInterval}
                            selectedWeekdays={selectedWeekdays}
                            toggleWeekday={toggleWeekday}
                        />
                    )}

                    {/* {selectedTab === 'Monthly' && <div>Monthly options go here.</div>} */}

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
                        />
                    )}

                </div>
            </div>
        </div>
    );
};

export default RecurringPattern;
