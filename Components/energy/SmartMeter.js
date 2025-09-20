
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Zap, TrendingUp, Clock } from "lucide-react";
import { motion } from "framer-motion";

export default function SmartMeter({ currentReading, onReadingUpdate }) {
  const [isLive, setIsLive] = useState(true);
  
  useEffect(() => {
    if (!isLive) return;
    
    const interval = setInterval(() => {
      // Simulate live meter readings
      const baseConsumption = 2.5;
      const variation = (Math.random() - 0.5) * 0.8;
      const newReading = {
        timestamp: new Date().toISOString(),
        total_consumption: Math.max(0.1, baseConsumption + variation),
        refrigerator: Math.random() * 0.8 + 0.2,
        ac: Math.random() * 1.2 + 0.3,
        washing_machine: Math.random() * 0.5,
        lighting: Math.random() * 0.3 + 0.1,
        other: Math.random() * 0.4 + 0.1
      };
      onReadingUpdate(newReading);
    }, 60000); // Changed interval to 1 minute (60000ms)

    return () => clearInterval(interval);
  }, [isLive, onReadingUpdate]);

  return (
    <Card className="relative overflow-hidden border-0 shadow-xl bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 text-white">
      <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-blue-400/20 to-transparent rounded-full transform translate-x-16 -translate-y-16" />
      
      <CardHeader className="relative z-10 pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl font-bold flex items-center gap-2">
            <Zap className="w-6 h-6 text-yellow-400" />
            Smart Meter
          </CardTitle>
          <Badge 
            variant={isLive ? "default" : "secondary"}
            className={`${isLive ? 'bg-green-500 hover:bg-green-600' : 'bg-gray-500'} animate-pulse`}
          >
            <div className="w-2 h-2 rounded-full bg-white mr-2" />
            {isLive ? 'LIVE' : 'PAUSED'}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="relative z-10 space-y-6">
        <motion.div 
          key={currentReading?.timestamp}
          initial={{ scale: 0.95, opacity: 0.8 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          <div className="text-5xl font-bold mb-2 bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent">
            {currentReading?.total_consumption?.toFixed(2) || '0.00'}
          </div>
          <div className="text-blue-200 text-lg font-medium">kWh Current Usage</div>
        </motion.div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 text-center">
            <TrendingUp className="w-5 h-5 text-green-400 mx-auto mb-2" />
            <div className="text-sm text-blue-200">Peak Today</div>
            <div className="text-lg font-bold">4.2 kWh</div>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 text-center">
            <Clock className="w-5 h-5 text-blue-400 mx-auto mb-2" />
            <div className="text-sm text-blue-200">Last Updated</div>
            <div className="text-lg font-bold">
              {currentReading?.timestamp ? new Date(currentReading.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '--:--'}
            </div>
          </div>
        </div>

        <button
          onClick={() => setIsLive(!isLive)}
          className="w-full py-2 px-4 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-lg transition-all duration-300 font-medium"
        >
          {isLive ? 'Pause Simulation' : 'Start Simulation'}
        </button>
      </CardContent>
    </Card>
  );
}
