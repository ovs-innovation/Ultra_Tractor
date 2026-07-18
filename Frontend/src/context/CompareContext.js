'use client';

import React, { createContext, useState, useEffect, useContext } from 'react';

const CompareContext = createContext();

export const CompareProvider = ({ children }) => {
  const [compareList, setCompareList] = useState([]);

  // Load from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('compareList');
    if (stored) {
      try {
        setCompareList(JSON.parse(stored));
      } catch (e) {
        localStorage.removeItem('compareList');
      }
    }
  }, []);

  const addToCompare = (tractor) => {
    if (compareList.length >= 4) {
      alert('You can compare up to 4 tractors at a time.');
      return false;
    }
    
    // Check if already in list
    if (compareList.some(item => item._id === tractor._id)) {
      alert('Tractor already added to comparison.');
      return false;
    }

    const updated = [...compareList, tractor];
    setCompareList(updated);
    localStorage.setItem('compareList', JSON.stringify(updated));
    return true;
  };

  const removeFromCompare = (tractorId) => {
    const updated = compareList.filter(item => item._id !== tractorId);
    setCompareList(updated);
    localStorage.setItem('compareList', JSON.stringify(updated));
  };

  const clearCompare = () => {
    setCompareList([]);
    localStorage.removeItem('compareList');
  };

  return (
    <CompareContext.Provider value={{ compareList, addToCompare, removeFromCompare, clearCompare }}>
      {children}
    </CompareContext.Provider>
  );
};

export const useCompare = () => useContext(CompareContext);
export default CompareContext;
