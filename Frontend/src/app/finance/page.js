'use client';

import React, { useState, useEffect } from 'react';
import { Calculator, Award, Calendar, HandCoins, ArrowRight, ShieldCheck, Mail } from 'lucide-react';
import LeadFormModal from '../../components/LeadFormModal';

export default function FinancePage() {
  const [loanAmount, setLoanAmount] = useState(600000); // 6 Lakhs default
  const [interestRate, setInterestRate] = useState(10.5); // 10.5% default
  const [tenure, setTenure] = useState(5); // 5 years default

  const [monthlyEmi, setMonthlyEmi] = useState(0);
  const [totalInterest, setTotalInterest] = useState(0);
  const [totalPayment, setTotalPayment] = useState(0);
  const [amortization, setAmortization] = useState([]);

  // Enquiry state
  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);

  useEffect(() => {
    // EMI Calculation
    const P = loanAmount;
    const r = interestRate / 12 / 100;
    const n = tenure * 12;

    const emiVal = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    const monthlyEmiVal = Math.round(emiVal);
    const totalPaymentVal = monthlyEmiVal * n;
    const totalInterestVal = totalPaymentVal - P;

    setMonthlyEmi(monthlyEmiVal);
    setTotalInterest(totalInterestVal);
    setTotalPayment(totalPaymentVal);

    // Amortization schedule (Year-wise)
    let balance = P;
    const schedule = [];
    const yearlyEmiSum = monthlyEmiVal * 12;

    for (let yr = 1; yr <= tenure; yr++) {
      let interestSum = 0;
      let principalSum = 0;

      for (let m = 1; m <= 12; m++) {
        const interest = balance * r;
        const principal = monthlyEmiVal - interest;
        interestSum += interest;
        principalSum += principal;
        balance -= principal;
      }

      schedule.push({
        year: yr,
        opening: Math.round(balance + principalSum),
        emiPaid: Math.round(yearlyEmiSum),
        interest: Math.round(interestSum),
        principal: Math.round(principalSum),
        closing: Math.round(Math.max(0, balance))
      });
    }

    setAmortization(schedule);
  }, [loanAmount, interestRate, tenure]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      
      {/* Header */}
      <div className="text-center max-w-xl mx-auto space-y-2">
        <span className="text-[10px] text-accent uppercase font-black tracking-widest block">Finance Schemes</span>
        <h1 className="text-3xl sm:text-4.5xl font-black text-gray-900 tracking-tight leading-none">Tractor Loan & EMI Tool</h1>
        <p className="text-xs text-gray-500 font-semibold leading-relaxed">
          Simulate payment schedules and apply for low-interest farming loans from top banks.
        </p>
      </div>

      {/* Calculator Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        
        {/* Sliders Input */}
        <div className="lg:col-span-7 bg-white border border-gray-150 rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col justify-between space-y-6">
          <div>
            <h3 className="font-extrabold text-gray-900 text-sm border-b border-gray-50 pb-2.5 uppercase tracking-wide">Configure Parameters</h3>
          </div>

          <div className="space-y-6">
            <div>
              <div className="flex justify-between text-xs font-bold text-gray-700 mb-1">
                <span>Requested Loan Amount (INR)</span>
                <span className="text-primary font-black">₹ {(loanAmount / 100000).toFixed(2)} Lakh</span>
              </div>
              <input
                type="range"
                min="100000"
                max="2500000"
                step="50000"
                value={loanAmount}
                onChange={(e) => setLoanAmount(Number(e.target.value))}
                className="w-full accent-primary cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold text-gray-700 mb-1">
                <span>Rate of Interest (p.a.)</span>
                <span className="text-primary font-black">{interestRate} %</span>
              </div>
              <input
                type="range"
                min="6"
                max="18"
                step="0.1"
                value={interestRate}
                onChange={(e) => setInterestRate(Number(e.target.value))}
                className="w-full accent-primary cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold text-gray-700 mb-1">
                <span>Tenure Duration (Years)</span>
                <span className="text-primary font-black">{tenure} Years</span>
              </div>
              <input
                type="range"
                min="1"
                max="7"
                step="1"
                value={tenure}
                onChange={(e) => setTenure(Number(e.target.value))}
                className="w-full accent-primary cursor-pointer"
              />
            </div>
          </div>

          <div className="bg-bg-custom border border-border-custom rounded-xl p-4 flex gap-3 text-xs font-semibold text-gray-650">
            <ShieldCheck className="w-6 h-6 text-primary flex-shrink-0" />
            <p className="leading-normal">
              Tie-ups with SBI, HDFC, Nabard schemes and leading co-operative rural banks offer low interest rates starting from 8.5% for qualified farmers.
            </p>
          </div>
        </div>

        {/* Results Card */}
        <div className="lg:col-span-5 bg-primary text-white p-6 sm:p-8 rounded-2xl border border-white/5 shadow-lg flex flex-col justify-between items-center text-center">
          <div className="my-auto space-y-5">
            <Calculator className="w-14 h-14 text-accent mx-auto" />
            
            <div>
              <span className="text-xs text-gray-200 uppercase font-black tracking-widest block leading-3">Monthly EMI Estimate</span>
              <p className="text-4.5xl sm:text-5xl font-black text-accent mt-1 tracking-tight leading-none">
                ₹ {monthlyEmi.toLocaleString('en-IN')}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs font-bold border-t border-b border-white/10 py-4 max-w-sm mx-auto">
              <div>
                <span className="text-gray-300 block">Total Interest</span>
                <span className="text-white text-sm font-black">₹ {Math.round(totalInterest).toLocaleString('en-IN')}</span>
              </div>
              <div>
                <span className="text-gray-300 block">Total Amount</span>
                <span className="text-white text-sm font-black">₹ {Math.round(totalPayment).toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => setIsEnquiryOpen(true)}
            className="bg-accent hover:bg-yellow-600 text-gray-900 font-extrabold px-8 py-3.5 rounded-full mt-6 shadow-md transition-colors w-full cursor-pointer flex items-center justify-center gap-1.5"
          >
            Apply for Agri Loan <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>

      {/* Amortization schedule Table */}
      <section className="bg-white border border-gray-150 rounded-2xl p-6 shadow-sm space-y-4 overflow-hidden">
        <div>
          <h3 className="font-extrabold text-gray-900 text-sm border-b border-gray-50 pb-2 uppercase tracking-wide">Yearly Amortization Schedule</h3>
          <p className="text-[10px] text-gray-400 font-bold uppercase mt-0.5">Yearly balance deductions</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-bold text-gray-700 min-w-[600px] border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-900 border-b border-gray-150 font-black">
                <th className="p-3">Year</th>
                <th className="p-3">Opening Balance</th>
                <th className="p-3">EMI Paid (Annual)</th>
                <th className="p-3">Interest Component</th>
                <th className="p-3">Principal Component</th>
                <th className="p-3">Closing Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {amortization.map((row) => (
                <tr key={row.year} className="hover:bg-gray-55">
                  <td className="p-3 text-primary font-black">Year {row.year}</td>
                  <td className="p-3">₹ {row.opening.toLocaleString('en-IN')}</td>
                  <td className="p-3 text-gray-950">₹ {row.emiPaid.toLocaleString('en-IN')}</td>
                  <td className="p-3 text-danger">₹ {row.interest.toLocaleString('en-IN')}</td>
                  <td className="p-3 text-success">₹ {row.principal.toLocaleString('en-IN')}</td>
                  <td className="p-3 font-extrabold text-gray-900">₹ {row.closing.toLocaleString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Finance Enquiry Modal */}
      <LeadFormModal
        isOpen={isEnquiryOpen}
        onClose={() => setIsEnquiryOpen(false)}
        enquiryType="Finance Enquiry"
        referenceItem={{ name: `Tractor Loan Scheme - ₹ ${(loanAmount/100000).toFixed(2)} L` }}
        referenceType="General"
      />

    </div>
  );
}
