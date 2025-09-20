import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { IndianRupee, Calculator, Lightbulb } from "lucide-react";
import { motion } from "framer-motion";

export default function BillCalculator({ currentReading }) {
  const calculateIndianElectricityBill = (unitsConsumed) => {
    // Indian electricity tariff slabs (Mumbai/Maharashtra example)
    const slabs = [
      { min: 0, max: 100, rate: 3.10 },
      { min: 100, max: 300, rate: 4.50 },
      { min: 300, max: 500, rate: 6.20 },
      { min: 500, max: Infinity, rate: 7.80 }
    ];
    
    let totalBill = 0;
    let remainingUnits = unitsConsumed * 24 * 30; // Convert kWh to monthly units
    
    for (const slab of slabs) {
      if (remainingUnits <= 0) break;
      
      const unitsInSlab = Math.min(remainingUnits, slab.max - slab.min);
      totalBill += unitsInSlab * slab.rate;
      remainingUnits -= unitsInSlab;
    }
    
    // Add fixed charges and taxes
    const fixedCharges = 150;
    const tax = totalBill * 0.05; // 5% tax
    
    return {
      energyCharges: totalBill,
      fixedCharges,
      tax,
      total: totalBill + fixedCharges + tax
    };
  };

  const billBreakdown = currentReading ? calculateIndianElectricityBill(currentReading.total_consumption) : null;

  return (
    <Card className="border-0 shadow-xl bg-gradient-to-br from-emerald-50 to-teal-50">
      <CardHeader>
        <CardTitle className="text-xl font-bold flex items-center gap-2 text-gray-800">
          <Calculator className="w-6 h-6 text-emerald-600" />
          Monthly Bill Estimate
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {billBreakdown ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-4"
          >
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 mb-2">
                <IndianRupee className="w-8 h-8 text-emerald-600" />
                <span className="text-4xl font-bold text-gray-800">
                  {billBreakdown.total.toFixed(0)}
                </span>
              </div>
              <div className="text-emerald-700 font-medium">Expected Monthly Bill</div>
            </div>

            <div className="bg-white rounded-xl p-4 space-y-3 shadow-sm">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Energy Charges</span>
                <span className="font-semibold">₹{billBreakdown.energyCharges.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Fixed Charges</span>
                <span className="font-semibold">₹{billBreakdown.fixedCharges.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Tax (5%)</span>
                <span className="font-semibold">₹{billBreakdown.tax.toFixed(2)}</span>
              </div>
              <hr className="border-gray-200" />
              <div className="flex justify-between items-center text-lg font-bold">
                <span>Total Amount</span>
                <span className="text-emerald-600">₹{billBreakdown.total.toFixed(2)}</span>
              </div>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 flex items-start gap-3">
              <Lightbulb className="w-5 h-5 text-amber-600 mt-0.5" />
              <div className="text-sm text-amber-800">
                <div className="font-medium mb-1">Billing Method</div>
                <div>Based on Indian electricity tariff slabs with progressive pricing structure</div>
              </div>
            </div>
          </motion.div>
        ) : (
          <div className="text-center text-gray-500 py-8">
            <Calculator className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <div>Waiting for meter readings...</div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}