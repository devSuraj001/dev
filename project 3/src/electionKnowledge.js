export const electionData = {
  overview:
    'Elections choose leaders and ballot measures. Most voters move through registration, verification, voting, and result follow-up.',
  timeline: [
    {
      id: 'registration',
      title: 'Register to vote',
      window: 'Typically 15-30 days before Election Day (varies by state)',
      details:
        'Confirm eligibility, register online/by mail/in person where allowed, and verify your registration status before deadlines.'
    },
    {
      id: 'research',
      title: 'Research ballot content',
      window: '2-6 weeks before Election Day',
      details:
        'Review candidate positions, ballot measures, and nonpartisan voter guides. Make a sample ballot plan.'
    },
    {
      id: 'vote-plan',
      title: 'Choose a voting method',
      window: '1-4 weeks before Election Day',
      details:
        'Decide between early in-person voting, mail/absentee voting, or Election Day voting. Check ID rules and polling location.'
    },
    {
      id: 'vote',
      title: 'Cast your ballot',
      window: 'Early voting period or Election Day',
      details:
        'Bring required documents, follow ballot instructions carefully, and submit before polls close or mail deadlines.'
    },
    {
      id: 'track',
      title: 'Track and confirm',
      window: 'Election week and certification period',
      details:
        'Track mailed ballots when available, watch unofficial results, and understand that certified results can take days or weeks.'
    }
  ],
  faqs: [
    {
      q: 'What if I miss voter registration?',
      a: 'Some states allow same-day registration; others do not. Always check your state election office website for exact rules.'
    },
    {
      q: 'How do I avoid ballot rejection for mail voting?',
      a: 'Sign exactly where required, use secrecy envelopes if required, and submit before deadlines with enough mailing time.'
    },
    {
      q: 'Why are final results not immediate?',
      a: 'Jurisdictions must verify signatures, process provisional ballots, and complete audits and certifications.'
    }
  ]
};

const keywordMap = {
  register: ['registration', 'deadline', 'sign up', 'voter roll'],
  mail: ['mail', 'absentee', 'drop box', 'envelope'],
  early: ['early', 'in-person', 'before election day'],
  id: ['id', 'identification', 'driver license'],
  results: ['results', 'count', 'certification', 'audit']
};

export function buildAssistantReply(question) {
  const normalized = question.trim().toLowerCase();

  if (!normalized) {
    return {
      answer: 'Ask me about registration, voting methods, deadlines, ballot tracking, or election results.',
      suggestedActions: ['View timeline', 'Read FAQ', 'Take readiness quiz']
    };
  }

  if (keywordMap.register.some((k) => normalized.includes(k))) {
    return {
      answer:
        'Start by checking your registration status and state deadline. If your state supports online registration, verify your submission confirmation and keep a copy.',
      suggestedActions: ['Open registration checklist', 'Set deadline reminder']
    };
  }

  if (keywordMap.mail.some((k) => normalized.includes(k))) {
    return {
      answer:
        'For mail voting, request the ballot early, follow signature instructions exactly, and use ballot tracking tools when available.',
      suggestedActions: ['Review mail ballot steps', 'Check return deadlines']
    };
  }

  if (keywordMap.early.some((k) => normalized.includes(k))) {
    return {
      answer:
        'Early voting can reduce Election Day delays. Confirm dates, polling sites, and accepted identification for your county.',
      suggestedActions: ['Locate early voting sites', 'Prepare required ID']
    };
  }

  if (keywordMap.id.some((k) => normalized.includes(k))) {
    return {
      answer:
        'ID requirements vary. Check your state election website to confirm acceptable IDs and whether alternatives (like affidavits) are allowed.',
      suggestedActions: ['Check accepted IDs', 'Find backup document options']
    };
  }

  if (keywordMap.results.some((k) => normalized.includes(k))) {
    return {
      answer:
        'Election night numbers are often unofficial. Final certified outcomes may take additional days as provisional and mail ballots are validated.',
      suggestedActions: ['Learn certification stages', 'Understand provisional ballots']
    };
  }

  return {
    answer:
      'A good election plan is: verify registration, research the ballot, choose a voting method, then confirm your ballot was counted.',
    suggestedActions: ['Show full timeline', 'Get personalized checklist']
  };
}
