export interface ProjectStats {
  drawings: number;
  systems: number;
}

export interface Project {
  id: string;
  name: string;
  abbreviation: string;
  capacity: string;
  description: string;
  stats: ProjectStats;
  colorBorder: string; // Tailwind class for border color
}

export interface StatItem {
  value: string;
  label: string;
}

export type FileType = 'folder' | 'pdf' | 'xlsx';

export interface FileSystemItem {
  id: string;
  parentId: string | null;
  name: string;
  type: FileType;
  uploadDate: string; // ISO string
  size?: string;
  author?: string;
}