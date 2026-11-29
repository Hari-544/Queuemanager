/*
 * QueueManager - demo configuration (offices, services, scheduling rules).
 * Environment agnostic: safe to load in the browser (window.QE_CONFIG)
 * and in Node (module.exports) so the same rules drive the UI and tests.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; }
  root.QE_CONFIG = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var STORAGE_KEY = 'queueease.state.v1';
  var STORAGE_KEY_LEGACY = 'qe_bookings'; // pre-rewrite prototype key (migrated once)

  var STATUSES = ['Booked', 'Waiting', 'Serving', 'Completed', 'Cancelled', 'No-show'];

  /* Which statuses each status may move to (staff correction paths included). */
  var TRANSITIONS = {
    Booked: ['Waiting', 'Serving', 'Cancelled', 'No-show'],
    Waiting: ['Serving', 'Cancelled', 'No-show'],
    Serving: ['Completed', 'Cancelled', 'No-show', 'Waiting'],
    Completed: ['Waiting'],
    Cancelled: ['Waiting'],
    'No-show': ['Waiting']
  };

  var CHANNELS = ['appointment', 'walkin'];

  /* Weekday numbers: 0 = Sunday ... 6 = Saturday */
  var OFFICES = [
    {
      id: 'meeseva',
      prefix: 'A',
      name: { en: 'MeeSeva Centre', te: 'మీసేవా కేంద్రం' },
      typeLabel: { en: 'MeeSeva Centre', te: 'మీసేవా కేంద్రం' },
      emoji: '🏢',
      blurb: {
        en: 'Citizen service centre counter handling certificates, records and bill payments.',
        te: 'సర్టిఫికెట్లు, రికార్డులు, బిల్లు చెల్లింపులు వంటి పౌర సేవల కౌంటర్‌.'
      },
      avgServiceMinutes: 8,
      walkInEnabled: true,
      openDays: [1, 2, 3, 4, 5, 6],
      openTime: '10:00',
      closeTime: '17:00',
      lunchStart: '13:00',
      lunchEnd: '14:00'
    },
    {
      id: 'panchayat',
      prefix: 'B',
      name: { en: 'Gram Panchayat Office', te: 'గ్రామ పంచాయతీ కార్యాలయం' },
      typeLabel: { en: 'Gram Panchayat Office', te: 'గ్రామ పంచాయతీ కార్యాలయం' },
      emoji: '🌾',
      blurb: {
        en: 'Village level office for house tax, water connections and local grievances.',
        te: 'గృహ పన్ను, నీటి కనెక్షన్లు, స్థానిక సమస్యల కోసం గ్రామ స్థాయి కార్యాలయం.'
      },
      avgServiceMinutes: 10,
      walkInEnabled: true,
      openDays: [1, 2, 3, 4, 5, 6],
      openTime: '10:00',
      closeTime: '16:00',
      lunchStart: null,
      lunchEnd: null
    },
    {
      id: 'municipal',
      prefix: 'C',
      name: { en: 'Municipal Office', te: 'మున్సిపల్ కార్యాలయం' },
      typeLabel: { en: 'Municipal Office', te: 'మున్సిపల్ కార్యాలయం' },
      emoji: '🏛️',
      blurb: {
        en: 'Town office for property tax, trade licence and registrations.',
        te: 'ఆస్తి పన్ను, వ్యాపార లైసెన్స్, నమోదు కోసం పట్టణ కార్యాలయం.'
      },
      avgServiceMinutes: 12,
      walkInEnabled: true,
      openDays: [1, 2, 3, 4, 5],
      openTime: '10:00',
      closeTime: '17:00',
      lunchStart: '13:00',
      lunchEnd: '14:00'
    },
    {
      id: 'other',
      prefix: 'D',
      name: { en: 'Other Government Service Office', te: 'ఇతర ప్రభుత్వ సేవా కార్యాలయం' },
      typeLabel: { en: 'Other Government Service Office', te: 'ఇతర ప్రభుత్వ సేవా కార్యాలయం' },
      emoji: '📄',
      blurb: {
        en: 'Any other public counter: pensions, scholarships, electricity or revenue records.',
        te: 'ఇతర ఏ పబ్లిక్ కౌంటర్: పెన్షన్లు, స్కాలర్షిప్లు, విద్యుత్ లేదా రెవెన్యూ రికార్డులు.'
      },
      avgServiceMinutes: 10,
      walkInEnabled: true,
      openDays: [1, 2, 3, 4, 5, 6],
      openTime: '10:00',
      closeTime: '16:00',
      lunchStart: '13:00',
      lunchEnd: '13:30'
    }
  ];

  var SERVICES = [
    { id: 'meeseva-cert', officeId: 'meeseva', name: { en: 'Birth / death certificate copy', te: 'జనన / మరణ సర్టిఫికెట్ కాపీ' }, minutes: 6, fee: { en: 'Demo fee: free', te: 'డెమో రుసుము: ఉచితం' } },
    { id: 'meeseva-income', officeId: 'meeseva', name: { en: 'Income / community certificate application', te: 'ఆదాయ / సమాజ సర్టిఫికెట్ దరఖాస్తు' }, minutes: 10, fee: { en: 'Demo fee: free', te: 'డెమో రుసుము: ఉచితం' } },
    { id: 'meeseva-adangal', officeId: 'meeseva', name: { en: 'Land record (1B / adangal) copy', te: 'భూ రికార్డు (1B / అడాంగల్) కాపీ' }, minutes: 8, fee: { en: 'Demo fee: nominal', te: 'డెమో రుసుము: తక్కువ' } },
    { id: 'meeseva-ration', officeId: 'meeseva', name: { en: 'Ration card correction application', te: 'రేషన్ కార్డు సవరణ దరఖాస్తు' }, minutes: 12, fee: { en: 'Demo fee: free', te: 'డెమో రుసుము: ఉచితం' } },
    { id: 'meeseva-pension', officeId: 'meeseva', name: { en: 'Pension status enquiry', te: 'పెన్షన్ స్థితి విచారణ' }, minutes: 5, fee: { en: 'Demo fee: free', te: 'డెమో రుసుము: ఉచితం' } },
    { id: 'meeseva-bill', officeId: 'meeseva', name: { en: 'Utility bill payment', te: 'యుటిలిటీ బిల్లు చెల్లింపు' }, minutes: 4, fee: { en: 'Demo only - no real payment', te: 'డెమో మాత్రం - నిజమైన చెల్లింపు లేదు' } },

    { id: 'pan-house-tax', officeId: 'panchayat', name: { en: 'House tax receipt / payment', te: 'గృహ పన్ను రసీదు / చెల్లింపు' }, minutes: 8, fee: { en: 'Demo only - no real payment', te: 'డెమో మాత్రం - నిజమైన చెల్లింపు లేదు' } },
    { id: 'pan-water', officeId: 'panchayat', name: { en: 'Water connection application', te: 'నీటి కనెక్షన్ దరఖాస్తు' }, minutes: 15, fee: { en: 'Demo fee: free', te: 'డెమో రుసుము: ఉచితం' } },
    { id: 'pan-streetlight', officeId: 'panchayat', name: { en: 'Street light complaint', te: 'వీధి దీప ఫిర్యాదు' }, minutes: 6, fee: { en: 'Demo fee: free', te: 'డెమో రుసుము: ఉచితం' } },
    { id: 'pan-sanitation', officeId: 'panchayat', name: { en: 'Sanitation / soak pit request', te: 'పారిశుధ్య / సోక్ పిట్ అభ్యర్థన' }, minutes: 10, fee: { en: 'Demo fee: free', te: 'డెమో రుసుము: ఉచితం' } },
    { id: 'pan-nrega', officeId: 'panchayat', name: { en: 'MGNREGS job card status', te: 'మనరేగా జాబ్ కార్డ్ స్థితి' }, minutes: 9, fee: { en: 'Demo fee: free', te: 'డెమో రుసుము: ఉచితం' } },

    { id: 'mun-property-tax', officeId: 'municipal', name: { en: 'Property tax payment', te: 'ఆస్తి పన్ను చెల్లింపు' }, minutes: 12, fee: { en: 'Demo only - no real payment', te: 'డెమో మాత్రం - నిజమైన చెల్లింపు లేదు' } },
    { id: 'mun-trade', officeId: 'municipal', name: { en: 'Trade licence application', te: 'వ్యాపార లైసెన్స్ దరఖాస్తు' }, minutes: 15, fee: { en: 'Demo fee: free', te: 'డెమో రుసుము: ఉచితం' } },
    { id: 'mun-birth-reg', officeId: 'municipal', name: { en: 'Birth / death registration', te: 'జనన / మరణ నమోదు' }, minutes: 14, fee: { en: 'Demo fee: nominal', te: 'డెమో రుసుము: తక్కువ' } },
    { id: 'mun-waste', officeId: 'municipal', name: { en: 'Garbage collection complaint', te: 'చెత్త సేకరణ ఫిర్యాదు' }, minutes: 5, fee: { en: 'Demo fee: free', te: 'డెమో రుసుము: ఉచితం' } },
    { id: 'mun-water-tanker', officeId: 'municipal', name: { en: 'Water tanker request', te: 'నీటి ట్యాంకర్ అభ్యర్థన' }, minutes: 7, fee: { en: 'Demo fee: free', te: 'డెమో రుసుము: ఉచితం' } },

    { id: 'oth-pension', officeId: 'other', name: { en: 'Old age pension application', te: 'వృద్ధాప్య పెన్షన్ దరఖాస్తు' }, minutes: 14, fee: { en: 'Demo fee: free', te: 'డెమో రుసుము: ఉచితం' } },
    { id: 'oth-scholarship', officeId: 'other', name: { en: 'Scholarship application help', te: 'స్కాలర్షిప్ దరఖాస్తు సహాయం' }, minutes: 12, fee: { en: 'Demo fee: free', te: 'డెమో రుసుము: ఉచితం' } },
    { id: 'oth-voter', officeId: 'other', name: { en: 'Voter ID correction enquiry', te: 'ఓటర్ ID సవరణ విచారణ' }, minutes: 8, fee: { en: 'Demo fee: free', te: 'డెమో రుసుము: ఉచితం' } },
    { id: 'oth-land-dispute', officeId: 'other', name: { en: 'Survey number dispute query', te: 'సర్వే నంబర్ వివాద విచారణ' }, minutes: 18, fee: { en: 'Demo fee: free', te: 'డెమో రుసుము: ఉచితం' } },
    { id: 'oth-electricity', officeId: 'other', name: { en: 'Electricity service connection query', te: 'విద్యుత్ సర్వీస్ కనెక్షన్ విచారణ' }, minutes: 10, fee: { en: 'Demo fee: free', te: 'డెమో రుసుము: ఉచితం' } }
  ];

  // Informational checklist only. Actual requirements vary by service and office.
  var REQUIRED_DOCUMENTS = {
  'meeseva-cert': [
    {
      'en': "Application or booking reference, if already available",
      'te': "ఇప్పటికే ఉంటే దరఖాస్తు లేదా బుకింగ్ రిఫరెన్స్"
    },
    {
      'en': "Details of the birth or death record (name, date and place)",
      'te': "జనన లేదా మరణ రికార్డు వివరాలు (పేరు, తేదీ, స్థలం)"
    },
    {
      'en': "Proof of relationship if requesting the record for another person",
      'te': "మరొకరి రికార్డు కోరితే సంబంధానికి ఆధారం"
    }
  ],
  'meeseva-income': [
    {
      'en': "Completed application form or application reference",
      'te': "పూర్తి చేసిన దరఖాస్తు లేదా దరఖాస్తు రిఫరెన్స్"
    },
    {
      'en': "Current residence proof, as accepted by the office",
      'te': "కార్యాలయం ఆమోదించే ప్రస్తుత నివాస ధృవీకరణ"
    },
    {
      'en': "Income supporting documents relevant to your household",
      'te': "మీ కుటుంబానికి సంబంధించిన ఆదాయ ఆధార పత్రాలు"
    },
    {
      'en': "Community-related supporting record, if applying for a community certificate",
      'te': "కుల / సమాజ ధృవీకరణ పత్రం కోసం దరఖాస్తు చేస్తే సంబంధిత ఆధార పత్రం"
    }
  ],
  'meeseva-adangal': [
    {
      'en': "Survey number and village details",
      'te': "సర్వే నంబర్ మరియు గ్రామ వివరాలు"
    },
    {
      'en': "Existing land record, pattadar passbook or title document copy, if available",
      'te': "ఉంటే పాత భూ రికార్డు, పట్టాదారు పాస్‌బుక్ లేదా హక్కు పత్రం కాపీ"
    },
    {
      'en': "Previous application or record reference, if available",
      'te': "ఉంటే పాత దరఖాస్తు లేదా రికార్డు రిఫరెన్స్"
    }
  ],
  'meeseva-ration': [
    {
      'en': "Existing ration card copy or card details",
      'te': "ప్రస్తుత రేషన్ కార్డు కాపీ లేదా కార్డు వివరాలు"
    },
    {
      'en': "Details of the correction requested",
      'te': "చేయించాల్సిన సవరణ వివరాలు"
    },
    {
      'en': "Supporting proof for the requested change",
      'te': "కోరిన మార్పుకు సంబంధించిన ఆధార పత్రం"
    }
  ],
  'meeseva-pension': [
    {
      'en': "Pension ID or application acknowledgement, if available",
      'te': "ఉంటే పెన్షన్ ఐడి లేదా దరఖాస్తు రసీదు"
    },
    {
      'en': "Previous enquiry or grievance reference, if available",
      'te': "ఉంటే గత విచారణ లేదా ఫిర్యాదు రిఫరెన్స్"
    },
    {
      'en': "Recent payment record only if the enquiry concerns a missing payment",
      'te': "చెల్లింపు రాకపోవడం గురించి విచారణైతే మాత్రమే ఇటీవలి చెల్లింపు రికార్డు"
    }
  ],
  'meeseva-bill': [
    {
      'en': "Latest utility bill or consumer/service number",
      'te': "తాజా యుటిలిటీ బిల్లు లేదా వినియోగదారు / సర్వీస్ నంబర్"
    },
    {
      'en': "Payment method accepted by the counter",
      'te': "కౌంటర్ ఆమోదించే చెల్లింపు విధానం"
    }
  ],
  'pan-house-tax': [
    {
      'en': "House number or property assessment number",
      'te': "ఇంటి నంబర్ లేదా ఆస్తి అసెస్‌మెంట్ నంబర్"
    },
    {
      'en': "Previous tax receipt, if available",
      'te': "ఉంటే గత పన్ను రసీదు"
    },
    {
      'en': "Payment method accepted by the office",
      'te': "కార్యాలయం ఆమోదించే చెల్లింపు విధానం"
    }
  ],
  'pan-water': [
    {
      'en': "Completed water connection application",
      'te': "పూర్తి చేసిన నీటి కనెక్షన్ దరఖాస్తు"
    },
    {
      'en': "Property ownership or occupancy proof, as requested",
      'te': "కోరినట్లయితే ఆస్తి యాజమాన్య లేదా నివాస ఆధారం"
    },
    {
      'en': "Site address and location details",
      'te': "స్థల చిరునామా మరియు ప్రదేశ వివరాలు"
    }
  ],
  'pan-streetlight': [
    {
      'en': "Street name and nearby landmark",
      'te': "వీధి పేరు మరియు సమీప గుర్తింపు స్థలం"
    },
    {
      'en': "Electric pole number, if visible",
      'te': "కనిపిస్తే విద్యుత్ స్తంభం నంబర్"
    },
    {
      'en': "Photo of the issue, if available (optional)",
      'te': "ఉంటే సమస్యకు సంబంధించిన ఫోటో (ఐచ్ఛికం)"
    }
  ],
  'pan-sanitation': [
    {
      'en': "House address and nearby landmark",
      'te': "ఇంటి చిరునామా మరియు సమీప గుర్తింపు స్థలం"
    },
    {
      'en': "Brief description of the sanitation issue",
      'te': "పారిశుధ్య సమస్యకు సంబంధించిన సంక్షిప్త వివరణ"
    },
    {
      'en': "Earlier complaint reference, if available",
      'te': "ఉంటే గత ఫిర్యాదు రిఫరెన్స్"
    }
  ],
  'pan-nrega': [
    {
      'en': "MGNREGS job card, if available",
      'te': "ఉంటే మనరేగా జాబ్ కార్డు"
    },
    {
      'en': "Registration or application acknowledgement",
      'te': "నమోదు లేదా దరఖాస్తు రసీదు"
    },
    {
      'en': "Earlier enquiry reference, if available",
      'te': "ఉంటే గత విచారణ రిఫరెన్స్"
    }
  ],
  'mun-property-tax': [
    {
      'en': "Property assessment number or door number",
      'te': "ఆస్తి అసెస్‌మెంట్ నంబర్ లేదా ఇంటి నంబర్"
    },
    {
      'en': "Latest property tax receipt, if available",
      'te': "ఉంటే తాజా ఆస్తి పన్ను రసీదు"
    },
    {
      'en': "Payment method accepted by the counter",
      'te': "కౌంటర్ ఆమోదించే చెల్లింపు విధానం"
    }
  ],
  'mun-trade': [
    {
      'en': "Completed trade licence application",
      'te': "పూర్తి చేసిన ట్రేడ్ లైసెన్స్ దరఖాస్తు"
    },
    {
      'en': "Business and premises address details",
      'te': "వ్యాపారం మరియు ప్రాంగణ చిరునామా వివరాలు"
    },
    {
      'en': "Premises ownership or rental proof, as requested",
      'te': "కోరినట్లయితే ప్రాంగణ యాజమాన్య లేదా అద్దె ఆధారం"
    },
    {
      'en': "Other NOCs or permissions, if applicable to the business",
      'te': "వ్యాపారానికి వర్తిస్తే ఇతర అనుమతులు లేదా NOCలు"
    }
  ],
  'mun-birth-reg': [
    {
      'en': "Hospital or other event record, if available",
      'te': "ఉంటే ఆసుపత్రి లేదా ఇతర సంఘటన రికార్డు"
    },
    {
      'en': "Date and place of birth or death",
      'te': "జననం లేదా మరణం జరిగిన తేదీ మరియు స్థలం"
    },
    {
      'en': "Applicant relationship proof if applying on another person's behalf",
      'te': "మరొకరి తరఫున దరఖాస్తు చేస్తే దరఖాస్తుదారుడి సంబంధానికి ఆధారం"
    }
  ],
  'mun-waste': [
    {
      'en': "House address and nearby landmark",
      'te': "ఇంటి చిరునామా మరియు సమీప గుర్తింపు స్థలం"
    },
    {
      'en': "Type and location of the waste collection issue",
      'te': "చెత్త సేకరణ సమస్య రకం మరియు ప్రదేశం"
    },
    {
      'en': "Earlier complaint reference or photo, if available",
      'te': "ఉంటే గత ఫిర్యాదు రిఫరెన్స్ లేదా ఫోటో"
    }
  ],
  'mun-water-tanker': [
    {
      'en': "Service address and nearby landmark",
      'te': "సేవ అందించాల్సిన చిరునామా మరియు సమీప గుర్తింపు స్థలం"
    },
    {
      'en': "Requested date and brief reason for the request",
      'te': "కోరిన తేదీ మరియు అభ్యర్థనకు సంక్షిప్త కారణం"
    },
    {
      'en': "Earlier request reference, if available",
      'te': "ఉంటే గత అభ్యర్థన రిఫరెన్స్"
    }
  ],
  'oth-pension': [
    {
      'en': "Completed pension application or acknowledgement",
      'te': "పూర్తి చేసిన పెన్షన్ దరఖాస్తు లేదా రసీదు"
    },
    {
      'en': "Age and residence supporting documents, as required by the scheme",
      'te': "పథకం ప్రకారం అవసరమైన వయస్సు మరియు నివాస ఆధార పత్రాలు"
    },
    {
      'en': "Income or eligibility documents required by the applicable scheme",
      'te': "వర్తించే పథకం కోరే ఆదాయ లేదా అర్హత పత్రాలు"
    },
    {
      'en': "Bank details only if the office asks for them in person",
      'te': "కార్యాలయం ప్రత్యక్షంగా కోరినప్పుడు మాత్రమే బ్యాంకు వివరాలు"
    }
  ],
  'oth-scholarship': [
    {
      'en': "Student application or registration acknowledgement",
      'te': "విద్యార్థి దరఖాస్తు లేదా రిజిస్ట్రేషన్ రసీదు"
    },
    {
      'en': "Current institution ID or enrolment proof",
      'te': "ప్రస్తుత విద్యాసంస్థ ఐడి లేదా ప్రవేశ ఆధారం"
    },
    {
      'en': "Latest marks memo or academic record",
      'te': "తాజా మార్కుల మెమో లేదా విద్యా రికార్డు"
    },
    {
      'en': "Income or community certificate only when required by the scheme",
      'te': "పథకం కోరినప్పుడు మాత్రమే ఆదాయ లేదా కుల ధృవీకరణ పత్రం"
    }
  ],
  'oth-voter': [
    {
      'en': "Existing voter ID card, if available",
      'te': "ఉంటే ప్రస్తుత ఓటరు ఐడి కార్డు"
    },
    {
      'en': "Details of the correction requested",
      'te': "చేయించాల్సిన సవరణ వివరాలు"
    },
    {
      'en': "Supporting address, age or name proof relevant to the correction",
      'te': "సవరణకు సంబంధించిన చిరునామా, వయస్సు లేదా పేరు ఆధార పత్రం"
    }
  ],
  'oth-land-dispute': [
    {
      'en': "Survey number, village and land location details",
      'te': "సర్వే నంబర్, గ్రామం మరియు భూమి ప్రదేశ వివరాలు"
    },
    {
      'en': "Copies of available land records or title documents",
      'te': "అందుబాటులో ఉన్న భూ రికార్డులు లేదా హక్కు పత్రాల కాపీలు"
    },
    {
      'en': "Earlier petition, notice or case reference, if available",
      'te': "ఉంటే గత వినతి, నోటీసు లేదా కేసు రిఫరెన్స్"
    }
  ],
  'oth-electricity': [
    {
      'en': "Latest electricity bill or service connection reference",
      'te': "తాజా విద్యుత్ బిల్లు లేదా సర్వీస్ కనెక్షన్ రిఫరెన్స్"
    },
    {
      'en': "Service address and issue details",
      'te': "సర్వీస్ చిరునామా మరియు సమస్య వివరాలు"
    },
    {
      'en': "For a new connection, premises proof and any documents requested by the utility",
      'te': "కొత్త కనెక్షన్ కోసం ప్రాంగణ ఆధారం మరియు విద్యుత్ సంస్థ కోరిన పత్రాలు"
    }
  ]
};

  var RULES = {
    slotMinutes: 30,
    slotsPerService: 4,        // max appointments per office + date + slot
    bookingHorizonDays: 14,    // how far ahead a citizen may book
    maxActivePerPersonPerDay: 3, // demo safeguard against spam bookings
    sameDayCutoff: true        // past slots on today's date are unavailable
  };

  return {
    STORAGE_KEY: STORAGE_KEY,
    STORAGE_KEY_LEGACY: STORAGE_KEY_LEGACY,
    STATUSES: STATUSES,
    TRANSITIONS: TRANSITIONS,
    CHANNELS: CHANNELS,
    OFFICES: OFFICES,
    SERVICES: SERVICES,
    REQUIRED_DOCUMENTS: REQUIRED_DOCUMENTS,
    RULES: RULES
  };
});
