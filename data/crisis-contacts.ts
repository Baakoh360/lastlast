export type CrisisContactCategory =
  | 'emergency'
  | 'mental_health'
  | 'youth'
  | 'violence'
  | 'substance';

export interface CrisisContact {
  id: string;
  name: string;
  description: string;
  phone: string;
  phoneDisplay: string;
  category: CrisisContactCategory;
  available?: string;
  tollFree?: boolean;
}

export interface CrisisCountry {
  code: 'GH' | 'NG';
  name: string;
  flag: string;
  summary: string;
  contacts: CrisisContact[];
}

export const CRISIS_COUNTRIES: CrisisCountry[] = [
  {
    code: 'GH',
    name: 'Ghana',
    flag: '🇬🇭',
    summary: 'National emergency and mental health lines available across Ghana.',
    contacts: [
      {
        id: 'gh-112',
        name: 'National Emergency',
        description: 'Police, fire, ambulance & urgent medical emergencies',
        phone: '112',
        phoneDisplay: '112',
        category: 'emergency',
        available: '24/7',
        tollFree: true,
      },
      {
        id: 'gh-mha',
        name: 'Mental Health Authority',
        description: 'Crisis support for distress, anxiety & suicidal thoughts',
        phone: '0800678678',
        phoneDisplay: '0800 678 678',
        category: 'mental_health',
        available: '24/7',
        tollFree: true,
      },
      {
        id: 'gh-police',
        name: 'Ghana Police Service',
        description: 'Report crime or immediate safety threats',
        phone: '191',
        phoneDisplay: '191',
        category: 'emergency',
        available: '24/7',
      },
      {
        id: 'gh-ambulance',
        name: 'National Ambulance',
        description: 'Medical emergencies & accident response',
        phone: '193',
        phoneDisplay: '193',
        category: 'emergency',
        available: '24/7',
      },
      {
        id: 'gh-youth',
        name: 'Child & Youth Helpline',
        description: 'Support for children and adolescents in distress',
        phone: '+233303932545',
        phoneDisplay: '030 393 2545',
        category: 'youth',
        available: 'Daytime hours',
      },
      {
        id: 'gh-dovvsu',
        name: 'DOVVSU Hotline',
        description: 'Domestic violence & gender-based violence support',
        phone: '0800111222',
        phoneDisplay: '0800 111 222',
        category: 'violence',
        available: '24/7',
        tollFree: true,
      },
    ],
  },
  {
    code: 'NG',
    name: 'Nigeria',
    flag: '🇳🇬',
    summary: 'Toll-free national emergency and dedicated mental health helplines.',
    contacts: [
      {
        id: 'ng-112',
        name: 'National Emergency',
        description: 'All health emergencies & life-threatening situations',
        phone: '112',
        phoneDisplay: '112',
        category: 'emergency',
        available: '24/7',
        tollFree: true,
      },
      {
        id: 'ng-sww',
        name: 'She Writes Woman',
        description: 'Free mental health crisis line — talk to a counsellor',
        phone: '08008002000',
        phoneDisplay: '0800 800 2000',
        category: 'mental_health',
        available: '24/7',
        tollFree: true,
      },
      {
        id: 'ng-surpin',
        name: 'SURPIN Helpline',
        description: 'Suicide prevention & emotional crisis support',
        phone: '09080217555',
        phoneDisplay: '0908 021 7555',
        category: 'mental_health',
        available: '24/7',
      },
      {
        id: 'ng-lagos',
        name: 'Lagos Suicide Prevention',
        description: 'Crisis counselling for residents of Lagos State',
        phone: '08058820777',
        phoneDisplay: '0805 882 0777',
        category: 'mental_health',
        available: '24/7',
        tollFree: true,
      },
      {
        id: 'ng-police',
        name: 'Nigeria Police Emergency',
        description: 'Immediate danger, assault or security emergencies',
        phone: '199',
        phoneDisplay: '199',
        category: 'emergency',
        available: '24/7',
      },
      {
        id: 'ng-ndlea',
        name: 'NDLEA Counselling Line',
        description: 'Substance use support (English, Pidgin & local languages)',
        phone: '080010203040',
        phoneDisplay: '0800 1020 3040',
        category: 'substance',
        available: '24/7',
        tollFree: true,
      },
    ],
  },
];

export const CATEGORY_LABELS: Record<CrisisContactCategory, string> = {
  emergency: 'Emergency',
  mental_health: 'Mental health',
  youth: 'Youth & children',
  violence: 'Safety & violence',
  substance: 'Substance support',
};
