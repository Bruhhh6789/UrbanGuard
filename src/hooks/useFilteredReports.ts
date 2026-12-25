import { useEffect, useRef, useState } from 'react';
import { ReportFilterPipeline } from '../services/reportFilterPipeline';
import { useDisasterStore } from '../store/useDisasterStore';
import { InfrastructureReport } from '../types/disaster';

export function useFilteredReports(): InfrastructureReport[] {
  const reports = useDisasterStore((s) => s.reports);
  const searchQuery = useDisasterStore((s) => s.searchQuery);
  const selectedCategory = useDisasterStore((s) => s.selectedCategory);
  const maxDistanceKm = useDisasterStore((s) => s.maxDistanceKm);
  const currentLocation = useDisasterStore((s) => s.currentLocation);

  const pipelineRef = useRef<ReportFilterPipeline | null>(null);
  if (!pipelineRef.current) {
    pipelineRef.current = new ReportFilterPipeline();
  }

  const [filtered, setFiltered] = useState<InfrastructureReport[]>(reports);

  useEffect(() => {
    const sub = pipelineRef.current!.filteredReports$.subscribe(setFiltered);
    return () => sub.unsubscribe();
  }, []);

  useEffect(() => {
    pipelineRef.current?.setReports(reports);
  }, [reports]);

  useEffect(() => {
    pipelineRef.current?.setQuery(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    pipelineRef.current?.setCategory(selectedCategory);
  }, [selectedCategory]);

  useEffect(() => {
    pipelineRef.current?.setMaxDistanceKm(maxDistanceKm);
  }, [maxDistanceKm]);

  useEffect(() => {
    pipelineRef.current?.setOrigin(currentLocation);
  }, [currentLocation]);

  useEffect(() => {
    return () => {
      pipelineRef.current?.dispose();
      pipelineRef.current = null;
    };
  }, []);

  return filtered;
}