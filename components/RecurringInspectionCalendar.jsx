'use client';

import React, { useState, useEffect, useRef } from 'react';
import { cn } from "@/lib/utils";
import RecurringPattern from './RecurringPattern';
import { toast } from "sonner";
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import './custom-datepicker.css';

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


const RecurringInspectionCalendar = ({ onGenerateDates }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [selectedTab, setSelectedTab] = useState('Daily');
    const [generatedDates, setGeneratedDates] = useState([]);
    const todayString = formatDateForInput(new Date());
    const [isDateConfirmed, setIsDateConfirmed] = useState(false);
    const datepickerRef = useRef(null);
    const endDatePickerRef = useRef(null);
    const today = new Date();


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

    const handleSave = () => {
    if ((selectedTab === 'Weekly' || selectedTab === 'Monthly') && startDate === endDate) {
        toast.error(`${selectedTab} recurrence requires different start and end dates.`);
        return;
    }

    if (generatedDates.length === 0) {
        toast.error("No inspection dates generated. Please adjust the inputs.");
        return;
    }

    // Convert endDate to a formatted string (yyyy-mm-dd) if it's a Date object
    const formattedEndDate = endDate instanceof Date ? endDate.toISOString().split('T')[0] : endDate;

    console.log(generatedDates)

    // Add startDate, endDate, and selectedTab to each item in generatedDates
    const updatedGeneratedDates = generatedDates.map((date) => ({
        ...date,
        startDate,
        endDate: formattedEndDate, // use formatted endDate
        recurrenceType: selectedTab,
    }));
    onGenerateDates(updatedGeneratedDates);

    // Log the updated array
    console.log("Saved Recurring Dates with start, end, and recurrence type:", updatedGeneratedDates);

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
            <button type='button'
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
                // <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4 overflow-y-auto">

                    {/* <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-3xl"> */}
                    <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-3xl max-h-[90vh] overflow-y-auto">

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
                                <div className="relative w-full">
                                    <DatePicker
                                        ref={datepickerRef}
                                        selected={startDate}
                                        onChange={(date) => setStartDate(date)}
                                        minDate={new Date()}
                                        dateFormat="eee/yyyy/MM/dd"
                                        showMonthDropdown
                                        showYearDropdown
                                        dropdownMode="select"
                                        className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg pl-4 pr-10 py-2.5 w-full focus:ring-[#D22779] focus:border-[#D22779]"
                                        calendarClassName="custom-calendar"
                                    />
                                    <div
                                        className="absolute inset-y-0 right-3 flex items-center cursor-pointer"
                                        onClick={() => datepickerRef.current?.setFocus()}
                                    >
                                        <svg
                                            className="w-4 h-4 text-[#D22779]"
                                            aria-hidden="true"
                                            xmlns="http://www.w3.org/2000/svg"
                                            fill="currentColor"
                                            viewBox="0 0 20 20"
                                        >
                                            <path d="M20 4a2 2 0 0 0-2-2h-2V1a1 1 0 0 0-2 0v1h-3V1a1 1 0 0 0-2 0v1H6V1a1 1 0 0 0-2 0v1H2a2 2 0 0 0-2 2v2h20V4ZM0 18a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8H0v10Zm5-8h10a1 1 0 0 1 0 2H5a1 1 0 0 1 0-2Z" />
                                        </svg>
                                    </div>
                                </div>
                            </div>


                            {/* End Date */}
                            <div className="relative w-full">
                                <label htmlFor="datepicker-range-end" className="block text-sm mb-1 text-gray-700">
                                    End Date
                                </label>

                                <div className="relative w-full">
                                    <DatePicker
                                        id="datepicker-range-end"
                                        ref={endDatePickerRef}
                                        selected={endDate}
                                        onChange={(date) => setEndDate(date)}
                                        minDate={today}
                                        dateFormat="eee/yyyy/MM/dd"
                                        showMonthDropdown
                                        showYearDropdown
                                        dropdownMode="select"
                                        className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg pl-4 pr-10 py-2.5 w-full focus:ring-[#D22779] focus:border-[#D22779]"
                                        calendarClassName="custom-calendar"
                                    />

                                    {/* Calendar icon */}
                                    <div
                                        className="absolute inset-y-0 right-3 flex items-center cursor-pointer"
                                        onClick={() => endDatePickerRef.current?.setFocus()}
                                    >
                                        <svg
                                            className="w-4 h-4 text-[#D22779]"
                                            aria-hidden="true"
                                            xmlns="http://www.w3.org/2000/svg"
                                            fill="currentColor"
                                            viewBox="0 0 20 20"
                                        >
                                            <path d="M20 4a2 2 0 0 0-2-2h-2V1a1 1 0 0 0-2 0v1h-3V1a1 1 0 0 0-2 0v1H6V1a1 1 0 0 0-2 0v1H2a2 2 0 0 0-2 2v2h20V4ZM0 18a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8H0v10Zm5-8h10a1 1 0 0 1 0 2H5a1 1 0 0 1 0-2Z" />
                                        </svg>
                                    </div>
                                </div>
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
