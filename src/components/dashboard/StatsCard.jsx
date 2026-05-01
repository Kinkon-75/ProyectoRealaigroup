import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { motion } from 'framer-motion';

export default function StatsCard({ title, value, icon: Icon, trend, trendValue, color = 'slate' }) {
  const colorClasses = {
    slate: 'from-slate-700 to-slate-900'
  };

  const bgColorClasses = {
    slate: 'bg-slate-100'
  };

  const iconColorClasses = {
    slate: 'text-slate-800'
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
    >
      <Card className="overflow-hidden border-0 shadow-lg hover:shadow-xl transition-shadow">
        <CardContent className="p-0">
          <div className={`h-1 bg-gradient-to-r ${colorClasses[color]}`} />
          <div className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-600 mb-1">{title}</p>
                <h3 className="text-3xl font-bold text-slate-900">{value}</h3>
                {trend && (
                  <div className={`flex items-center gap-1 mt-2 text-sm ${
                    trend === 'up' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    <span>{trend === 'up' ? '↑' : '↓'}</span>
                    <span>{trendValue}</span>
                  </div>
                )}
              </div>
              <div className={`p-3 rounded-xl ${bgColorClasses[color]}`}>
                <Icon className={`w-6 h-6 ${iconColorClasses[color]}`} />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}