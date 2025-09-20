import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Home, Thermometer, Waves, Lightbulb } from "lucide-react";

export default function ApplianceChart({ currentReading }) {
  const getApplianceData = () => {
    if (!currentReading) return [];
    
    return [
      { 
        name: 'Refrigerator', 
        consumption: currentReading.refrigerator || 0,
        icon: Home,
        color: '#3B82F6'
      },
      { 
        name: 'Air Conditioner', 
        consumption: currentReading.ac || 0,
        icon: Thermometer,
        color: '#10B981'
      },
      { 
        name: 'Washing Machine', 
        consumption: currentReading.washing_machine || 0,
        icon: Waves,
        color: '#8B5CF6'
      },
      { 
        name: 'Lighting', 
        consumption: currentReading.lighting || 0,
        icon: Lightbulb,
        color: '#F59E0B'
      }
    ];
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-4 rounded-lg shadow-lg border">
          <p className="font-semibold text-gray-800">{label}</p>
          <p className="text-sm text-gray-600">
            <span className="font-medium text-blue-600">
              {payload[0].value.toFixed(2)} kWh
            </span>
          </p>
          <p className="text-xs text-gray-500 mt-1">
            Current power consumption
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <Card className="border-0 shadow-xl">
      <CardHeader>
        <CardTitle className="text-xl font-bold flex items-center gap-2 text-gray-800">
          <Home className="w-6 h-6 text-blue-600" />
          Appliance-wise Power Consumption
        </CardTitle>
      </CardHeader>
      
      <CardContent>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={getApplianceData()}
              margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis 
                dataKey="name" 
                stroke="#6b7280"
                fontSize={12}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis 
                stroke="#6b7280"
                fontSize={12}
                label={{ value: 'Power (kWh)', angle: -90, position: 'insideLeft' }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar 
                dataKey="consumption" 
                radius={[4, 4, 0, 0]}
                fill="url(#gradient)"
              />
              <defs>
                <linearGradient id="gradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.8}/>
                  <stop offset="100%" stopColor="#3B82F6" stopOpacity={0.3}/>
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          {getApplianceData().map((appliance, index) => {
            const IconComponent = appliance.icon;
            return (
              <div key={appliance.name} className="bg-gray-50 rounded-lg p-3 text-center">
                <IconComponent className="w-6 h-6 mx-auto mb-2" style={{ color: appliance.color }} />
                <div className="text-xs text-gray-600 mb-1">{appliance.name}</div>
                <div className="text-sm font-bold">{appliance.consumption.toFixed(2)} kWh</div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}