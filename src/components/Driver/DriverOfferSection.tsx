import React, { useState } from 'react';
import { Euro, TrendingDown, TrendingUp } from 'lucide-react';

interface DriverOfferSectionProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

const DriverOfferSection: React.FC<DriverOfferSectionProps> = ({
  value,
  onChange,
  className = ''
}) => {
  const offerPrice = parseFloat(value) || 0;
  const platformFee = offerPrice * 0.20;
  const driverReceives = offerPrice - platformFee;
  const showCalculation = offerPrice > 0;

  return (
    <div className={`bg-white rounded-xl border border-gray-200 shadow-sm p-6 ${className}`}>
      <div className="space-y-4">
        <div>
          <label
            htmlFor="offer-price"
            className="block text-sm font-semibold text-gray-900 mb-2"
          >
            Your offer price (€) *
          </label>

          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Euro className="h-5 w-5 text-gray-400" />
            </div>
            <input
              id="offer-price"
              type="number"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              className="block w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg text-gray-900 text-lg font-medium placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              placeholder="0.00"
              step="0.01"
              min="0"
              required
            />
          </div>

          <p className="mt-2 text-sm text-gray-600 flex items-start">
            <span className="inline-block mt-0.5 mr-1.5 text-blue-600">ℹ️</span>
            <span>
              GetTransferOffer charges a <strong className="text-gray-900">20% platform fee</strong> from your offer price.
            </span>
          </p>
        </div>

        {showCalculation && (
          <div className="bg-gray-50 rounded-lg p-4 border border-gray-200 space-y-3 animate-fadeIn">
            <h4 className="text-xs font-semibold text-gray-700 uppercase tracking-wide mb-3">
              Earnings Breakdown
            </h4>

            <div className="flex items-center justify-between py-2 border-b border-gray-200">
              <div className="flex items-center space-x-2">
                <TrendingDown className="w-4 h-4 text-red-500" />
                <span className="text-sm text-gray-700">Platform fee (20%)</span>
              </div>
              <span className="text-sm font-semibold text-red-600">
                -€{platformFee.toFixed(2)}
              </span>
            </div>

            <div className="flex items-center justify-between py-2 bg-green-50 rounded-lg px-3 -mx-1">
              <div className="flex items-center space-x-2">
                <TrendingUp className="w-5 h-5 text-green-600" />
                <span className="text-base font-semibold text-gray-900">You will receive</span>
              </div>
              <span className="text-xl font-bold text-green-600">
                €{driverReceives.toFixed(2)}
              </span>
            </div>

            <div className="pt-2 text-xs text-gray-500 text-center">
              From your €{offerPrice.toFixed(2)} offer
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DriverOfferSection;
