import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Brain, Lightbulb, Clock, TrendingDown, AlertTriangle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { subDays, format, isSameDay, parseISO } from 'date-fns';

// Gemini API key should be stored securely, e.g., in an .env file
const GEMINI_API_KEY = process.env.REACT_APP_GEMINI_API_KEY;

async function callGemini(prompt) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GEMINI_API_KEY}`;
  const body = {
    contents: [{ parts: [{ text: prompt }] }]
  };
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  const data = await response.json();
  // Gemini returns text in data.candidates[0].content.parts[0].text
  return data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
}

export default function InsightsPanel({ allReadings }) {
  const [insights, setInsights] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const generateInsights = useCallback(async () => {
    if (!allReadings || allReadings.length === 0) {
      setInsights([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    const yesterday = subDays(new Date(), 1);
    const yesterdayReadings = allReadings.filter(r => r.timestamp && isSameDay(parseISO(r.timestamp), yesterday));

    if (yesterdayReadings.length === 0) {
      setInsights([{ title: "Insufficient Data", description: "Not enough data from yesterday to generate insights. Please ensure there are readings for the previous day.", priority: "low", icon_type: "warning" }]);
      setIsLoading(false);
      return;
    }

    const dailyTotal = yesterdayReadings.reduce((sum, r) => sum + (r.total_consumption || 0), 0);
    const avgConsumption = dailyTotal / yesterdayReadings.length;

    const applianceTotals = yesterdayReadings.reduce((acc, r) => {
      acc.refrigerator += r.refrigerator || 0;
      acc.ac += r.ac || 0;
      acc.washing_machine += r.washing_machine || 0;
      acc.lighting += r.lighting || 0;
      return acc;
    }, { refrigerator: 0, ac: 0, washing_machine: 0, lighting: 0 });

    try {
      const prompt = `As an energy efficiency expert, analyze this Indian household's electricity consumption data from yesterday (${format(yesterday, 'MMMM do')}) and provide 3-4 personalized insights.

Data Summary:
- Average Consumption Per Reading (Yesterday): ${avgConsumption.toFixed(2)} kWh
- Total Daily Consumption (Yesterday): ${dailyTotal.toFixed(2)} kWh
- Appliance Usage (Total kWh for yesterday):
  - Refrigerator: ${applianceTotals.refrigerator.toFixed(2)} kWh
  - Air Conditioner: ${applianceTotals.ac.toFixed(2)} kWh
  - Washing Machine: ${applianceTotals.washing_machine.toFixed(2)} kWh
  - Lighting: ${applianceTotals.lighting.toFixed(2)} kWh

Focus on actionable recommendations based on this specific daily data. Provide cost-saving tips relevant to Indian tariffs, considering peak/off-peak hours if applicable.

Respond in the following JSON format:
{
  "insights": [
    {
      "title": "string",
      "description": "string",
      "priority": "high|medium|low",
      "potential_savings": "string (optional)",
      "icon_type": "efficiency|timing|usage|warning"
    }
  ]
}
`;

      const geminiText = await callGemini(prompt);

      // Try to extract JSON from Gemini's response
      let insightsArr = [];
      try {
        // Try to parse JSON block from Gemini's response
        const match = geminiText.match(/```json([\s\S]*?)```/);
        const jsonStr = match ? match[1] : geminiText;
        const parsed = JSON.parse(jsonStr);
        insightsArr = parsed.insights || [];
      } catch {
        // Fallback: treat as plain text
        insightsArr = [
          {
            title: "Gemini Insight",
            description: geminiText,
            priority: "medium",
            icon_type: "usage"
          }
        ];
      }
      setInsights(insightsArr);
    } catch (error) {
      console.error('Error generating insights:', error);
      setInsights([
        {
          title: "AC Usage Optimization",
          description: "Your AC consumes significant power. Try setting it to 24°C instead of lower temperatures during peak hours (6-10 PM) to save on higher tariff rates.",
          priority: "high",
          potential_savings: "₹300-500/month",
          icon_type: "timing"
        },
        {
          title: "Off-Peak Washing",
          description: "Schedule your washing machine to run during off-peak hours (11 PM - 6 AM) when electricity rates are lower.",
          priority: "medium",
          potential_savings: "₹150-200/month",
          icon_type: "timing"
        }
      ]);
    }
    setIsLoading(false);
  }, [allReadings]);

  useEffect(() => {
    generateInsights();
  }, [generateInsights]);

  const getIcon = (iconType) => {
    switch (iconType) {
      case 'efficiency': return TrendingDown;
      case 'timing': return Clock;
      case 'usage': return Lightbulb;
      case 'warning': return AlertTriangle;
      default: return Lightbulb;
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-blue-100 text-blue-800 border-blue-200';
    }
  };

  return (
    <Card className="border-0 shadow-xl">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl font-bold flex items-center gap-2 text-gray-800">
            <Brain className="w-6 h-6 text-purple-600" />
            AI Daily Insights
          </CardTitle>
          <button
            onClick={generateInsights}
            disabled={isLoading || !allReadings || allReadings.length === 0}
            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-300 text-white rounded-lg font-medium transition-colors duration-200"
          >
            {isLoading ? 'Analyzing...' : 'Refresh Insights'}
          </button>
        </div>
      </CardHeader>

      <CardContent>
        <AnimatePresence mode="wait">
          {isLoading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              {[1, 2, 3].map(i => (
                <div key={i} className="bg-gray-100 animate-pulse rounded-lg p-4 h-20" />
              ))}
            </motion.div>
          ) : (
            <motion.div
              key="insights"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              {insights.map((insight, index) => {
                const IconComponent = getIcon(insight.icon_type);
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-gradient-to-r from-white to-gray-50 border rounded-xl p-4 hover:shadow-md transition-shadow duration-200"
                  >
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-purple-100 rounded-lg">
                        <IconComponent className="w-5 h-5 text-purple-600" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-semibold text-gray-800">{insight.title}</h3>
                          <Badge className={getPriorityColor(insight.priority)}>
                            {insight.priority}
                          </Badge>
                        </div>
                        <p className="text-gray-600 text-sm mb-2">{insight.description}</p>
                        {insight.potential_savings && (
                          <div className="text-green-600 font-medium text-sm">
                            💰 Potential savings: {insight.potential_savings}
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}