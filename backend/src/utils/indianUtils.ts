/**
 * Indian Market Specific Utilities
 */

// Format currency in Indian Rupees
export const formatINR = (amount: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);
};

// Calculate GST (18% for online services in India)
export const calculateGST = (amount: number, rate: number = 18) => {
  const base = amount / (1 + rate / 100);
  const gst = amount - base;
  return {
    base: Math.round(base * 100) / 100,
    gst: Math.round(gst * 100) / 100,
    total: amount
  };
};

// Validate Indian phone number
export const validateIndianPhone = (phone: string): boolean => {
  return /^[6-9]\d{9}$/.test(phone);
};

// Generate unique ticket number
export const generateTicketNumber = (raffleId: string, index: number): string => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${raffleId.slice(-4).toUpperCase()}-${timestamp}-${random}-${String(index).padStart(3, '0')}`;
};

// Indian states where lotteries are legal
export const LOTTERY_LEGAL_STATES = [
  'Sikkim', 'Goa', 'Kerala', 'Punjab', 'Maharashtra', 'West Bengal'
];
