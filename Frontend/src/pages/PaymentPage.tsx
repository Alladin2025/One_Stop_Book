import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

interface PaymentPageProps {
  amount?: number;
}

const PaymentPage: React.FC<PaymentPageProps> = ({ amount = 0 }) => {
  const navigate = useNavigate();
  const location = useLocation();
  
  // Get amount and payment type from location state if not passed as prop
  const finalAmount = location.state?.amount || amount;
  const paymentType = location.state?.type || 'booking';
  const bookingId = location.state?.bookingId;

  const [selectedBank, setSelectedBank] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [paymentAmount, setPaymentAmount] = useState<string>(finalAmount?.toString() || '');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const banks = [
    { code: 'BNB', name: 'BNB - Bank of Bhutan' },
    { code: 'BOB', name: 'BOB - Bank of Bhutan' },
    { code: 'DK', name: 'DK - Druk Karchin Bank' },
    { code: 'TB', name: 'TB - T Bank' },
  ];

  const validateForm = (): boolean => {
    const newErrors: { [key: string]: string } = {};

    if (!selectedBank) {
      newErrors.bank = 'Please select a bank';
    }

    if (!accountNumber.trim()) {
      newErrors.account = 'Please enter your account number';
    } else if (accountNumber.trim().length < 5) {
      newErrors.account = 'Account number must be at least 5 characters';
    }

    if (!paymentAmount) {
      newErrors.amount = 'Please enter payment amount';
    } else if (isNaN(Number(paymentAmount)) || Number(paymentAmount) <= 0) {
      newErrors.amount = 'Please enter a valid amount';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleConfirmPayment = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsProcessing(true);

    try {
      // Simulate API call to process payment
      // In a real application, you would call your payment gateway API here
      await new Promise(resolve => setTimeout(resolve, 2000));

      // If this is a cancellation penalty, also cancel the booking
      if (paymentType === 'cancellation_penalty' && bookingId) {
        // Call cancellation API
        const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8000'}/api/bookings/${bookingId}`, {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });

        if (!response.ok) {
          throw new Error('Failed to cancel booking');
        }
      }

      // Show success message and redirect
      alert(paymentType === 'cancellation_penalty' 
        ? 'Your booking has been cancelled and penalty payment processed successfully!' 
        : 'Payment successful!');
      navigate('/my-bookings', { state: { paymentSuccess: true } });
    } catch (error) {
      alert('Payment processing failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCancel = () => {
    if (window.confirm('Are you sure you want to cancel this payment?')) {
      navigate(-1);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-6 py-8 sm:px-8 text-center">
          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            One-Stop Book
          </h1>
          <p className="text-blue-100 text-sm mt-2">
            {paymentType === 'cancellation_penalty' 
              ? 'Cancellation Penalty Payment' 
              : 'Ground Booking Payment System'}
          </p>
        </div>

        {/* Form Content */}
        <form onSubmit={handleConfirmPayment} className="px-6 py-8 sm:px-8 space-y-6">
          {/* Cancellation Notice */}
          {paymentType === 'cancellation_penalty' && (
            <div className="bg-orange-50 border-l-4 border-orange-400 p-4 rounded">
              <div className="flex items-start gap-3">
                <svg
                  className="h-5 w-5 text-orange-600 flex-shrink-0 mt-0.5"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M12 8v4m0 4v.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
                <div>
                  <h4 className="text-sm font-semibold text-orange-800 mb-1">Cancellation Penalty</h4>
                  <p className="text-sm text-orange-700">
                    You are canceling a booking. A penalty of <strong>Nu. 500</strong> will be charged.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Select Bank */}
          <div>
            <label className="block text-sm font-semibold text-blue-600 mb-2">
              SELECT BANK
            </label>
            <select
              value={selectedBank}
              onChange={(e) => {
                setSelectedBank(e.target.value);
                setErrors({ ...errors, bank: '' });
              }}
              className={`w-full px-4 py-3 border-2 rounded-lg bg-gray-50 text-gray-700 font-medium focus:outline-none transition ${
                errors.bank
                  ? 'border-red-300 focus:border-red-500 focus:bg-red-50'
                  : 'border-gray-200 focus:border-blue-500 focus:bg-white'
              }`}
            >
              <option value="">-- Choose Your Bank --</option>
              {banks.map((bank) => (
                <option key={bank.code} value={bank.code}>
                  {bank.name}
                </option>
              ))}
            </select>
            {errors.bank && (
              <p className="text-red-500 text-xs mt-1">{errors.bank}</p>
            )}
          </div>

          {/* Account Number */}
          <div>
            <label className="block text-sm font-semibold text-blue-600 mb-2">
              ACCOUNT NUMBER
            </label>
            <input
              type="text"
              value={accountNumber}
              onChange={(e) => {
                setAccountNumber(e.target.value);
                setErrors({ ...errors, account: '' });
              }}
              placeholder="Enter your account number"
              className={`w-full px-4 py-3 border-2 rounded-lg bg-gray-50 text-gray-700 placeholder-gray-400 focus:outline-none transition ${
                errors.account
                  ? 'border-red-300 focus:border-red-500 focus:bg-red-50'
                  : 'border-gray-200 focus:border-blue-500 focus:bg-white'
              }`}
            />
            {errors.account && (
              <p className="text-red-500 text-xs mt-1">{errors.account}</p>
            )}
          </div>

          {/* Amount */}
          <div>
            <label className="block text-sm font-semibold text-blue-600 mb-2">
              AMOUNT (NU.)
            </label>
            <input
              type="number"
              value={paymentAmount}
              onChange={(e) => {
                setPaymentAmount(e.target.value);
                setErrors({ ...errors, amount: '' });
              }}
              placeholder="Enter amount in Ngultrum"
              step="0.01"
              min="0"
              className={`w-full px-4 py-3 border-2 rounded-lg bg-gray-50 text-gray-700 placeholder-gray-400 focus:outline-none transition ${
                errors.amount
                  ? 'border-red-300 focus:border-red-500 focus:bg-red-50'
                  : 'border-gray-200 focus:border-blue-500 focus:bg-white'
              }`}
            />
            {errors.amount && (
              <p className="text-red-500 text-xs mt-1">{errors.amount}</p>
            )}
          </div>

          {/* Buttons */}
          <div className="grid grid-cols-2 gap-4 pt-4">
            <button
              type="button"
              onClick={handleCancel}
              disabled={isProcessing}
              className="px-4 py-3 border-2 border-blue-500 text-blue-600 font-semibold rounded-full hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              CANCEL
            </button>
            <button
              type="submit"
              disabled={isProcessing}
              className="px-4 py-3 bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-600 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isProcessing ? (
                <>
                  <svg
                    className="animate-spin h-5 w-5"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Processing...
                </>
              ) : (
                'CONFIRM'
              )}
            </button>
          </div>
        </form>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 sm:px-8 border-t border-gray-200 text-center">
          <p className="text-xs text-gray-600">
            © 2026 One-Stop Book. Bank of Bhutan |{' '}
            <button 
              type="button"
              onClick={() => alert('Terms & Conditions')}
              className="text-blue-600 hover:underline cursor-pointer"
            >
              Terms & Conditions
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default PaymentPage;
