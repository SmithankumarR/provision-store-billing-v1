'use client';

import React from 'react';
import { X, Printer } from 'lucide-react';

export interface ReceiptItem {
  name: string;
  price: number;
  quantity: number;
  total: number;
}

export interface StoreInfo {
  name: string;
  subTitle?: string;
  address: string;
  phone?: string;
}

export interface ReceiptData {
  receiptNo: string;
  date: string;
  custName: string;
  custPhone: string;
  subtotal: number;
  discount: number;
  grandTotal: number;
  paymentMode: string;
  items: ReceiptItem[];
  store: StoreInfo;
}

interface ReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: ReceiptData | null;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({ isOpen, onClose, data }) => {
  if (!isOpen || !data) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Close Button Header */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-9 h-9 flex items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900 transition-colors no-print"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Paper Receipt Container (Thermal 80mm Print Area) */}
        <div id="paperReceipt" className="p-6 md:p-8 overflow-y-auto flex-1 text-slate-900 bg-white">
          
          {/* Store Name Header (Terracotta / Emerald Styling) */}
          <div className="text-center pb-4 border-b border-dashed border-slate-300">
            <h2 className="font-kannada font-bold text-xl md:text-2xl text-[#b45309] leading-tight">
              {data.store.name}
            </h2>
            {data.store.subTitle && (
              <p className="text-xs font-semibold text-slate-600 mt-1 uppercase tracking-wide">
                {data.store.subTitle}
              </p>
            )}
            <p className="text-xs text-slate-500 font-sans mt-1 max-w-[280px] mx-auto leading-relaxed">
              {data.store.address}
            </p>
          </div>

          {/* Receipt Metadata Row */}
          <div className="flex items-center justify-between text-xs font-mono font-medium text-slate-600 py-3 border-b border-dashed border-slate-300">
            <span>Receipt No: <strong className="text-slate-900">{data.receiptNo}</strong></span>
            <span>Date: {data.date}</span>
          </div>

          {/* Details Section */}
          <div className="py-3 text-xs space-y-1.5 border-b border-dashed border-slate-300">
            <div className="flex justify-between">
              <span className="text-slate-500 font-medium">Customer Name:</span>
              <span className="font-semibold text-slate-900">{data.custName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 font-medium">Phone:</span>
              <span className="font-semibold text-slate-900">{data.custPhone}</span>
            </div>
          </div>

          {/* Items Table */}
          <table className="w-full text-xs text-left mt-3 mb-4">
            <thead>
              <tr className="border-b border-slate-300 font-semibold text-slate-700">
                <th className="py-1.5">Item</th>
                <th className="py-1.5 text-center">Qty</th>
                <th className="py-1.5 text-right">Price</th>
                <th className="py-1.5 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-sans">
              {data.items.map((item, idx) => (
                <tr key={idx} className="text-slate-800">
                  <td className="py-2 pr-2 font-medium">{item.name}</td>
                  <td className="py-2 text-center font-mono">{item.quantity}</td>
                  <td className="py-2 text-right font-mono">₹{item.price.toFixed(2)}</td>
                  <td className="py-2 text-right font-mono font-semibold">₹{item.total.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Summary Breakdown */}
          <div className="pt-3 border-t border-dashed border-slate-300 text-xs space-y-2">
            <div className="flex justify-between items-center text-slate-600 font-medium">
              <span>Total Bill:</span>
              <span className="font-mono text-sm font-bold text-slate-900">₹{data.subtotal.toFixed(2)}</span>
            </div>

            {data.discount > 0 && (
              <div className="flex justify-between items-center text-red-600 font-medium">
                <span>Discount Applied:</span>
                <span className="font-mono">-₹{data.discount.toFixed(2)}</span>
              </div>
            )}

            <div className="flex justify-between items-center text-slate-900 pt-2 border-t border-slate-200 text-sm font-bold">
              <span>Balance Settled ({data.paymentMode}):</span>
              <span className="font-mono text-base text-emerald-700 font-extrabold">₹{data.grandTotal}</span>
            </div>
          </div>
        </div>

        {/* Action Buttons Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-3 no-print">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 px-4 rounded-xl text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 transition-colors"
          >
            Close
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="flex-1 py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-[#ea580c] hover:bg-[#c2410c] shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
          >
            <Printer className="w-4 h-4" />
            Print Receipt
          </button>
        </div>
      </div>
    </div>
  );
};
