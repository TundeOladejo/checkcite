'use client';

import React, { useState, useEffect } from 'react';
import { cn } from "@/lib/utils";
import RecurringPattern from './RecurringPattern';
import { toast } from "sonner";

const formatDateForInput = (date) => {
    return date.toISOString().split('T')[0]; // YYYY-MM-DD
};

// const formatDateDisplay = (dateString) => {
//     const options = { weekday: 'short', day: '2-digit', year: 'numeric' };
//     const date = new Date(dateString);
//     return date.toLocaleDateString('en-US', options).replace(',', '').replace(/\s/g, '/');
// };
const formatDateDisplay = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = String(date.getFullYear()).slice(-2); // Get last two digits
    return `${day}/${month}/${year}`;
};


const RecurringInspectionCalendar = ({ onSaveInspectionData }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [selectedTab, setSelectedTab] = useState('Daily');
    const [generatedDates, setGeneratedDates] = useState([]);
    const todayString = formatDateForInput(new Date());
    const [isDateConfirmed, setIsDateConfirmed] = useState(false);


    const [inspectionData, setInspectionData] = useState({
        inspectionDates: [],
        selectedTab: '',
        startDate: '',
        endDate: ''
    });

    useEffect(() => {
        const today = new Date();
        const formattedToday = formatDateForInput(today);
        setStartDate(formattedToday);
        setEndDate(formattedToday);
    }, []);

    const openModal = () => setIsModalOpen(true);
    const closeModal = () => setIsModalOpen(false);

    // Handle the Save action (you can expand this logic as per your needs)
    const handleSave = () => {
        if ((selectedTab === 'Weekly' || selectedTab === 'Monthly') && startDate === endDate) {
            toast.error(`${selectedTab} recurrence requires different start and end dates.`);
            return;
        }

        if (generatedDates.length === 0) {
            toast.error("No inspection dates generated. Please adjust the inputs.");
            return;
        }

        console.log("Saved Recurring Dates:", generatedDates);
        console.log("Start Date:", startDate);
        console.log("End Date:", endDate);
        console.log("Recurrence Type:", selectedTab);
        setIsDateConfirmed(true);
        setIsModalOpen(false); // Close modal
    };

    const handleCancel = () => {
        setStartDate('');
        setEndDate('');
        setIsModalOpen(false);
    };

    return (
        <div>
            <button
                onClick={openModal}
                className={cn("w-full justify-start text-left font-normal ml-2 text-sm px-2 h-12")}
            >
                {isDateConfirmed && startDate && endDate ? (
                    `${formatDateDisplay(startDate)} - ${formatDateDisplay(endDate)}`
                ) : (
                    'Pick a date'
                )}
            </button>


            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
                    <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-3xl">
                        {/* Header */}
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-semibold">Create Inspection Schedule</h2>
                            <button
                                onClick={closeModal}
                                className="text-gray-500 hover:text-gray-700 text-2xl leading-none"
                            >
                                <span className="flex items-center justify-center w-8 h-8 bg-gray-100 text-black rounded-full border">
                                    ×
                                </span>
                            </button>
                        </div>

                        {/* Date Range Picker */}
                        <div className="flex flex-col sm:flex-row sm:items-center gap-4 w-full">
                            {/* Start Date */}
                            <div className="relative w-full">
                                <label htmlFor="datepicker-range-start" className="block text-sm mb-1 text-gray-700">
                                    Start Date
                                </label>
                                <input

                                    type="date"
                                    id="datepicker-range-start"
                                    name="start"
                                    value={startDate}
                                    min={todayString} // ⬅ disable past dates
                                    onChange={(e) => setStartDate(e.target.value)}
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg pl-4 pr-10 py-2.5 w-full focus:ring-red-500 focus:border-red-500"
                                />
                            </div>

                            {/* End Date */}
                            <div className="relative w-full">
                                <label htmlFor="datepicker-range-end" className="block text-sm mb-1 text-gray-700">
                                    End Date
                                </label>
                                <input
                                    type="date"
                                    id="datepicker-range-end"
                                    name="end"
                                    value={endDate}
                                    min={todayString} // ⬅ disable past dates
                                    onChange={(e) => setEndDate(e.target.value)}
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg pl-4 pr-10 py-2.5 w-full focus:ring-blue-500 focus:border-blue-500"
                                />
                            </div>
                        </div>

                        {/* Recurring Pattern Component */}
                        <RecurringPattern
                            startDate={startDate}
                            endDate={endDate}
                            onGenerate={(dates, tab) => {
                                setGeneratedDates(dates);
                                setSelectedTab(tab);
                            }}
                        />

                        {/* Footer */}
                        <div className="mt-6 flex flex-col sm:flex-row sm:space-x-4 gap-4">
                            <button
                                onClick={handleCancel}
                                className="px-4 py-2 bg-[#D22779] bg-opacity-30 text-[#D22779] rounded hover:bg-[#D22779] hover:bg-opacity-40 w-full sm:w-1/2"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSave}
                                className="px-4 py-2 bg-[#D22779] text-white rounded hover:bg-[#D22779] w-full sm:w-1/2"
                            >
                                Save
                            </button>
                        </div>

                    </div>
                </div>
            )}
        </div>
    );
};

export default RecurringInspectionCalendar;
