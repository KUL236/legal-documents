// Indian Legal Knowledge Base - RAG Data
const legalKnowledgeBase = {
  ipc: {
    name: "Indian Penal Code (IPC) 1860",
    sections: {
      "302": { title: "Murder", description: "Whoever commits murder shall be punished with death, or imprisonment for life, and shall also be liable to fine.", keywords: ["murder", "death", "kill", "homicide"] },
      "304": { title: "Culpable Homicide not amounting to murder", description: "Punishment for culpable homicide not amounting to murder.", keywords: ["culpable homicide", "death", "accidental"] },
      "307": { title: "Attempt to Murder", description: "Whoever does any act with such intention or knowledge, that if by that act death is caused, would be guilty of murder.", keywords: ["attempt", "murder", "assault"] },
      "376": { title: "Rape", description: "Punishment for rape - imprisonment not less than seven years.", keywords: ["rape", "sexual assault", "consent"] },
      "420": { title: "Cheating and dishonestly inducing delivery of property", description: "Punishment: imprisonment up to 7 years and fine. Applies to fraud and cheating.", keywords: ["cheating", "fraud", "deceit", "property"] },
      "406": { title: "Criminal Breach of Trust", description: "Punishment for criminal breach of trust: imprisonment up to 3 years, or fine, or both.", keywords: ["breach of trust", "misappropriation", "property"] },
      "498A": { title: "Husband or relative of husband of a woman subjecting her to cruelty", description: "Dowry harassment, domestic violence by husband or relatives. Imprisonment up to 3 years.", keywords: ["dowry", "cruelty", "harassment", "domestic violence", "husband"] },
      "420": { title: "Cheating", description: "Cheating and dishonestly inducing delivery of property.", keywords: ["cheating", "fraud"] },
      "354": { title: "Assault or criminal force to woman", description: "Whoever assaults or uses criminal force to any woman, intending to outrage or knowing it to be likely to outrage her modesty.", keywords: ["assault", "woman", "modesty", "outrage"] },
      "379": { title: "Theft", description: "Punishment of theft: imprisonment up to 3 years, or fine, or both.", keywords: ["theft", "stealing", "property"] },
      "384": { title: "Extortion", description: "Punishment for extortion: imprisonment up to 3 years, or fine, or both.", keywords: ["extortion", "blackmail", "threats"] },
      "415": { title: "Cheating Definition", description: "Whoever, by deceiving any person, fraudulently or dishonestly induces the person so deceived to deliver any property.", keywords: ["deceiving", "fraudulently", "property"] },
      "467": { title: "Forgery of valuable security", description: "Forgery of valuable security, will, or authority to adopt a son.", keywords: ["forgery", "document", "fake", "fabricated"] },
      "500": { title: "Defamation", description: "Punishment for defamation: simple imprisonment up to 2 years, or fine, or both.", keywords: ["defamation", "reputation", "false statement"] },
      "506": { title: "Criminal Intimidation", description: "Punishment for criminal intimidation: imprisonment up to 2 years, or fine, or both.", keywords: ["threat", "intimidation", "criminal"] },
    }
  },
  
  crpc: {
    name: "Code of Criminal Procedure (CrPC) 1973",
    sections: {
      "41": { title: "When police may arrest without warrant", description: "A police officer may arrest without warrant a person who has been concerned in any cognizable offence.", keywords: ["arrest", "police", "warrant"] },
      "144": { title: "Power to issue order in urgent cases", description: "Section 144 imposes restrictions on assembly of four or more persons, and prohibits carrying arms, weapons.", keywords: ["section 144", "curfew", "assembly", "prohibitory"] },
      "161": { title: "Examination of witnesses by police", description: "Police officer may examine any person acquainted with the facts of the case.", keywords: ["witness", "police", "examination", "statement"] },
      "164": { title: "Recording of confessions and statements", description: "Confession or statement before Magistrate must be voluntary.", keywords: ["confession", "statement", "magistrate"] },
      "437": { title: "When bail may be taken in case of non-bailable offence", description: "Court can grant bail for non-bailable offences.", keywords: ["bail", "non-bailable", "court"] },
      "438": { title: "Direction for grant of bail to person apprehending arrest", description: "Anticipatory bail provisions.", keywords: ["anticipatory bail", "arrest", "anticipate"] },
      "439": { title: "Special powers of High Court or Court of Session regarding bail", description: "High Court or Sessions Court may grant bail.", keywords: ["bail", "high court", "sessions court"] },
      "125": { title: "Order for maintenance of wives, children and parents", description: "Maintenance order for dependent family members.", keywords: ["maintenance", "wife", "children", "parents", "support"] },
      "154": { title: "Information in cognizable cases (FIR)", description: "First Information Report - every information relating to cognizable offence must be reduced to writing.", keywords: ["FIR", "first information report", "police station", "cognizable"] },
    }
  },
  
  constitution: {
    name: "Constitution of India 1950",
    articles: {
      "14": { title: "Right to Equality", description: "The State shall not deny to any person equality before the law or equal protection of the laws within India.", keywords: ["equality", "discrimination", "equal protection"] },
      "19": { title: "Right to Freedom", description: "All citizens shall have the right to freedom of speech and expression, peaceful assembly, movement, etc.", keywords: ["freedom", "speech", "expression", "assembly", "movement"] },
      "21": { title: "Protection of life and personal liberty", description: "No person shall be deprived of his life or personal liberty except according to procedure established by law.", keywords: ["life", "liberty", "rights", "personal"] },
      "22": { title: "Protection against arrest and detention", description: "Rights of arrested person: informed of grounds, right to consult advocate, produced before magistrate within 24 hours.", keywords: ["arrest", "detention", "rights", "advocate", "24 hours"] },
      "32": { title: "Right to Constitutional Remedies", description: "Right to move Supreme Court for enforcement of Fundamental Rights. Dr. Ambedkar called this the heart of Constitution.", keywords: ["supreme court", "fundamental rights", "writ", "remedies"] },
      "39A": { title: "Equal justice and free legal aid", description: "The State shall secure equal justice and free legal aid to ensure opportunities for justice are not denied to any citizen.", keywords: ["free legal aid", "justice", "equal"] },
      "226": { title: "Power of High Courts to issue writs", description: "High Courts can issue writs including habeas corpus, mandamus, prohibition, quo warranto, certiorari.", keywords: ["writ", "habeas corpus", "high court", "petition"] },
    }
  },
  
  specialLaws: {
    "POCSO": { name: "Protection of Children from Sexual Offences Act, 2012", description: "Protects children below 18 years from sexual abuse and exploitation. Stringent punishment.", keywords: ["child", "minor", "sexual offence", "POCSO", "below 18"] },
    "DV_ACT": { name: "Protection of Women from Domestic Violence Act, 2005", description: "Provides protection to women from domestic violence, provides for protection orders, residence orders, monetary relief.", keywords: ["domestic violence", "wife", "woman", "protection order"] },
    "IT_ACT": { name: "Information Technology Act, 2000", description: "Deals with cybercrime, electronic records, digital signatures.", keywords: ["cyber crime", "hacking", "online fraud", "IT Act", "cyber"] },
    "RTI": { name: "Right to Information Act, 2005", description: "Citizens can request information from any public authority within 30 days.", keywords: ["RTI", "right to information", "government", "public authority"] },
    "CONSUMER_ACT": { name: "Consumer Protection Act, 2019", description: "Protects consumer rights, allows complaints against defective goods and deficient services.", keywords: ["consumer", "defective", "complaint", "refund", "service"] },
    "NEGOTIABLE_INSTRUMENTS": { name: "Negotiable Instruments Act, 1881 - Section 138", description: "Dishonour of cheque for insufficiency of funds. Criminal complaint with imprisonment up to 2 years.", keywords: ["cheque bounce", "dishonour", "section 138", "cheque"] },
  },
  
  documentTypes: {
    "FIR": {
      name: "First Information Report",
      description: "FIR is a document prepared by police when they receive information about a cognizable offence.",
      rights: ["Right to get free copy of FIR", "Right to know FIR number", "FIR must be filed within reasonable time"],
      actions: ["Note FIR number", "Get free copy", "Consult a criminal lawyer", "Preserve all evidence"]
    },
    "LEGAL_NOTICE": {
      name: "Legal Notice",
      description: "A formal written communication sent before filing a lawsuit, giving the recipient a chance to resolve the dispute.",
      rights: ["Right to reply within specified time", "Right to deny claims", "Right to seek legal counsel"],
      actions: ["Read carefully and note deadline", "Consult a lawyer immediately", "Send reply within stipulated time", "Preserve the notice"]
    },
    "COURT_SUMMONS": {
      name: "Court Summons",
      description: "A legal document issued by a court requiring you to appear before it on a specified date.",
      rights: ["Right to legal representation", "Right to adjourn date", "Right to bail (in bailable offences)"],
      actions: ["Appear on mentioned date", "Hire a lawyer immediately", "Carry original summons to court", "Inform family members"]
    },
    "CONTRACT": {
      name: "Legal Contract/Agreement",
      description: "A legally binding agreement between parties. Can be challenged if terms are illegal or consent was obtained by fraud.",
      rights: ["Right to negotiate terms", "Right to terminate on breach", "Right to claim damages"],
      actions: ["Read all terms carefully", "Understand penalty clauses", "Check jurisdiction clause", "Keep signed copy safely"]
    },
    "BAIL_APPLICATION": {
      name: "Bail Application",
      description: "Application filed before court seeking release of an arrested person on bail.",
      rights: ["Right to bail in bailable offences", "Right to anticipatory bail", "Right to default bail if charge sheet not filed in time"],
      actions: ["File application urgently", "Arrange surety/bail bond", "Attend all hearings", "Follow bail conditions strictly"]
    },
    "EVICTION_NOTICE": {
      name: "Eviction Notice",
      description: "Legal notice by landlord to vacate the property.",
      rights: ["Right to contest eviction in Rent Court", "Right to minimum notice period", "Right to challenge illegal eviction"],
      actions: ["Check if valid grounds for eviction", "Consult rent laws of your state", "File reply within time", "Do not leave voluntarily without consulting lawyer"]
    }
  },
  
  fraudIndicators: [
    "asks for upfront payment",
    "too good to be true",
    "urgency pressure",
    "foreign lottery",
    "fake government stamp",
    "threatening language",
    "personal information requested",
    "unusual payment methods",
    "grammatical errors in official documents",
    "unverified authority claims",
    "demands for cash payment",
    "offshore accounts",
    "prize winnings without participation"
  ]
};

module.exports = legalKnowledgeBase;
