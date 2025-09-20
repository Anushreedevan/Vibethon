
import React, { useState, useCallback, useEffect } from 'react';
import SmartMeter from '../components/energy/SmartMeter';
import BillCalculator from '../components/energy/BillCalculator';
import ApplianceChart from '../components/energy/ApplianceChart';
import MonthlyTrends from '../components/energy/MonthlyTrends';
import InsightsPanel from '../components/energy/InsightsPanel';
import Chatbot from '../components/energy/Chatbot';
import { EnergyReading } from '@/entities/EnergyReading';

export default function Dashboard() {
  const [allReadings, setAllReadings] = useState([]);
  const [currentReading, setCurrentReading] = useState(null);

  useEffect(() => {
    const loadInitialData = async () => {
      // Assuming EnergyReading.list returns an array of reading objects sorted by timestamp descending
      const initialData = await EnergyReading.list('-timestamp');
      setAllReadings(initialData);
      if (initialData.length > 0) {
        setCurrentReading(initialData[0]); // Set the most recent reading as current
      }
    };
    loadInitialData();
  }, []); // Run only once on component mount

  const handleReadingUpdate = useCallback((newReading) => {
    setAllReadings(prevReadings => [newReading, ...prevReadings]); // Add new reading to the beginning of the list
    setCurrentReading(newReading);
    // Optionally save new readings to the backend if not handled within SmartMeter
    // EnergyReading.create(newReading);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent mb-4">
            Energy Analyzer
          </h1>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Monitor your electricity consumption, optimize your bills, and get AI-powered insights for better energy efficiency
          </p>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Smart Meter */}
          <div className="lg:col-span-1">
            <SmartMeter 
              currentReading={currentReading} 
              onReadingUpdate={handleReadingUpdate}
            />
          </div>
          
          {/* Bill Calculator */}
          <div className="lg:col-span-1">
            <BillCalculator currentReading={currentReading} />
          </div>

          {/* Quick Stats */}
          <div className="lg:col-span-1">
            <div className="grid grid-cols-1 gap-4 h-full">
              <div className="bg-white rounded-xl shadow-lg p-6 border-0">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-800">Today's Peak</h3>
                  <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
                </div>
                <div className="text-3xl font-bold text-green-600 mb-2">4.2 kWh</div>
                <div className="text-sm text-gray-600">Occurred at 2:30 PM</div>
              </div>
              
              <div className="bg-white rounded-xl shadow-lg p-6 border-0">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Power Quality</h3>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Voltage</span>
                    <span className="font-semibold text-green-600">240V ✓</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Frequency</span>
                    <span className="font-semibold text-green-600">50Hz ✓</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Power Factor</span>
                    <span className="font-semibold text-yellow-600">0.85</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Appliance Chart */}
        <div className="mb-8">
          <ApplianceChart currentReading={currentReading} />
        </div>

        {/* Bottom Row */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          {/* Monthly Trends */}
          <div>
            <MonthlyTrends allReadings={allReadings} />
          </div>
          
          {/* AI Insights */}
          <div>
            <InsightsPanel allReadings={allReadings} />
          </div>
        </div>
      </div>

      {/* Floating Chatbot */}
      <Chatbot allReadings={allReadings} />
    </div>
  );
}
