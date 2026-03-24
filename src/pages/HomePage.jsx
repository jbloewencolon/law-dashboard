import { useState } from 'react';
import { usePolicyData } from '../hooks/usePolicyData';
import { useQuickScan } from '../hooks/useQuickScan';
import QuickScan from '../components/QuickScan';
import ResultsDashboard from '../components/ResultsDashboard';

export default function HomePage() {
  const { loading, totalLaws } = usePolicyData();
  const quickScan = useQuickScan();
  const [showResults, setShowResults] = useState(false);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4" />
          <p className="text-gray-500">Loading compliance data...</p>
        </div>
      </div>
    );
  }

  if (showResults && quickScan.results) {
    return (
      <ResultsDashboard
        results={quickScan.results}
        tieredResults={quickScan.tieredResults}
        severity={quickScan.severity}
        profile={quickScan.profile}
        onReset={() => {
          quickScan.reset();
          setShowResults(false);
        }}
      />
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {!quickScan.isComplete && quickScan.currentStep === 0 && (
        <div className="text-center mb-8 px-4">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">
            AI Compliance QuickScan
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Answer a few questions about your organization to discover which AI laws
            and regulations may apply to you.
          </p>
          {totalLaws > 0 && (
            <p className="text-sm text-gray-400 mt-2">
              Scanning against {totalLaws} laws and regulations
            </p>
          )}
        </div>
      )}

      <QuickScan
        quickScan={quickScan}
        onComplete={() => setShowResults(true)}
      />
    </div>
  );
}
