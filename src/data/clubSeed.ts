import type {
  AchievementItem,
  ClubDatabase,
  ClubEvent,
  DivisionInfo,
  FleetMember,
  GalleryItem,
  ProjectItem,
  TimelineMilestone,
} from '../types/club';

export const CLUB_IMAGES = {
  ehpvcTrack: '/src/assets/images/ehpvc_bluestreak_track_1797676655365.jpg',
  iam3dDrone: '/src/assets/images/iam3d_blueprint_drone_1797676654874.jpg',
  xrcRover: '/src/assets/images/xrc_bluebird_rover_1797676656610.jpg',
  sdcMechanism: '/src/assets/images/sdc_mechanism_lab_1797676656931.jpg',
  innovisionFest: '/src/assets/images/innovision_tech_fest_1797676657597.jpg',
  workshopBuild: '/src/assets/images/team_workshop_build_1797676655261.jpg',
} as const;

export const DIVISIONS: DivisionInfo[] = [
  {
    id: 'bluestreak',
    name: 'Team BlueStreak',
    shortTag: 'EHPVC · ASME EFX',
    competitions: 'ASME EFX Human Powered Vehicle Challenge',
    summary:
      'Designs, welds, tests, and races aerodynamic recumbent human-powered vehicles combining tubular roll-cage safety, composite fairings, and efficient drivetrain gearing.',
    focusAreas: ['Aerodynamics', 'Roll-Cage FEA', 'Drivetrain', 'Vehicle Dynamics'],
    image: CLUB_IMAGES.ehpvcTrack,
    accentHex: '#1D7BE8',
    memberCount: 24,
  },
  {
    id: 'blueprint',
    name: 'Team BluePrint',
    shortTag: 'IAM3D · Additive',
    competitions: 'ASME Innovative Additive Manufacturing 3D',
    summary:
      'Engineered around topology optimization, lightweight lattice structures, and rapid multi-material printing to compete in ASME IAM3D unmanned aircraft and mechanical challenges.',
    focusAreas: ['Topology Optimization', 'DFAM', 'Flight Frames', 'Rapid Prototyping'],
    image: CLUB_IMAGES.iam3dDrone,
    accentHex: '#3B82F6',
    memberCount: 18,
  },
  {
    id: 'bluebird',
    name: 'Team BlueBird',
    shortTag: 'SDC & XRC · Robotics',
    competitions: 'Student Design Competition & eXtended Robotics Challenge',
    summary:
      'Builds autonomous field rovers, custom gearboxes, and electro-mechanical actuators. Gold winners at XRC and stepping into ASME SDC for our first competitive season.',
    focusAreas: ['Rocker-Bogie Chassis', 'Embedded Control', 'Mechanisms', 'Autonomous Nav'],
    image: CLUB_IMAGES.xrcRover,
    accentHex: '#D99B26',
    memberCount: 22,
  },
  {
    id: 'core',
    name: 'Core Team',
    shortTag: 'Executive Council',
    competitions: 'Section Governance, Sponsorships & Innovision',
    summary:
      'Steers operations across all three technical teams, coordinates fabrication schedules, manages club finances, and leads flagship events during NIT Rourkela Innovision.',
    focusAreas: ['Section Operations', 'Budget & Grants', 'Industry Outreach', 'Fest Direction'],
    image: CLUB_IMAGES.workshopBuild,
    accentHex: '#94A3B8',
    memberCount: 8,
  },
];

export const INITIAL_MEMBERS: FleetMember[] = [
  // Core Team (6 executive officers)
  {
    id: 'm-pres',
    name: 'Radha Choudhary',
    role: 'President',
    division: 'core',
    photo: 'src/assets/images/Radha_Choudhary_President_and_Bluebird_Vice_Captain_hrmucl.jpeg',
  },
  {
    id: 'm-vp',
    name: 'Ayush Barik',
    role: 'Vice President',
    division: 'core',
  },
  {
    id: 'm-treas',
    name: 'Aditya Padhi',
    role: 'Treasurer',
    division: 'core',
  },
  {
    id: 'm-sec',
    name: 'Subhakanta Sahoo',
    role: 'Secretary',
    division: 'core',
  },
  {
    id: 'm-tech',
    name: 'Ashirbad Roy',
    role: 'Mnagement Lead',
    division: 'core',
  },
  {
    id: 'm-outreach',
    name: 'Sahil Das',
    role: 'Creative Lead',
    division: 'core',
  },
  // Team BlueStreak (EHPVC) - 7 members
  {
    id: 'm-bs-1',
    name: 'Tirthankar Mishra',
    role: 'Captain',
    division: 'bluestreak',
  },
  {
    id: 'm-bs-1',
    name: 'Subhrajyoti Behera',
    role: 'Vice Captain',
    division: 'bluestreak',
  },
  {
    id: 'm-bs-2',
    name: 'Swagat Sibasish Mohanty',
    role: 'Chassis Lead',
    division: 'bluestreak',
  },
  {
    id: 'm-bs-3',
    name: 'Ayushman Senapati',
    role: 'Drivetrain Lead',
    division: 'bluestreak',
  },
  {
    id: 'm-bs-4',
    name: 'Aman Routray',
    role: 'Aero Dynamics Lead',
    division: 'bluestreak',
  },
  {
    id: 'm-bs-5',
    name: 'Gyandeep Nayak',
    role: 'Vehicle Dynamics Lead',
    division: 'bluestreak',
  },
  // Team BluePrint (IAM3D) - 6 members
  {
    id: 'm-bp-1',
    name: 'Santosh kumar Barik',
    role: 'Captain',
    division: 'blueprint',
  },
  {
    id: 'm-bp-2',
    name: 'Harshvardhan Rout',
    role: 'CAD Lead',
    division: 'blueprint',
  },
  {
    id: 'm-bp-3',
    name: 'Neha Kulkarni',
    role: 'Analysis Lead',
    division: 'blueprint',
  },
  {
    id: 'm-bp-4',
    name: 'Vivek Mishra',
    role: 'Aerodynamics Lead',
    division: 'blueprint',
  },
  {
    id: 'm-bp-5',
    name: 'Ishita Panda',
    role: 'Code Lead',
    division: 'blueprint',
  },
  {
    id: 'm-bp-6',
    name: 'Raghav Jena',
    role: 'Simulator Lead',
    division: 'blueprint',
  },
  // Team BlueBird (SDC & XRC) - 6 members
  {
    id: 'm-bb-1',
    name: 'Devansh Tripathy',
    role: 'Captain',
    division: 'bluebird',
  },
  {
    id: 'm-bb-2',
    name: 'Sneha Behera',
    role: 'CAD Lead',
    division: 'bluebird',
  },
  {
    id: 'm-bb-3',
    name: 'Omkar Das',
    role: 'Analysis Lead',
    division: 'bluebird',
  },
  {
    id: 'm-bb-4',
    name: 'Nikhil Rout',
    role: 'Code Lead',
    division: 'bluebird',
  },
  {
    id: 'm-bb-5',
    name: 'Priya Mohapatra',
    role: 'Aerodynamics & Enclosure Lead',
    division: 'bluebird',
  },
  {
    id: 'm-bb-6',
    name: 'Kunal Pradhan',
    role: 'Simulator Lead',
    division: 'bluebird',
  },
];

export const TIMELINE_MILESTONES: TimelineMilestone[] = [
  // Phase 1: 5 stops traversed by the 3D HPBV Tadpole Trike
  {
    id: 'tl-2020-a',
    year: 2020,
    label: 'EFX 2020',
    category: 'EFX',
    title: 'Digital Recumbent Blueprint',
    summary:
      'Built our baseline tadpole trike geometry in SolidWorks and ran full-chassis FEA safety checks remotely.',
    result: 'Validation pack approved',
    trackProgress: 0.05,
    vehicleMode: 'hpbv',
  },
  {
    id: 'tl-2021-a',
    year: 2021,
    label: 'EFX 2021',
    category: 'EFX',
    title: 'Tubular Blue Roll-Cage Revision',
    summary:
      'Redesigned the overhead trapezoid roll hoop in chromoly steel with reinforced rear diagonal struts.',
    result: '18% stiffness gain',
    trackProgress: 0.15,
    vehicleMode: 'hpbv',
  },
  {
    id: 'tl-2021-b',
    year: 2021,
    label: 'Bay 2021',
    category: 'Intra-Club',
    title: 'Welding & Drivetrain Bootcamp',
    summary:
      'Trained incoming sophomores on TIG welding jigs, chainline idler pulleys, and front disc brake mounts.',
    result: '40+ student builders',
    trackProgress: 0.25,
    vehicleMode: 'hpbv',
  },
  {
    id: 'tl-2022-a',
    year: 2022,
    label: 'EFX 2022',
    category: 'EFX',
    title: 'Workshop Rollout & Brake Trials',
    summary:
      'Returned to the campus track with dual-wheel front steering, LED headlamp mounts, and stopping tests.',
    result: 'First live track run',
    trackProgress: 0.35,
    vehicleMode: 'hpbv',
  },
  {
    id: 'tl-2023-a',
    year: 2023,
    label: 'Innovision 2023',
    category: 'Innovision',
    title: 'HPBV Showcase & EFX Push',
    summary:
      'Showcased the full recumbent chassis at Innovision before launching our fastest endurance sprint setup.',
    result: '350+ fest visitors',
    trackProgress: 0.45,
    vehicleMode: 'hpbv',
  },
  // Phase 2: Burst-apart morph into 4-rotor Quadcopter Drone for stops 6 to 10
  {
    id: 'tl-2023-b',
    year: 2023,
    label: 'IAM3D 2023',
    category: 'EFX',
    title: 'Team BluePrint Drone Kickoff',
    summary:
      'Expanded from ground trikes into aerial robotics, shifting to lightweight 4-rotor carbon airframes.',
    result: 'First hover test logged',
    trackProgress: 0.56,
    vehicleMode: 'drone',
  },
  {
    id: 'tl-2024-a',
    year: 2024,
    label: 'EFX 2024',
    category: 'EFX',
    title: 'Topology-Optimized Quad Frame',
    summary:
      '3D-printed lattice arms reduced airframe mass while surviving repeated drop and thrust bench loads.',
    result: '31% lighter airframe',
    trackProgress: 0.67,
    vehicleMode: 'drone',
  },
  {
    id: 'tl-2024-b',
    year: 2024,
    label: 'Innovision 2024',
    category: 'Innovision',
    title: 'Live Drone & Rover Arena',
    summary:
      'Ran obstacle flight trials and autonomous hardware showcases across the Student Activity Centre lawn.',
    result: 'Flagship fest crowd',
    trackProgress: 0.77,
    vehicleMode: 'drone',
  },
  {
    id: 'tl-2025-a',
    year: 2025,
    label: 'XRC 2025',
    category: 'National',
    title: 'Team BlueBird Captures Gold',
    summary:
      'Delivered resilient autonomy, custom enclosures, and clean mechanical execution to win Gold at XRC.',
    result: 'Gold Medal · XRC',
    trackProgress: 0.87,
    vehicleMode: 'drone',
  },
  {
    id: 'tl-2026-a',
    year: 2026,
    label: 'EFX & SDC 2026',
    category: 'EFX',
    title: 'Dual-Fleet Season & SDC Debut',
    summary:
      'Competing across HPBV, IAM3D quadcopters, XRC, and our maiden ASME Student Design Competition entry.',
    result: 'Active 2026 season',
    trackProgress: 0.96,
    vehicleMode: 'drone',
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'proj-ehpvc',
    title: 'BlueStreak EHPVC MK-IV',
    division: 'bluestreak',
    year: '2026',
    status: 'Track Testing',
    summary:
      'Full-fairing recumbent human-powered trike engineered for drag reduction, rapid corner stability, and repeatable endurance gearing.',
    specs: [
      { label: 'Frame', value: 'AISI 4130 Chromoly' },
      { label: 'Target Mass', value: '27.5 kg' },
      { label: 'Drivetrain', value: '11-Speed Internal Hub' },
    ],
    image: CLUB_IMAGES.ehpvcTrack,
  },
  {
    id: 'proj-iam3d',
    title: 'BluePrint Lattice Airframe',
    division: 'blueprint',
    year: '2026',
    status: 'Print Validation',
    summary:
      'Additive-manufactured multi-rotor structural core optimized for stiffness-to-weight ratio with snap-fit electronics mounts and zero secondary machining.',
    specs: [
      { label: 'Material', value: 'PA12 Carbon Composite' },
      { label: 'Mass Saving', value: '31% vs Solid Frame' },
      { label: 'Process', value: 'FDM & SLS Testing' },
    ],
    image: CLUB_IMAGES.iam3dDrone,
  },
  {
    id: 'proj-xrc',
    title: 'BlueBird Terra Rover',
    division: 'bluebird',
    year: '2025',
    status: 'Gold Winner',
    summary:
      'All-terrain autonomous competition rover built for XRC with independent rocker-bogie geometry, sealed compute enclosure, and modular payload deck.',
    specs: [
      { label: 'Suspension', value: 'Articulated Rocker-Bogie' },
      { label: 'Drive', value: 'High-Torque Tracked' },
      { label: 'Result', value: 'XRC Gold Medal' },
    ],
    image: CLUB_IMAGES.xrcRover,
  },
  {
    id: 'proj-sdc',
    title: 'BlueBird SDC Mechanism Rig',
    division: 'bluebird',
    year: '2026',
    status: 'First Season Build',
    summary:
      'Our maiden ASME Student Design Competition drivetrain platform combining CNC-machined spur gears, timing belt tensioners, and closed-loop stepper actuation.',
    specs: [
      { label: 'Gearing', value: 'Dual-Stage Aluminum Spur' },
      { label: 'Motors', value: 'Brushless + Encoders' },
      { label: 'Goal', value: '2026 SDC Debut' },
    ],
    image: CLUB_IMAGES.sdcMechanism,
  },
];

export const INITIAL_EVENTS: ClubEvent[] = [
  {
    id: 'ev-efx',
    title: 'ASME EFX India Preparation Camp',
    category: 'ASME EFX',
    date: 'February 2026',
    venue: 'SAC Fabrication Bay, NIT Rourkela',
    description:
      'Intensive technical scrutiny mockups, brake-test runs, pilot egress drills, and final design-report defense for BlueStreak, BluePrint, and BlueBird.',
    registrationOpen: true,
    registrationsCount: 48,
    image: CLUB_IMAGES.ehpvcTrack,
  },
  {
    id: 'ev-innovision',
    title: 'Innovision Mech-Arena & Drone Trial',
    category: 'Innovision',
    date: 'November 2026',
    venue: 'Student Activity Centre Lawn',
    description:
      'Flagship technical fest events hosted by ASME NIT Rourkela: obstacle rover runs, rapid CAD modeling sprints, and live prototype exhibitions.',
    registrationOpen: true,
    registrationsCount: 162,
    image: CLUB_IMAGES.innovisionFest,
  },
  {
    id: 'ev-intraclub',
    title: 'Intra-Club Gear & CAD Buildathon',
    category: 'Intra-Club',
    date: 'August 2026',
    venue: 'Mechanical Engineering Seminar Hall',
    description:
      'Hands-on orientation sprint where sophomores design interlocking gear assemblies, simulate stress paths, and fabricate working desk mechanisms.',
    registrationOpen: true,
    registrationsCount: 74,
    image: CLUB_IMAGES.sdcMechanism,
  },
];

export const INITIAL_ACHIEVEMENTS: AchievementItem[] = [
  {
    id: 'ach-1',
    year: 2025,
    event: 'XRC',
    team: 'bluebird',
    title: 'XRC Gold Medal Finish',
    outcome: 'Win',
    result: 'Gold Medal',
    note: 'Cleared terrain navigation and mechanical endurance tasks with zero enclosure ingress.',
  },
  {
    id: 'ach-2',
    year: 2024,
    event: 'ASME EFX · EHPVC',
    team: 'bluestreak',
    title: 'EHPVC Competition Victory Run',
    outcome: 'Win',
    result: 'Winner · EHPVC Track',
    note: 'Composite fairing upgrade and refined steering geometry unlocked top straight-line efficiency.',
  },
  {
    id: 'ach-3',
    year: 2024,
    event: 'ASME IAM3D',
    team: 'blueprint',
    title: 'IAM3D Additive Engineering Standout',
    outcome: 'Milestone',
    result: 'Finalist Build',
    note: 'Topology-optimized rotor hub passed full load verification on the second filament revision.',
  },
  {
    id: 'ach-4',
    year: 2026,
    event: 'ASME SDC',
    team: 'bluebird',
    title: 'Maiden Student Design Competition Entry',
    outcome: 'Debut',
    result: 'First-Time Entry',
    note: 'New cross-disciplinary squad building custom spur-gear drivetrain and control stack from scratch.',
  },
  {
    id: 'ach-5',
    year: 2023,
    event: 'ASME EFX · EHPVC',
    team: 'bluestreak',
    title: 'Chainline Tensioner Failure & Redesign',
    outcome: 'Lesson',
    result: 'Engineering Pivot',
    note: 'Dropped a chain mid-sprint under crosswind load. Rebuilt idler mounts with dual-shear steel brackets for 2024.',
  },
  {
    id: 'ach-6',
    year: 2022,
    event: 'ASME IAM3D',
    team: 'blueprint',
    title: 'Thin-Wall Print Delamination Test',
    outcome: 'Lesson',
    result: 'Process Fix',
    note: 'Early PLA prototype sheared during drop-test. Switched to annealed PA-CF walls and increased fillet radii.',
  },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-1',
    title: 'Dusk Endurance Calibration',
    round: 'Round 1 · Track Trial',
    year: 2026,
    category: 'EHPVC',
    caption: 'Team BlueStreak verifying cornering stability and aerodynamic fairing airflow at twilight.',
    image: CLUB_IMAGES.ehpvcTrack,
  },
  {
    id: 'gal-2',
    title: 'SLS Lattice Benchmark',
    round: 'Round 2 · Print Inspection',
    year: 2026,
    category: 'IAM3D',
    caption: 'Tolerance check on Team BluePrint additive-manufactured drone hub with digital calipers.',
    image: CLUB_IMAGES.iam3dDrone,
  },
  {
    id: 'gal-3',
    title: 'Laterite Terrain Run',
    round: 'Round 3 · Finals',
    year: 2025,
    category: 'SDC & XRC',
    caption: 'Team BlueBird rover traversing loose gravel during its Gold-winning XRC run.',
    image: CLUB_IMAGES.xrcRover,
  },
  {
    id: 'gal-4',
    title: 'Gearbox Assembly Bench',
    round: 'Round 1 · Bench Test',
    year: 2026,
    category: 'SDC & XRC',
    caption: 'CNC-machined aluminum spur gears and belt tension path for our first ASME SDC campaign.',
    image: CLUB_IMAGES.sdcMechanism,
  },
  {
    id: 'gal-5',
    title: 'Innovision Main Arena',
    round: 'Round 2 · Showcase',
    year: 2025,
    category: 'Innovision',
    caption: 'Packed engineering arena during ASME NIT Rourkela events at our annual technical festival.',
    image: CLUB_IMAGES.innovisionFest,
  },
  {
    id: 'gal-6',
    title: 'Roll-Cage Weld Review',
    round: 'Round 1 · Fabrication',
    year: 2025,
    category: 'Workshop',
    caption: 'Inspecting weld penetration and tube mitering tolerances inside the student fabrication bay.',
    image: CLUB_IMAGES.workshopBuild,
  },
];

export const INITIAL_CLUB_DB: ClubDatabase = {
  achievements: INITIAL_ACHIEVEMENTS,
  events: INITIAL_EVENTS,
  members: INITIAL_MEMBERS,
  applications: [],
};
