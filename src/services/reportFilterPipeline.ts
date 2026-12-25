import { BehaviorSubject, combineLatest, debounceTime, distinctUntilChanged, map } from 'rxjs';
import { Coordinates, InfrastructureReport, ReportCategory } from '../types/disaster';
import { calculateHaversineDistanceKm } from '../utils/haversine';

export type CategoryFilter = ReportCategory | 'all';

export interface ReportFilterCriteria {
  query: string;
  category: CategoryFilter;
  maxDistanceKm: number | null;
  origin: Coordinates | null;
}

export class ReportFilterPipeline {
  private readonly reports$ = new BehaviorSubject<InfrastructureReport[]>([]);
  private readonly query$ = new BehaviorSubject<string>('');
  private readonly category$ = new BehaviorSubject<CategoryFilter>('all');
  private readonly maxDistanceKm$ = new BehaviorSubject<number | null>(null);
  private readonly origin$ = new BehaviorSubject<Coordinates | null>(null);

  readonly filteredReports$ = combineLatest([
    this.reports$,
    this.query$.pipe(
      map((q) => q.trim().toLowerCase()),
      debounceTime(250),
      distinctUntilChanged()
    ),
    this.category$.pipe(distinctUntilChanged()),
    this.maxDistanceKm$.pipe(distinctUntilChanged()),
    this.origin$,
  ]).pipe(
    map(([reports, query, category, maxDistanceKm, origin]) =>
      reports.filter((report) => {
        const matchesCategory = category === 'all' || report.category === category;
        if (!matchesCategory) return false;

        const matchesQuery =
          !query ||
          report.title.toLowerCase().includes(query) ||
          report.description.toLowerCase().includes(query);
        if (!matchesQuery) return false;

        if (maxDistanceKm !== null && origin) {
          const distance = calculateHaversineDistanceKm(origin, report.location);
          if (distance > maxDistanceKm) return false;
        }

        return true;
      })
    )
  );

  setReports(reports: InfrastructureReport[]): void {
    this.reports$.next(reports);
  }

  setQuery(query: string): void {
    this.query$.next(query);
  }

  setCategory(category: CategoryFilter): void {
    this.category$.next(category);
  }

  setMaxDistanceKm(km: number | null): void {
    this.maxDistanceKm$.next(km);
  }

  setOrigin(origin: Coordinates | null): void {
    this.origin$.next(origin);
  }

  dispose(): void {
    this.reports$.complete();
    this.query$.complete();
    this.category$.complete();
    this.maxDistanceKm$.complete();
    this.origin$.complete();
  }
}