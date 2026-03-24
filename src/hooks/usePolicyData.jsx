import { createContext, useContext, useState, useEffect, useMemo } from 'react';
import snapshotData from '../data/snapshot.json';
import { normalizePolicies } from '../data/normalize';

const PolicyDataContext = createContext(null);

export function PolicyDataProvider({ children }) {
  const [loading, setLoading] = useState(true);
  const [rawData, setRawData] = useState(null);
  const [dataSource, setDataSource] = useState('snapshot');

  useEffect(() => {
    // Tier 1: Load from bundled snapshot
    try {
      if (snapshotData?.laws?.length) {
        setRawData(snapshotData);
        setDataSource('snapshot');
      }
    } catch (e) {
      console.warn('Snapshot load failed:', e);
    }
    setLoading(false);
  }, []);

  const allPolicies = useMemo(() => {
    if (!rawData?.laws) return [];
    return normalizePolicies(rawData.laws);
  }, [rawData]);

  const tags = useMemo(() => rawData?.tags || [], [rawData]);
  const entityTagMappings = useMemo(() => rawData?.entityTagMappings || [], [rawData]);
  const extractions = useMemo(() => rawData?.extractions || [], [rawData]);

  // State coverage analysis
  const stateCoverage = useMemo(() => {
    const coverage = {};
    for (const p of allPolicies) {
      if (p.stateCode) {
        coverage[p.stateCode] = (coverage[p.stateCode] || 0) + 1;
      }
    }
    return coverage;
  }, [allPolicies]);

  const value = {
    allPolicies,
    tags,
    entityTagMappings,
    extractions,
    loading,
    dataSource,
    stateCoverage,
    totalLaws: allPolicies.length,
  };

  return (
    <PolicyDataContext.Provider value={value}>
      {children}
    </PolicyDataContext.Provider>
  );
}

export function usePolicyData() {
  const context = useContext(PolicyDataContext);
  if (!context) {
    throw new Error('usePolicyData must be used within a PolicyDataProvider');
  }
  return context;
}
