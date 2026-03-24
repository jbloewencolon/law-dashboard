import { useState, useMemo, useCallback } from 'react';
import { buildProfileFromScan, runApplicabilityEngine, getTier, getSeverity } from '../engines/applicability';
import { usePolicyData } from './usePolicyData';

const LAST_REQUIRED_STEP = 2; // 0-indexed: steps 0,1,2 required, step 3 optional
const TOTAL_STEPS = 4;

export function useQuickScan() {
  const { allPolicies } = usePolicyData();

  const [currentStep, setCurrentStep] = useState(0);
  const [scan, setScan] = useState({
    aiUse: [],      // Q1: How org uses AI
    states: [],     // Q2: Operating states
    aiTypes: [],    // Q3: AI system types
    dataTypes: [],  // Q4: Data types (optional)
  });

  // Toggle a multi-select value
  const toggleSelection = useCallback((field, value) => {
    setScan(prev => {
      const current = prev[field] || [];
      const next = current.includes(value)
        ? current.filter(v => v !== value)
        : [...current, value];
      return { ...prev, [field]: next };
    });
  }, []);

  // Set an entire field value
  const setField = useCallback((field, value) => {
    setScan(prev => ({ ...prev, [field]: value }));
  }, []);

  // Navigation
  const canProceed = useMemo(() => {
    switch (currentStep) {
      case 0: return scan.aiUse.length > 0;
      case 1: return scan.states.length > 0;
      case 2: return scan.aiTypes.length > 0;
      case 3: return true; // Optional step
      default: return false;
    }
  }, [currentStep, scan]);

  const nextStep = useCallback(() => {
    if (currentStep < TOTAL_STEPS - 1) {
      setCurrentStep(prev => prev + 1);
    }
  }, [currentStep]);

  const prevStep = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  }, [currentStep]);

  const goToStep = useCallback((step) => {
    if (step >= 0 && step < TOTAL_STEPS) {
      setCurrentStep(step);
    }
  }, []);

  // Derived state
  const profile = useMemo(() => buildProfileFromScan(scan), [scan]);

  const results = useMemo(() => {
    if (!allPolicies.length) return null;
    return runApplicabilityEngine(profile, allPolicies);
  }, [profile, allPolicies]);

  const tieredResults = useMemo(() => {
    if (!results?.applicable) return { priority: [], also: [], monitoring: [] };
    return getTier(results.applicable);
  }, [results]);

  const severity = useMemo(() => {
    if (!results) return { level: 'low', color: 'green', label: 'Low Exposure', description: '' };
    return getSeverity(results);
  }, [results]);

  const isComplete = currentStep >= LAST_REQUIRED_STEP && canProceed;
  const isLastRequired = currentStep === LAST_REQUIRED_STEP;
  const isOptionalStep = currentStep > LAST_REQUIRED_STEP;

  // Reset
  const reset = useCallback(() => {
    setCurrentStep(0);
    setScan({ aiUse: [], states: [], aiTypes: [], dataTypes: [] });
  }, []);

  return {
    // State
    currentStep,
    scan,
    profile,
    results,
    tieredResults,
    severity,

    // Navigation
    canProceed,
    nextStep,
    prevStep,
    goToStep,
    isComplete,
    isLastRequired,
    isOptionalStep,
    totalSteps: TOTAL_STEPS,
    lastRequiredStep: LAST_REQUIRED_STEP,

    // Actions
    toggleSelection,
    setField,
    reset,
  };
}
