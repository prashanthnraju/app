import { Project, StatItem, FileSystemItem } from './types';

export const STATS_DATA: StatItem[] = [
  { value: '5', label: 'Active Projects' },
  { value: '8', label: 'System Categories' },
  { value: '24/7', label: 'Availability' },
  { value: '100%', label: 'Digital Access' },
];

export const PROJECTS_DATA: Project[] = [
  {
    id: 'rtps',
    name: 'Raichur Thermal Power Station',
    abbreviation: 'RTPS',
    capacity: '7x210 MW & 1x250 MW',
    description: 'Coal-based thermal power plant with comprehensive documentation system',
    stats: { drawings: 2847, systems: 8 },
    colorBorder: 'border-l-cyan-400',
  },
  {
    id: 'ytps',
    name: 'Yermarus Thermal Power Station',
    abbreviation: 'YTPS',
    capacity: '2x800 MW',
    description: 'Super critical thermal power station with advanced control systems',
    stats: { drawings: 1523, systems: 7 },
    colorBorder: 'border-l-fuchsia-300',
  },
  {
    id: 'btps',
    name: 'Bellary Thermal Power Station',
    abbreviation: 'BTPS',
    capacity: '2x500 MW & 1x700 MW',
    description: 'Super thermal power plant with modern infrastructure and technology',
    stats: { drawings: 1965, systems: 8 },
    colorBorder: 'border-l-orange-300',
  },
  {
    id: 'bwte',
    name: 'Bidadi Waste To Energy',
    abbreviation: 'BWTE',
    capacity: '11.5 MW',
    description: 'Innovative waste-to-energy facility converting municipal solid waste to power',
    stats: { drawings: 687, systems: 5 },
    colorBorder: 'border-l-green-300',
  },
  {
    id: 'yccp',
    name: 'Yelahanka Combined Cycle Plant',
    abbreviation: 'YCCP',
    capacity: '370.05 MW',
    description: 'State-of-the-art gas-based combined cycle power plant with high efficiency',
    stats: { drawings: 1234, systems: 6 },
    colorBorder: 'border-l-purple-300',
  },
];

// Helper to generate dates
const getDate = (daysAgo: number) => {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString();
};

export const MOCK_FILE_SYSTEM: FileSystemItem[] = [
  // Level 1: Projects (Folders)
  { id: '1', parentId: null, name: 'Raichur Thermal Power Station (RTPS)', type: 'folder', uploadDate: getDate(365), author: 'System Admin' },
  { id: '2', parentId: null, name: 'Yermarus Thermal Power Station (YTPS)', type: 'folder', uploadDate: getDate(200), author: 'System Admin' },
  { id: '3', parentId: null, name: 'Bellary Thermal Power Station (BTPS)', type: 'folder', uploadDate: getDate(150), author: 'System Admin' },
  { id: '4', parentId: null, name: 'Bidadi Waste To Energy (BWTE)', type: 'folder', uploadDate: getDate(100), author: 'System Admin' },
  
  // Level 2: RTPS Systems (Folders)
  { id: '11', parentId: '1', name: '01. Electrical Systems', type: 'folder', uploadDate: getDate(300), author: 'Rajesh K.' },
  { id: '12', parentId: '1', name: '02. Mechanical Systems', type: 'folder', uploadDate: getDate(300), author: 'Suresh M.' },
  { id: '13', parentId: '1', name: '03. Civil Works', type: 'folder', uploadDate: getDate(290), author: 'Anita P.' },
  { id: '14', parentId: '1', name: '04. Instrumentation', type: 'folder', uploadDate: getDate(280), author: 'Rajesh K.' },

  // Level 3: RTPS Electrical Files
  { id: '111', parentId: '11', name: 'Single Line Diagram - Unit 7.pdf', type: 'pdf', uploadDate: getDate(5), size: '2.4 MB', author: 'Vijay S.' },
  { id: '112', parentId: '11', name: 'Switchyard Layout.pdf', type: 'pdf', uploadDate: getDate(10), size: '4.1 MB', author: 'Vijay S.' },
  { id: '113', parentId: '11', name: 'Transformer Specifications.xlsx', type: 'xlsx', uploadDate: getDate(12), size: '45 KB', author: 'Deepa R.' },
  { id: '114', parentId: '11', name: 'Cable Schedule 2024.xlsx', type: 'xlsx', uploadDate: getDate(2), size: '1.2 MB', author: 'Deepa R.' },
  { id: '115', parentId: '11', name: 'Control Panel Schematics.pdf', type: 'pdf', uploadDate: getDate(15), size: '8.5 MB', author: 'Vijay S.' },
  { id: '116', parentId: '11', name: 'Protection Relay Settings.xlsx', type: 'xlsx', uploadDate: getDate(20), size: '120 KB', author: 'Deepa R.' },
  { id: '117', parentId: '11', name: 'Generator Circuit Breaker.pdf', type: 'pdf', uploadDate: getDate(22), size: '3.3 MB', author: 'Vijay S.' },
  { id: '118', parentId: '11', name: 'Motor Control Center 1.pdf', type: 'pdf', uploadDate: getDate(25), size: '1.8 MB', author: 'Vijay S.' },
  { id: '119', parentId: '11', name: 'Motor Control Center 2.pdf', type: 'pdf', uploadDate: getDate(25), size: '1.9 MB', author: 'Vijay S.' },
  { id: '120', parentId: '11', name: 'Lighting Layout - Turbine Hall.pdf', type: 'pdf', uploadDate: getDate(30), size: '5.2 MB', author: 'Anita P.' },
  { id: '121', parentId: '11', name: 'Earthing Grid Calculation.xlsx', type: 'xlsx', uploadDate: getDate(32), size: '85 KB', author: 'Rajesh K.' },
  { id: '122', parentId: '11', name: 'Battery Bank Maintenance Log.xlsx', type: 'xlsx', uploadDate: getDate(1), size: '30 KB', author: 'Maintenance Dept' },
  { id: '123', parentId: '11', name: 'Emergency Power Supply.pdf', type: 'pdf', uploadDate: getDate(40), size: '2.1 MB', author: 'Vijay S.' },
  { id: '124', parentId: '11', name: 'SCADA Architecture.pdf', type: 'pdf', uploadDate: getDate(45), size: '1.5 MB', author: 'IT Dept' },
  { id: '125', parentId: '11', name: 'Bus Duct Arrangement.pdf', type: 'pdf', uploadDate: getDate(48), size: '6.7 MB', author: 'Mechanical Dept' },

   // Level 3: RTPS Mechanical Files
  { id: '121', parentId: '12', name: 'Boiler General Arrangement.pdf', type: 'pdf', uploadDate: getDate(60), size: '12.4 MB', author: 'Suresh M.' },
  { id: '122', parentId: '12', name: 'Turbine Cross Section.pdf', type: 'pdf', uploadDate: getDate(62), size: '8.1 MB', author: 'Suresh M.' },
  { id: '123', parentId: '12', name: 'Cooling Water Piping.pdf', type: 'pdf', uploadDate: getDate(65), size: '5.5 MB', author: 'Civil Dept' },
  
  // Level 2: YTPS Systems
  { id: '21', parentId: '2', name: '01. Electrical Systems', type: 'folder', uploadDate: getDate(180), author: 'Rajesh K.' },
  { id: '22', parentId: '2', name: '02. Boiler Systems', type: 'folder', uploadDate: getDate(180), author: 'Suresh M.' },

  // Level 3: YTPS Electrical
  { id: '211', parentId: '21', name: 'YTPS Single Line Diagram.pdf', type: 'pdf', uploadDate: getDate(100), size: '3.1 MB', author: 'Vijay S.' },
  { id: '212', parentId: '21', name: 'YTPS Switchyard.pdf', type: 'pdf', uploadDate: getDate(105), size: '4.5 MB', author: 'Vijay S.' },
];