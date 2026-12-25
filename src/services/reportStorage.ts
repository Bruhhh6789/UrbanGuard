import { Directory, File, Paths } from 'expo-file-system';
import { InfrastructureReport } from '../types/disaster';

const STORAGE_DIR_NAME = 'urbanguard';
const REPORT_FILE_NAME = 'reports.json';

function getReportFile(): File {
  const dir = new Directory(Paths.document, STORAGE_DIR_NAME);
  if (!dir.exists) {
    dir.create({ intermediates: true });
  }
  return new File(dir, REPORT_FILE_NAME);
}

export async function saveReportsToLocal(
  reports: InfrastructureReport[]
): Promise<void> {
  const file = getReportFile();
  if (!file.exists) {
    file.create({ intermediates: true });
  }
  file.write(JSON.stringify(reports));
}

export async function loadReportsFromLocal(): Promise<InfrastructureReport[]> {
  const file = getReportFile();
  if (!file.exists) {
    return [];
  }

  const content = await file.text();
  if (!content.trim()) {
    return [];
  }

  const parsed: unknown = JSON.parse(content);
  return Array.isArray(parsed) ? (parsed as InfrastructureReport[]) : [];
}

export async function clearLocalReports(): Promise<void> {
  const file = getReportFile();
  if (file.exists) {
    file.delete();
  }
}