// NLP & Document Analysis Engine (Zero API, 100% Client-Side Privacy)

class DocumentAnalyzer {
  constructor() {
    this.stopWords = new Set([
      'a','about','above','after','again','against','all','am','an','and','any','are','aren\'t',
      'as','at','be','because','been','before','being','below','between','both','but','by',
      'can','cannot','could','couldn\'t','did','didn\'t','do','does','doesn\'t','doing','don\'t',
      'down','during','each','few','for','from','further','had','hadn\'t','has','hasn\'t','have',
      'haven\'t','having','he','he\'d','he\'ll','he\'s','her','here','here\'s','hers','herself',
      'him','himself','his','how','how\'s','i','i\'d','i\'ll','i\'m','i\'ve','if','in','into',
      'is','isn\'t','it','it\'s','its','itself','let\'s','me','more','most','mustn\'t','my',
      'myself','no','nor','not','of','off','on','once','only','or','other','ought','our',
      'ours','ourselves','out','over','own','same','shan\'t','she','she\'d','she\'ll','she\'s',
      'should','shouldn\'t','so','some','such','than','that','that\'s','the','their','theirs',
      'them','themselves','then','there','there\'s','these','they','they\'d','they\'ll','they\'re',
      'they\'ve','this','those','through','to','too','under','until','up','very','was','wasn\'t',
      'we','we\'d','we\'ll','we\'re','we\'ve','were','weren\'t','what','what\'s','when','when\'s',
      'where','where\'s','which','while','who','who\'s','whom','why','why\'s','with','won\'t',
      'would','wouldn\'t','you','you\'d','you\'ll','you\'re','you\'ve','your','yours','yourself',
      'yourselves','also','said','like','many','one','two','three','four','five','first','second','new'
    ]);

    // Common non-person capitalized phrases to exclude from Name NER
    this.excludedNames = new Set([
      'united states', 'united kingdom', 'new york', 'los angeles', 'south pasadena', 'middle east',
      'strait of hormuz', 'north america', 'south america', 'european union', 'new jersey',
      'national film registry', 'library of congress', 'rotten tomatoes', 'box office',
      'overlook hotel', 'elstree studios', 'rocky mountains', 'north pole', 'lake geneva',
      'frankenstein castle', 'paradise lost', 'ancient mariner', 'modern prometheus',
      'french revolution', 'world war', 'national assembly', 'supreme court', 'high court',
      'formula one', 'world drivers', 'world aquatics', 'abu dhabi', 'northern cyprus',
      'western new guinea', 'papua new guinea', 'south korea', 'north korea', 'saudi arabia',
      'french guiana', 'west bank', 'gaza war', 'gaza city', 'red roses', 'general strike',
      'high school', 'wallace house', 'doyle house', 'kansas city', 'sanitarium',
      'current events', 'wikipedia', 'associated press', 'al jazeera', 'reuters',
      'bbc news', 'france 24', 'the guardian', 'chicago tribune', 'the athletic', 'times now',
      'daily star', 'arab news', 'business standard', 'sky sports', 'defense blog',
      'american film institute', 'film festival', 'warner bros', 'golden raspberry awards',
      'october', 'november', 'december', 'january', 'february', 'march', 'april',
      'may', 'june', 'july', 'august', 'september', 'sunday', 'monday', 'tuesday',
      'wednesday', 'thursday', 'friday', 'saturday'
    ]);
  }

  // Clean raw text from PDF
  cleanText(raw) {
    if (!raw) return '';
    return raw
      .replace(/\[\d+\]/g, '') // remove citation numbers [1], [25]
      .replace(/https?:\/\/\S+/g, '') // remove raw URLs
      .replace(/\r\n/g, '\n')
      .replace(/[ \t]+/g, ' ')
      .trim();
  }

  // Split text into coherent sentences
  splitSentences(text) {
    if (!text) return [];
    // Protect common abbreviations before splitting
    let protectedText = text
      .replace(/(\b(?:Dr|Mr|Mrs|Ms|Prof|Lt|Det|Col|Gen|Gov|Sen|Rep|c|vs|al|approx|etc))\./gi, '$1__DOT__')
      .replace(/(\b[A-Z])\./g, '$1__DOT__') // initials like J. K.
      .replace(/(\d+)\.(\d+)/g, '$1__DECIMAL__$2'); // decimal numbers

    let rawSentences = protectedText.split(/(?:(?<=[.?!])\s+(?=[A-Z0-9"“])|\n+(?=-\s|\s*[A-Z0-9]))/);

    let sentences = [];
    for (let s of rawSentences) {
      let restored = s
        .replace(/^-\s+/, '')
        .replace(/__DOT__/g, '.')
        .replace(/__DECIMAL__/g, '.')
        .replace(/\n+/g, ' ')
        .trim();
      if (restored.length > 25 && /[a-zA-Z]/.test(restored)) {
        sentences.push(restored);
      }
    }
    return sentences;
  }

  // Tokenize words
  tokenizeWords(text) {
    return (text.toLowerCase().match(/\b[a-z]{3,}\b/g) || []);
  }

  // Calculate Term Frequencies
  getWordFrequencies(sentences) {
    const freqs = {};
    for (let s of sentences) {
      let words = this.tokenizeWords(s);
      let seenInSentence = new Set();
      for (let w of words) {
        if (!this.stopWords.has(w)) {
          freqs[w] = (freqs[w] || 0) + 1;
        }
      }
    }
    return freqs;
  }

  // 1. Extractive Summarization (Executive Bullets & Comprehensive Paragraphs)
  generateSummary(text, bulletCount = 5, paragraphCount = 4) {
    const sentences = this.splitSentences(text);
    if (sentences.length === 0) {
      return { bullets: [], narrative: "No sufficient text found to summarize." };
    }

    const freqs = this.getWordFrequencies(sentences);
    const maxFreq = Math.max(...Object.values(freqs), 1);

    // Score sentences
    const scoredSentences = sentences.map((sentence, idx) => {
      let words = this.tokenizeWords(sentence);
      let score = 0;
      
      // TF-IDF salience
      for (let w of words) {
        if (freqs[w]) {
          score += (freqs[w] / maxFreq);
        }
      }

      // Normalize by sentence length
      let wordCount = words.length;
      if (wordCount >= 10 && wordCount <= 40) {
        score = score / Math.sqrt(wordCount);
      } else if (wordCount < 10) {
        score *= 0.5;
      } else {
        score *= 0.8;
      }

      // Position bias (earlier sentences tend to define the document)
      if (idx < 5) score *= 1.4;
      else if (idx < 15) score *= 1.2;

      // Key phrase booster
      if (/\b(directed|stars|follows|premiered|grossed|considered|reveals|killing|attacks|announces|agrees|reports|discovers|established|created)\b/i.test(sentence)) {
        score *= 1.25;
      }

      return { sentence, score, index: idx };
    });

    // Top bullets (highest scoring diverse sentences)
    const sortedForBullets = [...scoredSentences].sort((a, b) => b.score - a.score);
    const topBullets = sortedForBullets.slice(0, bulletCount * 2);
    
    // Select top bullets preserving document flow
    const selectedBullets = topBullets
      .sort((a, b) => a.index - b.index)
      .slice(0, bulletCount)
      .map(item => item.sentence);

    // Narrative summary: pick distinct top sentences in chronological sequence
    const sortedForNarrative = [...scoredSentences].sort((a, b) => b.score - a.score);
    const narrativeSentences = sortedForNarrative
      .slice(0, paragraphCount * 2)
      .sort((a, b) => a.index - b.index)
      .slice(0, paragraphCount * 2)
      .map(item => item.sentence);

    // Group into 2-3 readable paragraphs
    let paragraphs = [];
    for (let i = 0; i < narrativeSentences.length; i += 2) {
      paragraphs.push(narrativeSentences.slice(i, i + 2).join(' '));
    }

    return {
      bullets: selectedBullets,
      narrative: paragraphs.join('\n\n')
    };
  }

  // 2. Important Dates Extraction
  extractImportantDates(text) {
    const sentences = this.splitSentences(text);
    const dateMap = new Map();

    // Regex patterns for various date representations
    const patterns = [
      // Month DD, YYYY e.g. October 31, 1963 or October 24, 1978
      /\b(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2}(?:st|nd|rd|th)?,?\s+\d{4}\b/gi,
      // DD Month YYYY e.g. 20 May 2027 or 24 October 1978
      /\b\d{1,2}\s+(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{4}\b/gi,
      // Month DD e.g. October 18, 2026 or October 31
      /\b(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2}(?:st|nd|rd|th)?\b/gi,
      // Standalone historical years or ranges e.g. (1818) or 1974-1998 or 2026
      /\b(?:16\d\d|17\d\d|18\d\d|19\d\d|20\d\d)(?:–\d{2,4}|-\d{2,4})?\b/g,
      // Ancient BCE/BC dates e.g. 2700–2400 BC
      /\b\d{3,4}(?:–\d{3,4})?\s+BC\b/gi
    ];

    for (let s of sentences) {
      for (let pattern of patterns) {
        let matches = s.match(pattern);
        if (matches) {
          for (let m of matches) {
            let normalizedDate = m.trim();
            // Discard single numbers outside plausible historical bounds
            if (/^\d{4}$/.test(normalizedDate)) {
              let yearVal = parseInt(normalizedDate);
              if (yearVal < 1500 || yearVal > 2035) continue;
            }

            if (!dateMap.has(normalizedDate)) {
              dateMap.set(normalizedDate, {
                date: normalizedDate,
                count: 1,
                snippet: s,
                timestamp: this.approximateDateTimestamp(normalizedDate)
              });
            } else {
              let existing = dateMap.get(normalizedDate);
              existing.count += 1;
            }
          }
        }
      }
    }

    // Sort dates chronologically or by relevance
    const dateList = Array.from(dateMap.values());
    dateList.sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      return a.timestamp - b.timestamp;
    });

    return dateList.slice(0, 25);
  }

  // Rough timestamp approximation for chronological ordering
  approximateDateTimestamp(dateStr) {
    let yearMatch = dateStr.match(/\b(16\d\d|17\d\d|18\d\d|19\d\d|20\d\d)\b/);
    if (yearMatch) {
      return parseInt(yearMatch[1]);
    }
    if (/BC/i.test(dateStr)) return -2500;
    return 9999;
  }

  // 3. Important Names & Key Entities Extraction (with Alias & Exclusion Support)
  extractImportantNames(text, options = {}) {
    const sentences = this.splitSentences(text);
    const nameMap = new Map();
    const customExclusions = options.customExclusions || new Set();
    const aliasMap = options.aliasMap || new Map();

    // Regex for capitalized full names (2-3 words starting with Capital letters)
    // Supports titles: Dr., Sheriff, President, Minister, Producer, Director, etc.
    const nameRegex = /\b(?:(?:Dr\.|Sheriff|President|Minister|Director|Producer|Nurse|Author|Scholar|Jurist|Poet|Justice|Judge|Senator|Prof\.)\s+)?([A-Z][a-z]+(?:\s+[A-Z]\.?)?\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\b/g;

    for (let s of sentences) {
      nameRegex.lastIndex = 0;
      let match;
      while ((match = nameRegex.exec(s)) !== null) {
        let fullName = match[0].trim();
        let nameOnly = match[1].trim();

        // Check against excluded non-person entities
        if (this.excludedNames.has(nameOnly.toLowerCase())) continue;
        if (this.excludedNames.has(fullName.toLowerCase())) continue;
        if (customExclusions.has(nameOnly.toLowerCase()) || customExclusions.has(fullName.toLowerCase())) continue;
        if (this.stopWords.has(nameOnly.toLowerCase())) continue;

        // Filter common single capitalized words like "In October", "The Shape"
        if (/^(The|This|That|These|Those|After|Before|Under|When|Where|Upon|According|Although)\s/i.test(fullName)) {
          continue;
        }

        // Resolve user-defined aliases
        let resolvedName = fullName;
        let key = nameOnly.toLowerCase();
        if (aliasMap.has(fullName.toLowerCase())) {
          resolvedName = aliasMap.get(fullName.toLowerCase());
          key = resolvedName.toLowerCase();
        } else if (aliasMap.has(nameOnly.toLowerCase())) {
          resolvedName = aliasMap.get(nameOnly.toLowerCase());
          key = resolvedName.toLowerCase();
        }

        if (customExclusions.has(key)) continue;

        if (!nameMap.has(key)) {
          nameMap.set(key, {
            name: resolvedName,
            occurrences: 1,
            snippet: s,
            category: this.classifyEntityRole(resolvedName, s)
          });
        } else {
          let rec = nameMap.get(key);
          rec.occurrences += 1;
          // Keep longer titled variant if not alias-overridden
          if (!aliasMap.has(fullName.toLowerCase()) && !aliasMap.has(nameOnly.toLowerCase()) && resolvedName.length > rec.name.length && !rec.name.includes('.')) {
            rec.name = resolvedName;
          }
        }
      }
    }

    // Filter to those with meaningful significance
    let results = Array.from(nameMap.values())
      .filter(n => n.occurrences >= 1)
      .sort((a, b) => b.occurrences - a.occurrences);

    return results.slice(0, 35);
  }

  classifyEntityRole(name, context) {
    let lower = (name + ' ' + context).toLowerCase();
    if (/dr\.|psychiatrist|doctor|physician/i.test(lower)) return 'Medical / Psychiatry';
    if (/actor|actress|stars|played|character|protagonist|role/i.test(lower)) return 'Cast & Characters';
    if (/director|producer|scored|writer|cinematographer|editor/i.test(lower)) return 'Creative & Production';
    if (/president|minister|senator|parliament|court|judge/i.test(lower)) return 'Political / Government';
    if (/critic|scholar|author|poet|jurist/i.test(lower)) return 'Scholarship & Media';
    return 'Key Figure';
  }

  // 4. Connected Topics & Thematic Linkages
  generateConnectedTopics(text) {
    const lower = text.toLowerCase();
    const clusters = [];

    // Predefined knowledge domain associations that connect context to broader topics
    const domainKnowledge = [
      {
        id: 'psychological-horror-cinema',
        title: 'Psychological Horror & Auteur Filmmaking',
        test: /(kubrick|overlook|steadicam|psychological horror|shining|ghost|horror)/i,
        connection: 'Connects to auteur cinema, Steadicam spatial choreography, psychological isolation tropes, domestic crisis allegory, and modernist musical dissonance in 20th-century film theory.',
        tags: ['Auteur Theory (Kubrick)', 'Steadicam Spatial Tracking', 'Gothic Architecture in Film', 'Historical Allegory & Subtext', 'Penderecki Avant-Garde Score']
      },
      {
        id: 'gothic-romantic-literature',
        title: 'Gothic Fiction & Romantic Literary Tradition',
        test: /(gothic|romantic movement|shelley|prometheus|paradise lost|byron|epistolary|ghost story)/i,
        connection: 'Situates the narrative within early 19th-century Romanticism and Gothic literature, examining Promethean ambition, frame storytelling, parental responsibility, and Miltonic fallen-angel archetypes.',
        tags: ['Gothic & Romantic Canon', 'Modern Prometheus Mythos', 'Miltonic Intertextuality', 'Epistolary Frame Narrative', '1816 Villa Diodati Circle']
      },
      {
        id: 'bioethics-galvanism',
        title: 'History of Science, Galvanism & Bioethics',
        test: /(galvanism|alchemy|electricity|reanimation|natural philosophers|dippel|aldini|chemistry)/i,
        connection: 'Relates to Enlightenment and Counter-Enlightenment scientific debates, early bio-electric experimentation (Galvani, Aldini, Davy), and enduring bioethical boundaries regarding artificial life creation.',
        tags: ['Bio-Electric Galvanism', 'Scientific Hubris & Ethics', 'Enlightenment Natural Philosophy', 'Medical Electricity Pioneers']
      },
      {
        id: 'geopolitics-conflict',
        title: 'Geopolitical Conflicts & Regional Security',
        test: /(hormuz|strait|gaza|houthi|missile|airstrike|drone|war|insurgency|ceasefire)/i,
        connection: 'Pertains to international security frameworks, asymmetric aerial and maritime warfare, regional proxy escalations, and civilian infrastructure impacts.',
        tags: ['Maritime Security & Chokepoints', 'Asymmetric Conflict Dynamics', 'Multilateral Peace Negotiations', 'International Humanitarian Law']
      },
      {
        id: 'elections-governance',
        title: 'Constitutional Reform, Elections & Diplomacy',
        test: /(parliament|election|president|prime minister|supreme court|high court|amendment|treaty|embassy)/i,
        connection: 'Links to electoral transitions, constitutional governance shifts, anti-corruption judicial enforcement, bilateral diplomacy, and multilateral deterrence treaties.',
        tags: ['Electoral Systems & Coalitions', 'Judicial Accountability', 'Constitutional Amendments', 'Bilateral Security Accords']
      },
      {
        id: 'disaster-public-health',
        title: 'Climate Hazards, Disasters & Public Health',
        test: /(el niño|landslide|flood|volcano|hiv|public health|eruption|earthquake)/i,
        connection: 'Intersects with El Niño climate volatility, geological hazard monitoring, emergency disaster compensation frameworks, and cross-border public health screening.',
        tags: ['El Niño Hydrological Hazards', 'Disaster Compensation Policy', 'Cross-Border Health Screening', 'Seismic & Volcanic Monitoring']
      }
    ];

    for (let domain of domainKnowledge) {
      if (domain.test.test(lower)) {
        clusters.push({
          title: domain.title,
          connection: domain.connection,
          tags: domain.tags
        });
      }
    }

    // Dynamic keyword extraction from the document itself
    const sentences = this.splitSentences(text);
    const freqs = this.getWordFrequencies(sentences);
    const topKeywords = Object.entries(freqs)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(entry => entry[0]);

    if (topKeywords.length > 0) {
      clusters.push({
        title: 'Salient Document Themes & Correlated Keywords',
        connection: 'Discovered high-frequency semantic concepts and entities within this specific document, connecting primary subject matters to associated sub-topics.',
        tags: topKeywords.map(k => k.charAt(0).toUpperCase() + k.slice(1))
      });
    }

    return clusters;
  }

  // 5. Interactive User Action Prompt Processor
  // "It should accept an action from the user by prompting them on what information
  // the user would like picked out in addition to the previous directions."
  processUserPrompt(text, prompt) {
    if (!prompt || !prompt.trim()) {
      return null;
    }

    const cleanPrompt = prompt.trim().toLowerCase();
    const sentences = this.splitSentences(text);
    const matches = [];

    // Helper to safely escape HTML before inserting <mark>
    const esc = (str) => str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    // Check for predefined intents
    if (/(money|financial|cost|budget|dollar|\$|gross|grossed|salary|paid)/i.test(cleanPrompt)) {
      const moneyRegex = /(\$\s*[\d,]+(?:\.\d+)?(?:\s*(?:million|billion|thousand))?|budget of [^\n,.]+|\b\d+\s*dollars\b)/gi;
      for (let s of sentences) {
        moneyRegex.lastIndex = 0;
        if (moneyRegex.test(s)) {
          moneyRegex.lastIndex = 0;
          let highlighted = esc(s).replace(moneyRegex, '<mark>$1</mark>');
          matches.push({
            type: 'Financial & Figures',
            original: s,
            html: highlighted
          });
        }
      }
      return {
        query: prompt,
        category: 'Financial Statistics & Monetary Figures',
        description: `Found ${matches.length} statements detailing budgets, gross earnings, settlements, and monetary metrics.`,
        matches: matches.slice(0, 20)
      };
    }

    if (/(quote|statement|said|stated|speech|interview|remark)/i.test(cleanPrompt)) {
      const quoteRegex = /(["“][^"”]+["”]|stated that [^,.]+|remarked that [^,.]+)/gi;
      for (let s of sentences) {
        quoteRegex.lastIndex = 0;
        if (quoteRegex.test(s) || /"([^"]+)"/.test(s)) {
          let highlighted = esc(s).replace(/(&quot;[^&]+&quot;|[“][^”]+[”])/g, '<mark>$1</mark>');
          matches.push({
            type: 'Quotes & Attributions',
            original: s,
            html: highlighted
          });
        }
      }
      return {
        query: prompt,
        category: 'Quotes, Attributed Statements & Direct Citations',
        description: `Found ${matches.length} direct quotes and attributed statements.`,
        matches: matches.slice(0, 20)
      };
    }

    if (/(casualt|death|kill|injur|wound|died|disaster|strike|fatal)/i.test(cleanPrompt)) {
      const casualtyRegex = /\b(killed|injured|dead|deaths|fatalities|wounded|crowd crush|explosion|drone strike)\b/gi;
      for (let s of sentences) {
        casualtyRegex.lastIndex = 0;
        if (casualtyRegex.test(s)) {
          casualtyRegex.lastIndex = 0;
          let highlighted = esc(s).replace(casualtyRegex, '<mark>$1</mark>');
          matches.push({
            type: 'Incidents & Casualties',
            original: s,
            html: highlighted
          });
        }
      }
      return {
        query: prompt,
        category: 'Incidents, Casualties & Accidents',
        description: `Identified ${matches.length} statements referencing casualties, accidents, or conflict impacts.`,
        matches: matches.slice(0, 25)
      };
    }

    if (/(place|location|countr|city|town|state|geographic)/i.test(cleanPrompt)) {
      const geoRegex = /\b(in|at|near|across)\s+([A-Z][a-z]+(?:,\s+[A-Z][a-z]+)?)\b/g;
      for (let s of sentences) {
        geoRegex.lastIndex = 0;
        if (geoRegex.test(s)) {
          geoRegex.lastIndex = 0;
          let highlighted = esc(s).replace(geoRegex, '<mark>$1 $2</mark>');
          matches.push({
            type: 'Geographic Mentions',
            original: s,
            html: highlighted
          });
        }
      }
      return {
        query: prompt,
        category: 'Locations & Geographic Entities',
        description: `Extracted ${matches.length} geographic locations and setting contexts.`,
        matches: matches.slice(0, 25)
      };
    }

    // Freeform query matching (search keywords, phrases, or topics)
    const queryTokens = cleanPrompt
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter(w => !this.stopWords.has(w) && w.length > 2);

    if (queryTokens.length === 0) {
      queryTokens.push(cleanPrompt.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    }

    const searchPattern = new RegExp(`\\b(${queryTokens.join('|')})\\b`, 'gi');

    for (let s of sentences) {
      searchPattern.lastIndex = 0;
      if (searchPattern.test(s)) {
        searchPattern.lastIndex = 0;
        let highlighted = esc(s).replace(searchPattern, '<mark>$1</mark>');
        matches.push({
          type: 'Custom Query Match',
          original: s,
          html: highlighted
        });
      }
    }

    return {
      query: prompt,
      category: `Targeted Search for: "${prompt}"`,
      description: `Discovered ${matches.length} sentences directly addressing your custom criteria.`,
      matches: matches.slice(0, 30)
    };
  }

  // 6. Quantitative Readability & Section Density Telemetry
  computeTelemetry(text, dates = [], names = []) {
    const sentences = this.splitSentences(text);
    const allWords = (text.match(/\b[a-zA-Z0-9'-]+\b/g) || []);
    const alphaWords = this.tokenizeWords(text);
    const uniqueWords = new Set(alphaWords);

    const totalWords = allWords.length || 1;
    const totalSentences = sentences.length || 1;
    const avgSentenceLen = +(totalWords / totalSentences).toFixed(1);
    const lexicalDiversity = alphaWords.length > 0
      ? Math.round((uniqueWords.size / alphaWords.length) * 100)
      : 0;

    // Approximate syllable count via vowel-group heuristic
    let syllables = 0;
    for (let w of alphaWords) {
      let clean = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
      let m = clean.match(/[aeiouy]{1,2}/g);
      syllables += m ? m.length : 1;
    }
    const wordBase = alphaWords.length || 1;
    const fleschEase = Math.max(0, Math.min(100, Math.round(
      206.835 - 1.015 * (totalWords / totalSentences) - 84.6 * (syllables / wordBase)
    )));
    const fkGrade = Math.max(1, +(
      0.39 * (totalWords / totalSentences) + 11.8 * (syllables / wordBase) - 15.59
    ).toFixed(1));

    // Quantitative evidence counts
    const monetaryCount = (text.match(/\$\s*[\d,]+(?:\.\d+)?(?:\s*(?:million|billion|thousand))?/gi) || []).length;
    const percentCount = (text.match(/\b\d+(?:\.\d+)?%/g) || []).length;
    const quoteCount = (text.match(/["“][^"”]{4,}["”]/g) || []).length;

    // 5-Quintile Section Distribution (entity/date/numeric signal density across document)
    const quintiles = [0, 0, 0, 0, 0];
    const entityTerms = names.slice(0, 15).map(n => n.name.toLowerCase());
    const dateTerms = dates.slice(0, 15).map(d => d.date.toLowerCase());

    if (sentences.length > 0) {
      sentences.forEach((s, idx) => {
        const bucket = Math.min(4, Math.floor((idx / sentences.length) * 5));
        const sLower = s.toLowerCase();
        let score = 0;
        for (let e of entityTerms) {
          if (sLower.includes(e)) score += 1;
        }
        for (let d of dateTerms) {
          if (sLower.includes(d)) score += 1;
        }
        if (/\$\s*[\d,]+|\b\d{4}\b|%/.test(s)) score += 1;
        quintiles[bucket] += score;
      });
    }

    return {
      totalWords: allWords.length,
      uniqueWords: uniqueWords.size,
      sentenceCount: sentences.length,
      avgSentenceLen,
      lexicalDiversity,
      fleschEase,
      fkGrade,
      monetaryCount,
      percentCount,
      quoteCount,
      quintiles
    };
  }

  // 7. Privacy & Sensitive Data (PII) Local Audit & Redactor
  scanSensitiveData(text, customTerms = []) {
    if (!text) return [];
    const findings = [];
    const sentences = this.splitSentences(text);

    const patterns = [
      {
        label: 'Email Address',
        tag: '[EMAIL REDACTED]',
        regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,
        mask: (val) => {
          const parts = val.split('@');
          return (parts[0].slice(0, 2) || '*') + '***@' + parts[1];
        }
      },
      {
        label: 'Phone Number',
        tag: '[PHONE REDACTED]',
        regex: /(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]\d{3}[-.\s]\d{4}\b/g,
        mask: (val) => '***-***-' + val.slice(-4)
      },
      {
        label: 'SSN / Tax Identifier',
        tag: '[SSN REDACTED]',
        regex: /\b\d{3}-\d{2}-\d{4}\b/g,
        mask: (val) => '***-**-' + val.slice(-4)
      },
      {
        label: 'IPv4 Network Address',
        tag: '[IP REDACTED]',
        regex: /\b(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\b/g,
        mask: (val) => val.split('.').slice(0, 2).join('.') + '.***.***'
      },
      {
        label: 'Account / Card Sequence',
        tag: '[ACCOUNT REDACTED]',
        regex: /\b(?:\d{4}[-\s]?){3}\d{4}\b/g,
        mask: (val) => '****-****-****-' + val.replace(/\D/g, '').slice(-4)
      }
    ];

    for (let p of patterns) {
      const matches = text.match(p.regex) || [];
      if (matches.length > 0) {
        const unique = [...new Set(matches)];
        const sampleSnippet = sentences.find(s => {
          p.regex.lastIndex = 0;
          return p.regex.test(s);
        }) || '';
        findings.push({
          type: p.label,
          replacement: p.tag,
          count: matches.length,
          maskedSamples: unique.slice(0, 4).map(m => p.mask(m)),
          snippet: sampleSnippet
        });
      }
    }

    // Custom user-entered redaction targets
    for (let term of customTerms) {
      const cleanTerm = term.trim();
      if (!cleanTerm) continue;
      const escaped = cleanTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp(`\\b${escaped}\\b`, 'gi');
      const matches = text.match(re) || [];
      findings.push({
        type: 'Custom Redaction Rule',
        replacement: '[REDACTED TERM]',
        count: matches.length,
        maskedSamples: [cleanTerm],
        snippet: sentences.find(s => { re.lastIndex = 0; return re.test(s); }) || 'No matches in current document.'
      });
    }

    return findings;
  }

  redactText(text, customTerms = []) {
    if (!text) return '';
    let redacted = text
      .replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, '[EMAIL REDACTED]')
      .replace(/(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]\d{3}[-.\s]\d{4}\b/g, '[PHONE REDACTED]')
      .replace(/\b\d{3}-\d{2}-\d{4}\b/g, '[SSN REDACTED]')
      .replace(/\b(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\b/g, '[IP REDACTED]')
      .replace(/\b(?:\d{4}[-\s]?){3}\d{4}\b/g, '[ACCOUNT REDACTED]');

    for (let term of customTerms) {
      const cleanTerm = term.trim();
      if (!cleanTerm) continue;
      const escaped = cleanTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      redacted = redacted.replace(new RegExp(`\\b${escaped}\\b`, 'gi'), '[REDACTED]');
    }
    return redacted;
  }

  // 8. Multi-Document Corpus Comparison
  compareDocuments(docA, docB) {
    if (!docA || !docB) return null;

    const namesA = new Map((docA.names || []).map(n => [n.name.toLowerCase(), n]));
    const namesB = new Map((docB.names || []).map(n => [n.name.toLowerCase(), n]));

    const sharedEntities = [];
    const uniqueA = [];
    const uniqueB = [];

    namesA.forEach((val, key) => {
      if (namesB.has(key)) {
        const valB = namesB.get(key);
        sharedEntities.push({
          name: val.name,
          countA: val.occurrences,
          countB: valB.occurrences,
          category: val.category
        });
      } else {
        uniqueA.push(val);
      }
    });

    namesB.forEach((val, key) => {
      if (!namesA.has(key)) {
        uniqueB.push(val);
      }
    });

    // Dates comparison
    const datesA = new Map((docA.dates || []).map(d => [d.date.toLowerCase(), d]));
    const datesB = new Map((docB.dates || []).map(d => [d.date.toLowerCase(), d]));
    const sharedDates = [];
    const uniqueDatesA = [];
    const uniqueDatesB = [];

    datesA.forEach((val, key) => {
      if (datesB.has(key)) {
        sharedDates.push({ date: val.date, snippetA: val.snippet, snippetB: datesB.get(key).snippet });
      } else {
        uniqueDatesA.push(val);
      }
    });
    datesB.forEach((val, key) => {
      if (!datesA.has(key)) uniqueDatesB.push(val);
    });

    // Monetary / Quantitative Claims
    const extractClaims = (txt) => {
      const sents = this.splitSentences(txt || '');
      const claimRe = /(\$\s*[\d,]+(?:\.\d+)?(?:\s*(?:million|billion|thousand))?|\b\d+(?:\.\d+)?%)/i;
      return sents.filter(s => claimRe.test(s)).slice(0, 8);
    };

    // Lexical Jaccard similarity on top 60 meaningful words
    const topWords = (txt) => {
      const freqs = this.getWordFrequencies(this.splitSentences(txt || ''));
      return new Set(Object.entries(freqs).sort((a, b) => b[1] - a[1]).slice(0, 60).map(e => e[0]));
    };
    const setA = topWords(docA.cleanText);
    const setB = topWords(docB.cleanText);
    let intersection = 0;
    setA.forEach(w => { if (setB.has(w)) intersection++; });
    const union = new Set([...setA, ...setB]).size || 1;
    const similarityScore = Math.round((intersection / union) * 100);

    return {
      similarityScore,
      sharedEntities,
      uniqueA: uniqueA.slice(0, 12),
      uniqueB: uniqueB.slice(0, 12),
      sharedDates,
      uniqueDatesA: uniqueDatesA.slice(0, 10),
      uniqueDatesB: uniqueDatesB.slice(0, 10),
      claimsA: extractClaims(docA.cleanText),
      claimsB: extractClaims(docB.cleanText)
    };
  }
}

// Global Analyzer Instance
window.documentAnalyzer = new DocumentAnalyzer();
