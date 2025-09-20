
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, Calendar } from "lucide-react";
import { format, parseISO } from 'date-fns';

export default function MonthlyTrends({ allReadings }) {
  const [selectedYear, setSelectedYear] = useState(String(new Date().getFullYear()));
  const [monthlyData, setMonthlyData] = useState([]);

  const calculateIndianElectricityBillForUnits = (unitsConsumed) => {
    const slabs = [
      { min: 0, max: 100, rate: 3.10 },
      { min: 100, max: 300, rate: 4.50 },
      { min: 300, max: 500, rate: 6.20 },
      { min: 500, max: Infinity, rate: 7.80 }
    ];
    let totalBill = 0;
    let remainingUnits = unitsConsumed;
    for (const slab of slabs) {
      if (remainingUnits <= 0) break;
      const unitsInSlab = Math.min(remainingUnits, slab.max - slab.min);
      totalBill += unitsInSlab * slab.rate;
      remainingUnits -= unitsInSlab;
    }
    const fixedCharges = 150;
    const tax = totalBill * 0.05; // 5% tax
    return totalBill + fixedCharges + tax;
  };
  
  useEffect(() => {
    const processReadings = () => {
      if (!allReadings || allReadings.length === 0) {
        setMonthlyData(Array.from({ length: 12 }, (_, i) => ({
          month: format(new Date(2000, i, 1), 'MMM'), // Use a dummy date to get month name
          amount: 0,
          units: 0
        })));
        return;
      }

      const monthlyAggregates = allReadings.reduce((acc, reading) => {
        const readingDate = parseISO(reading.timestamp);
        const year = format(readingDate, 'yyyy');

        if (year === selectedYear) {
          const monthKey = format(readingDate, 'yyyy-MM');
          if (!acc[monthKey]) {
            acc[monthKey] = { totalUnitsSum: 0, count: 0 };
          }
          acc[monthKey].totalUnitsSum += reading.total_consumption;
          acc[monthKey].count++;
        }
        return acc;
      }, {});

      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const chartData = months.map((monthName, index) => {
        const monthKey = `${selectedYear}-${String(index + 1).padStart(2, '0')}`;
        const data = monthlyAggregates[monthKey];
        
        if (data && data.count > 0) {
          // Assuming total_consumption is an hourly reading
          const avgHourlyConsumption = data.totalUnitsSum / data.count;
          // Extrapolate to a full month (24 hours * 30 days)
          const estimatedMonthlyUnits = avgHourlyConsumption * 24 * 30;
          const billAmount = calculateIndianElectricityBillForUnits(estimatedMonthlyUnits);
          return {
            month: monthName,
            amount: billAmount,
            units: estimatedMonthlyUnits
          };
        }
        
        return { month: monthName, amount: 0, units: 0 };
      });
      
      setMonthlyData(chartData);
    };

    processReadings();
  }, [allReadings, selectedYear]);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-4 rounded-lg shadow-lg border">
          <p className="font-semibold text-gray-800">{label} {selectedYear}</p>
          <p className="text-sm text-blue-600">
            <span className="font-medium">₹{payload[0].value.toFixed(0)}</span>
          </p>
          <p className="text-xs text-gray-500">
            {payload[0].payload.units.toFixed(0)} units consumed
          </p>
        </div>
      );
    }
    return null;
  };

  const availableYears = Array.from(new Set(allReadings.map(r => format(parseISO(r.timestamp), 'yyyy'))))
    .sort((a, b) => parseInt(b) - parseInt(a)); // Sort in descending order
  
  return (
    <Card className="border-0 shadow-xl">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl font-bold flex items-center gap-2 text-gray-800">
            <TrendingUp className="w-6 h-6 text-indigo-600" />
            Monthly Billing Trends
          </CardTitle>
          <Select value={selectedYear} onValueChange={setSelectedYear}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {availableYears.length > 0 ? (
                availableYears.map(year => (
                  <SelectItem key={year} value={year}>{year}</SelectItem>
                ))
              ) : (
                <SelectItem value={String(new Date().getFullYear())} disabled>
                  No Data
                </SelectItem>
              )}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={monthlyData}
              margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis 
                dataKey="month" 
                stroke="#6b7280"
                fontSize={12}
              />
              <YAxis 
                stroke="#6b7280"
                fontSize={12}
                label={{ value: 'Amount (₹)', angle: -90, position: 'insideLeft' }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line 
                type="monotone" 
                dataKey="amount" 
                stroke="#6366F1" 
                strokeWidth={3}
                dot={{ fill: '#6366F1', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, fill: '#4F46E5' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="grid grid-cols-3 gap-4 mt-6 text-center">
          <div className="bg-indigo-50 rounded-lg p-4">
            <div className="text-2xl font-bold text-indigo-600">
              ₹{monthlyData.reduce((sum, month) => sum + month.amount, 0).toFixed(0)}
            </div>
            <div className="text-sm text-indigo-700 font-medium">Total {selectedYear}</div>
          </div>
          <div className="bg-green-50 rounded-lg p-4">
            <div className="text-2xl font-bold text-green-600">
              ₹{(monthlyData.filter(m => m.amount > 0).reduce((sum, month) => sum + month.amount, 0) / (monthlyData.filter(m => m.amount > 0).length || 1)).toFixed(0)}
            </div>
            <div className="text-sm text-green-700 font-medium">Avg Monthly</div>
          </div>
          <div className="bg-orange-50 rounded-lg p-4">
            <div className="text-2xl font-bold text-orange-600">
              {monthlyData.length > 0 && Math.max(...monthlyData.map(m => m.amount)) > 0
                ? `₹${Math.max(...monthlyData.map(m => m.amount)).toFixed(0)}`
                : '₹0'}
            </div>
            <div className="text-sm text-orange-700 font-medium">Peak Month</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
