// Main Application Controller - DocuLens Autonomous Engine
// Institutional & Research Specification (Zero Emojis, Zero External APIs)

document.addEventListener('DOMContentLoaded', () => {
  // Primary Active Document State
  let currentDocument = createEmptyDoc();

  // Session Multi-Document Corpus Registry
  const corpusStore = new Map();

  // Entity Refinement Rules (Per-Session / Document)
  let customExclusions = new Set();
  let aliasMap = new Map();

  function createEmptyDoc() {
    return {
      id: '',
      title: '',
      filename: '',
      pages: 1,
      rawText: '',
      cleanText: '',
      summary: null,
      telemetry: null,
      dates: [],
      names: [],
      topics: [],
      customResult: null,
      annotations: {}
    };
  }

  // DOM Elements
  const dropzone = document.getElementById('dropzone');
  const fileInput = document.getElementById('file-input');
  const corpusListEl = document.getElementById('corpus-list');
  const sampleShiningBtn = document.getElementById('sample-the-shining');
  const sampleFrankensteinBtn = document.getElementById('sample-frankenstein');
  const sampleCurrentEventsBtn = document.getElementById('sample-current-events');
  const customPromptInput = document.getElementById('custom-prompt');
  const btnRunCustomAction = document.getElementById('btn-run-custom-action');
  const quickPromptChips = document.querySelectorAll('.chip-inst');
  const tabs = document.querySelectorAll('.tab-link');
  const panels = document.querySelectorAll('.tab-panel');
  const themeToggle = document.getElementById('theme-toggle');
  const themeLabel = document.getElementById('theme-label');

  // Exports & Summary Controls
  const exportMdBtn = document.getElementById('btn-export-md');
  const exportJsonBtn = document.getElementById('btn-export-json');
  const exportCsvBtn = document.getElementById('btn-export-csv');
  const exportBibBtn = document.getElementById('btn-export-bib');
  const printReportBtn = document.getElementById('btn-print-report');
  const btnCopySummary = document.getElementById('btn-copy-summary');
  const summaryDepthSelect = document.getElementById('summary-depth');

  // Telemetry DOM Elements
  const docTitleEl = document.getElementById('doc-title');
  const docPagesEl = document.getElementById('doc-pages');
  const docWordsEl = document.getElementById('doc-words');
  const docTimeEl = document.getElementById('doc-time');
  const docGradeEl = document.getElementById('doc-grade');
  const docDiversityEl = document.getElementById('doc-diversity');

  // Badges
  const datesBadge = document.getElementById('badge-dates');
  const namesBadge = document.getElementById('badge-names');
  const topicsBadge = document.getElementById('badge-topics');
  const compareBadge = document.getElementById('badge-compare');
  const privacyBadge = document.getElementById('badge-privacy');
  const customBadge = document.getElementById('badge-custom');

  // Status Notification Elements
  const statusNotification = document.getElementById('status-notification');
  const statusMessage = document.getElementById('status-message');

  // Alias Controls
  const aliasSourceSelect = document.getElementById('alias-source-select');
  const aliasTargetSelect = document.getElementById('alias-target-select');
  const btnMergeAlias = document.getElementById('btn-merge-alias');
  const btnResetAliases = document.getElementById('btn-reset-aliases');

  // Graph UI Elements
  const pathStartSelect = document.getElementById('path-start-node');
  const pathTargetSelect = document.getElementById('path-target-node');
  const btnTracePath = document.getElementById('btn-trace-path');
  const pathTraceOutput = document.getElementById('path-trace-output');
  const nodeInspectorContent = document.getElementById('node-inspector-content');
  const btnGraphZoomIn = document.getElementById('btn-graph-zoom-in');
  const btnGraphZoomOut = document.getElementById('btn-graph-zoom-out');
  const btnGraphZoom100 = document.getElementById('btn-graph-zoom-100');
  const graphZoomLevelEl = document.getElementById('graph-zoom-level');
  const btnGraphReset = document.getElementById('btn-graph-reset');
  const btnGraphExportPng = document.getElementById('btn-graph-export-png');
  const btnGraphExportSvg = document.getElementById('btn-graph-export-svg');
  const graphSearchInput = document.getElementById('graph-search-input');
  const btnGraphSearch = document.getElementById('btn-graph-search');
  const graphMinCitations = document.getElementById('graph-min-citations');

  // Comparison & Privacy & Source Search Elements
  const compareDocASelect = document.getElementById('compare-doc-a');
  const compareDocBSelect = document.getElementById('compare-doc-b');
  const btnRunCompare = document.getElementById('btn-run-compare');
  const compareOutput = document.getElementById('compare-output');

  const customRedactTermsInput = document.getElementById('custom-redact-terms');
  const btnRunPrivacyScan = document.getElementById('btn-run-privacy-scan');
  const btnDownloadRedacted = document.getElementById('btn-download-redacted');
  const privacyAuditOutput = document.getElementById('privacy-audit-output');

  const rawSearchInput = document.getElementById('raw-search-input');
  const btnRawPrev = document.getElementById('btn-raw-prev');
  const btnRawNext = document.getElementById('btn-raw-next');
  const rawSearchCount = document.getElementById('raw-search-count');
  let activeSourceMatchIdx = 0;

  // Initialize Relational Knowledge Tree Engine
  let knowledgeGraph = null;
  if (typeof RelationalKnowledgeGraph === 'function') {
    knowledgeGraph = new RelationalKnowledgeGraph('knowledge-graph-canvas');
    knowledgeGraph.onSelectCallback = (node) => {
      inspectNodeDossier(node);
    };
    knowledgeGraph.onZoomChangeCallback = (pct) => {
      if (graphZoomLevelEl) graphZoomLevelEl.textContent = `${pct}%`;
    };
  }

  // Configure PDF.js worker if available
  if (window.pdfjsLib) {
    try {
      pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    } catch (e) {
      console.warn('PDF.js worker initialization notice:', e);
    }
  }

  // Theme Toggle (Institutional Light / Dark Mode)
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'light';
      const next = current === 'light' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', next);

      if (themeLabel) {
        themeLabel.textContent = next === 'light' ? 'Dark Mode' : 'Light Mode';
      }
      if (knowledgeGraph) {
        knowledgeGraph.requestRender();
      }
    });
  }

  // Tab Switching
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const targetId = tab.getAttribute('data-tab');
      tabs.forEach(t => t.classList.remove('active'));
      panels.forEach(p => p.classList.remove('active'));

      tab.classList.add('active');
      const activePanel = document.getElementById(`panel-${targetId}`);
      if (activePanel) activePanel.classList.add('active');

      if (targetId === 'graph' && knowledgeGraph) {
        setTimeout(() => {
          knowledgeGraph.resize();
          knowledgeGraph.fitToView();
        }, 30);
      } else if (targetId === 'compare') {
        renderComparison();
      } else if (targetId === 'privacy') {
        renderPrivacyAudit();
      }
    });
  });

  function switchTab(tabId) {
    const targetTab = document.querySelector(`.tab-link[data-tab="${tabId}"]`);
    if (targetTab) targetTab.click();
  }

  // Drag and Drop Ingestion Handlers
  if (dropzone) {
    dropzone.addEventListener('click', () => fileInput.click());
    dropzone.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        fileInput.click();
      }
    });
    dropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropzone.classList.add('dragover');
    });
    dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
    dropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropzone.classList.remove('dragover');
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        handleMultipleFiles(e.dataTransfer.files);
      }
    });
  }

  if (fileInput) {
    fileInput.addEventListener('change', (e) => {
      if (e.target.files && e.target.files.length > 0) {
        handleMultipleFiles(e.target.files);
      }
    });
  }

  async function handleMultipleFiles(fileList) {
    for (let i = 0; i < fileList.length; i++) {
      await handleFileSelection(fileList[i]);
    }
  }

  // Preloaded Context File Selection Handlers
  if (sampleShiningBtn) {
    sampleShiningBtn.addEventListener('click', () => {
      loadSample('the_shining');
    });
  }

  if (sampleFrankensteinBtn) {
    sampleFrankensteinBtn.addEventListener('click', () => {
      loadSample('frankenstein');
    });
  }

  if (sampleCurrentEventsBtn) {
    sampleCurrentEventsBtn.addEventListener('click', () => {
      loadSample('current_events');
    });
  }

  function setActiveSampleButton(activeDocId) {
    document.querySelectorAll('.btn-sample').forEach(b => {
      const btnDocId = b.getAttribute('data-doc-id') || b.id;
      if (btnDocId === activeDocId) {
        b.classList.add('active');
      } else {
        b.classList.remove('active');
      }
    });
  }

  function loadSample(key) {
    const sample = window.PRELOADED_SAMPLES ? window.PRELOADED_SAMPLES[key] : null;
    if (!sample) return;

    const btnMap = {
      the_shining: 'sample-the-shining',
      frankenstein: 'sample-frankenstein',
      current_events: 'sample-current-events'
    };

    const docId = `sample:${key}`;
    showLoadingState(`Parsing reference dossier "${sample.filename}"...`);
    setTimeout(() => {
      const existing = corpusStore.get(docId);
      currentDocument = existing ? existing : {
        ...createEmptyDoc(),
        id: docId,
        title: sample.title,
        filename: sample.filename,
        pages: sample.pages,
        rawText: sample.text
      };
      analyzeCurrentDocument();
      setActiveSampleButton(btnMap[key] || '');
      hideLoadingState();
    }, 30);
  }

  // Handle User Uploaded File (PDF, DOCX, TXT, MD, CSV, HTML)
  async function handleFileSelection(file) {
    if (!file) return;

    const lowerName = file.name.toLowerCase();
    const isPdf = file.type === 'application/pdf' || lowerName.endsWith('.pdf');
    const isDocx = lowerName.endsWith('.docx');
    const isHtml = lowerName.endsWith('.html') || lowerName.endsWith('.htm');
    const isCsv = lowerName.endsWith('.csv');

    showLoadingState(`Extracting textual content from ${file.name}...`);

    try {
      const buffer = await file.arrayBuffer();
      let extractedText = '';
      let pageCount = 1;

      if (isPdf) {
        const pdfRes = await extractPdfWithTimeout(buffer, 4000);
        if (pdfRes && pdfRes.text && pdfRes.text.trim().length >= 50) {
          extractedText = pdfRes.text;
          pageCount = pdfRes.pages || 1;
        } else {
          const fallbackRes = await fallbackExtractPdfText(buffer);
          extractedText = fallbackRes.text;
          pageCount = fallbackRes.pages || 1;
        }
      } else if (isDocx) {
        extractedText = await extractDocxText(buffer);
      } else if (isHtml) {
        const rawHtml = new TextDecoder('utf-8').decode(buffer);
        extractedText = extractHtmlText(rawHtml);
      } else if (isCsv) {
        const rawCsv = new TextDecoder('utf-8').decode(buffer);
        extractedText = extractCsvText(rawCsv);
      } else {
        extractedText = new TextDecoder('utf-8').decode(buffer);
      }

      if (!extractedText || extractedText.trim().length < 20) {
        extractedText = "Unable to decode text stream from this file. The document may be an image-only scan or encrypted.";
      }

      const docId = `upload:${file.name}:${file.size}`;
      currentDocument = {
        ...createEmptyDoc(),
        id: docId,
        title: file.name.replace(/\.[^/.]+$/, ''),
        filename: file.name,
        pages: pageCount,
        rawText: extractedText
      };

      analyzeCurrentDocument();
      addUploadedCorpusButton(currentDocument);
      setActiveSampleButton(docId);
    } catch (err) {
      console.error('File parsing error:', err);
      alert('Error extracting file content: ' + err.message);
    } finally {
      hideLoadingState();
    }
  }

  function addUploadedCorpusButton(doc) {
    if (!corpusListEl) return;
    let existing = corpusListEl.querySelector(`[data-doc-id="${CSS.escape(doc.id)}"]`);
    if (!existing) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-sample';
      btn.setAttribute('data-doc-id', doc.id);
      btn.innerHTML = `
        <span class="sample-bullet"></span>
        <div class="sample-meta">
          <div class="sample-name">${escapeHtml(doc.filename)}</div>
          <div class="sample-desc">Uploaded Dossier • ${doc.pages} ${doc.pages === 1 ? 'Page' : 'Pages'}</div>
        </div>
      `;
      btn.addEventListener('click', () => {
        const stored = corpusStore.get(doc.id);
        if (stored) {
          currentDocument = stored;
          analyzeCurrentDocument();
          setActiveSampleButton(doc.id);
        }
      });
      corpusListEl.appendChild(btn);
    }
  }

  // Pure-JS DOCX Parser (Local ZIP Header + DeflateRaw + XML Text Extraction)
  async function extractDocxText(buffer) {
    const bytes = new Uint8Array(buffer);
    const view = new DataView(buffer);
    let offset = 0;

    while (offset + 30 < bytes.length) {
      // ZIP local file header signature: 0x04034b50
      if (view.getUint32(offset, true) !== 0x04034b50) {
        offset++;
        continue;
      }

      const method = view.getUint16(offset + 8, true);
      const compSize = view.getUint32(offset + 18, true);
      const nameLen = view.getUint16(offset + 26, true);
      const extraLen = view.getUint16(offset + 28, true);
      const nameStart = offset + 30;
      const fileName = new TextDecoder('utf-8').decode(bytes.slice(nameStart, nameStart + nameLen));
      const dataStart = nameStart + nameLen + extraLen;

      if (fileName === 'word/document.xml' && compSize > 0) {
        const compressedData = bytes.slice(dataStart, dataStart + compSize);
        let xmlStr = '';
        if (method === 0) {
          xmlStr = new TextDecoder('utf-8').decode(compressedData);
        } else if (method === 8) {
          const ds = new DecompressionStream('deflate-raw');
          const writer = ds.writable.getWriter();
          writer.write(compressedData);
          writer.close();
          const buf = await new Response(ds.readable).arrayBuffer();
          xmlStr = new TextDecoder('utf-8').decode(buf);
        }
        return parseDocxXml(xmlStr);
      }

      offset = dataStart + Math.max(1, compSize);
    }
    return '';
  }

  function parseDocxXml(xmlStr) {
    if (!xmlStr) return '';
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlStr, 'application/xml');
    const paragraphs = xmlDoc.getElementsByTagName('w:p');
    const lines = [];
    for (let p of paragraphs) {
      const texts = p.getElementsByTagName('w:t');
      let line = '';
      for (let t of texts) {
        line += t.textContent || '';
      }
      if (line.trim()) lines.push(line.trim());
    }
    return lines.join('\n\n');
  }

  function extractHtmlText(rawHtml) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(rawHtml, 'text/html');
    doc.querySelectorAll('script, style, noscript, svg').forEach(el => el.remove());
    return (doc.body ? doc.body.textContent : '')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  function extractCsvText(rawCsv) {
    const rows = rawCsv.split(/\r?\n/).filter(r => r.trim().length > 0);
    if (rows.length === 0) return '';
    const headers = rows[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
    return rows.slice(1).map(row => {
      const cols = row.split(',').map(c => c.trim().replace(/^"|"$/g, ''));
      return cols.map((val, idx) => headers[idx] ? `${headers[idx]}: ${val}` : val).join('; ') + '.';
    }).join('\n');
  }

  // PDF.js extraction with 4-second race timeout
  async function extractPdfWithTimeout(buffer, timeoutMs) {
    if (!window.pdfjsLib) return null;

    try {
      const parsePromise = (async () => {
        const loadingTask = pdfjsLib.getDocument({ data: buffer });
        const pdfDoc = await loadingTask.promise;
        const pageCount = pdfDoc.numPages;

        const textParts = [];
        for (let i = 1; i <= pageCount; i++) {
          const page = await pdfDoc.getPage(i);
          const textContent = await page.getTextContent();
          const pageString = textContent.items.map(item => item.str).join(' ');
          textParts.push(`[Page ${i}]\n${pageString}`);
        }
        return { text: textParts.join('\n\n'), pages: pageCount };
      })();

      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('PDF.js execution timeout')), timeoutMs)
      );

      return await Promise.race([parsePromise, timeoutPromise]);
    } catch (e) {
      console.warn('PDF.js unavailable or timed out; activating native stream decoder:', e);
      return null;
    }
  }

  // Native DecompressionStream for offline FlateDecode PDF streams
  async function decompressFlate(uint8Data) {
    try {
      const ds = new DecompressionStream('deflate');
      const writer = ds.writable.getWriter();
      writer.write(uint8Data);
      writer.close();
      const buf = await new Response(ds.readable).arrayBuffer();
      return new TextDecoder('latin1').decode(buf);
    } catch (e1) {
      try {
        const dsRaw = new DecompressionStream('deflate-raw');
        const writer = dsRaw.writable.getWriter();
        writer.write(uint8Data);
        writer.close();
        const buf = await new Response(dsRaw.readable).arrayBuffer();
        return new TextDecoder('latin1').decode(buf);
      } catch (e2) {
        return null;
      }
    }
  }

  // Fallback direct text stream extractor (100% offline)
  async function fallbackExtractPdfText(buffer) {
    const bytes = new Uint8Array(buffer);
    const rawBinary = new TextDecoder('latin1').decode(bytes);
    const pageMatches = rawBinary.match(/\/Type\s*\/Page\b/g);
    const pages = pageMatches ? pageMatches.length : 1;
    let extractedWords = [];

    const streamRegex = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
    let streamMatch;

    while ((streamMatch = streamRegex.exec(rawBinary)) !== null) {
      const streamContent = streamMatch[1];
      let streamText = streamContent;

      const streamBytes = new Uint8Array(streamContent.length);
      for (let i = 0; i < streamContent.length; i++) {
        streamBytes[i] = streamContent.charCodeAt(i);
      }

      const decompressed = await decompressFlate(streamBytes);
      if (decompressed) {
        streamText = decompressed;
      }

      if (streamText.includes('Tj') || streamText.includes('TJ') || streamText.includes('ET')) {
        const strRegex = /\(((?:[^()\\]|\\.)*)\)\s*(?:Tj|'|")/g;
        let match;
        while ((match = strRegex.exec(streamText)) !== null) {
          extractedWords.push(cleanPdfString(match[1]));
        }

        const arrayRegex = /\[(.*?)\]\s*TJ/g;
        while ((match = arrayRegex.exec(streamText)) !== null) {
          const innerStrRegex = /\(((?:[^()\\]|\\.)*)\)/g;
          let subMatch;
          while ((subMatch = innerStrRegex.exec(match[1])) !== null) {
            extractedWords.push(cleanPdfString(subMatch[1]));
          }
        }
      }
    }

    if (extractedWords.length > 20) {
      return { text: extractedWords.join(' '), pages };
    }

    const directRegex = /\(((?:[^()\\]|\\.)*)\)/g;
    let directMatch;
    while ((directMatch = directRegex.exec(rawBinary)) !== null) {
      let cleaned = cleanPdfString(directMatch[1]);
      if (cleaned.length > 2 && /[a-zA-Z]/.test(cleaned)) {
        extractedWords.push(cleaned);
      }
    }

    return { text: extractedWords.join(' '), pages };
  }

  function cleanPdfString(s) {
    return s
      .replace(/\\([()\\])/g, '$1')
      .replace(/\\n/g, ' ')
      .replace(/\\r/g, ' ')
      .replace(/\\t/g, ' ')
      .trim();
  }

  // ==========================================================================
  // Primary Document Intelligence Pipeline
  // ==========================================================================
  function analyzeDocumentIntoObject(docObj) {
    const analyzer = window.documentAnalyzer;
    if (!analyzer || !docObj) return;

    const clean = analyzer.cleanText(docObj.rawText);
    docObj.cleanText = clean;

    const depth = summaryDepthSelect ? parseInt(summaryDepthSelect.value, 10) || 5 : 5;
    docObj.summary = analyzer.generateSummary(clean, depth, Math.min(6, depth));
    docObj.dates = analyzer.extractImportantDates(clean);
    docObj.names = analyzer.extractImportantNames(clean, { customExclusions, aliasMap });
    docObj.topics = analyzer.generateConnectedTopics(clean);
    docObj.telemetry = analyzer.computeTelemetry(clean, docObj.dates, docObj.names);

    if (docObj.id) {
      corpusStore.set(docObj.id, docObj);
    }
  }

  function analyzeCurrentDocument() {
    analyzeDocumentIntoObject(currentDocument);

    const words = currentDocument.telemetry ? currentDocument.telemetry.totalWords : 0;
    const readingTime = Math.max(1, Math.ceil(words / 220));

    if (docTitleEl) docTitleEl.textContent = currentDocument.filename || "Uploaded File";
    if (docPagesEl) docPagesEl.textContent = `${currentDocument.pages} ${currentDocument.pages === 1 ? 'page' : 'pages'}`;
    if (docWordsEl) docWordsEl.textContent = `${words.toLocaleString()} words`;
    if (docTimeEl) docTimeEl.textContent = `~${readingTime} min`;
    if (docGradeEl && currentDocument.telemetry) docGradeEl.textContent = `Grade ${currentDocument.telemetry.fkGrade}`;
    if (docDiversityEl && currentDocument.telemetry) docDiversityEl.textContent = `${currentDocument.telemetry.lexicalDiversity}%`;

    renderSummary(currentDocument.summary);
    renderTelemetryDashboard(currentDocument.telemetry);
    renderDates(currentDocument.dates);
    renderNames(currentDocument.names);
    populateAliasDropdowns(currentDocument.names);
    renderTopics(currentDocument.topics);

    if (knowledgeGraph) {
      knowledgeGraph.buildFromDocument(currentDocument, window.documentAnalyzer);
      populatePathTracerDropdowns();
    }

    executeCustomPromptAction();
    renderPrivacyAudit();
    renderSourceViewer(rawSearchInput ? rawSearchInput.value : '');
    refreshCorpusDropdowns();
  }

  // Summary Depth Listener
  if (summaryDepthSelect) {
    summaryDepthSelect.addEventListener('change', () => {
      if (!currentDocument.cleanText) return;
      const depth = parseInt(summaryDepthSelect.value, 10) || 5;
      currentDocument.summary = window.documentAnalyzer.generateSummary(currentDocument.cleanText, depth, Math.min(6, depth));
      renderSummary(currentDocument.summary);
    });
  }

  // ==========================================================================
  // Alias Merging & Entity Cleanup Controls
  // ==========================================================================
  function populateAliasDropdowns(names) {
    if (!aliasSourceSelect || !aliasTargetSelect) return;
    aliasSourceSelect.innerHTML = '<option value="">Source Entity...</option>';
    aliasTargetSelect.innerHTML = '<option value="">Target Entity...</option>';
    for (let n of (names || [])) {
      const o1 = document.createElement('option');
      o1.value = n.name;
      o1.textContent = n.name;
      aliasSourceSelect.appendChild(o1);

      const o2 = document.createElement('option');
      o2.value = n.name;
      o2.textContent = n.name;
      aliasTargetSelect.appendChild(o2);
    }
  }

  if (btnMergeAlias) {
    btnMergeAlias.addEventListener('click', () => {
      const src = aliasSourceSelect ? aliasSourceSelect.value : '';
      const tgt = aliasTargetSelect ? aliasTargetSelect.value : '';
      if (!src || !tgt || src === tgt) {
        alert('Select two distinct entities to merge.');
        return;
      }
      aliasMap.set(src.toLowerCase(), tgt);
      analyzeCurrentDocument();
    });
  }

  if (btnResetAliases) {
    btnResetAliases.addEventListener('click', () => {
      customExclusions.clear();
      aliasMap.clear();
      analyzeCurrentDocument();
    });
  }

  // ==========================================================================
  // Relational Knowledge Tree Controls, Path-Tracer & Annotations
  // ==========================================================================
  function populatePathTracerDropdowns() {
    if (!pathStartSelect || !pathTargetSelect || !knowledgeGraph) return;

    pathStartSelect.innerHTML = '<option value="">Select Origin Entity...</option>';
    pathTargetSelect.innerHTML = '<option value="">Select Destination Entity...</option>';

    const sortedNodes = [...(knowledgeGraph.entityNodes || [])].sort((a, b) => a.label.localeCompare(b.label));

    for (let node of sortedNodes) {
      const opt1 = document.createElement('option');
      opt1.value = node.id;
      opt1.textContent = `${node.label} (${node.sublabel || node.type})`;
      pathStartSelect.appendChild(opt1);

      const opt2 = document.createElement('option');
      opt2.value = node.id;
      opt2.textContent = `${node.label} (${node.sublabel || node.type})`;
      pathTargetSelect.appendChild(opt2);
    }
  }

  if (btnTracePath) {
    btnTracePath.addEventListener('click', () => {
      if (!knowledgeGraph) return;
      const startId = pathStartSelect.value;
      const targetId = pathTargetSelect.value;

      if (!startId || !targetId) {
        alert("Please select both an Origin Entity and a Destination Entity to trace.");
        return;
      }
      if (startId === targetId) {
        alert("Origin and Destination entities must be different.");
        return;
      }

      const result = knowledgeGraph.tracePath(startId, targetId);
      if (!pathTraceOutput) return;
      pathTraceOutput.style.display = 'block';

      if (!result || !result.path || result.path.length === 0) {
        pathTraceOutput.innerHTML = `
          <div style="color: var(--status-notice); font-weight: 600;">No Relational Path Found</div>
          <p style="margin-top: 0.35rem; color: var(--text-muted);">No direct or indirect co-occurrence link connects these two entities within the parsed text threshold.</p>
        `;
      } else {
        let html = `
          <div style="font-weight: 700; color: var(--accent-primary); margin-bottom: 0.4rem;">
            Relational Path Confirmed (${result.steps.length} ${result.steps.length === 1 ? 'Hop' : 'Hops'}):
          </div>
        `;
        result.steps.forEach((step, idx) => {
          html += `
            <div class="path-step-item">
              <div><strong>Step ${idx + 1}:</strong> <span class="path-node-highlight">${escapeHtml(step.from.label)}</span> &rarr; <span class="path-node-highlight">${escapeHtml(step.to.label)}</span></div>
              <div style="font-size: 0.725rem; color: var(--text-muted); margin-top: 0.2rem; font-style: italic;">
                "${escapeHtml(step.snippet)}"
              </div>
            </div>
          `;
        });
        pathTraceOutput.innerHTML = html;
      }
    });
  }

  function inspectNodeDossier(node) {
    if (!nodeInspectorContent || !knowledgeGraph || !node) return;

    const connectedNeighbors = [];
    const citedSnippets = [];

    if (node.citationSnippet) {
      citedSnippets.push(node.citationSnippet);
    }

    for (let link of (knowledgeGraph.crossLinks || [])) {
      if (link.source === node) {
        connectedNeighbors.push(link.target.label);
        if (link.snippet) citedSnippets.push(link.snippet);
      } else if (link.target === node) {
        connectedNeighbors.push(link.source.label);
        if (link.snippet) citedSnippets.push(link.snippet);
      }
    }

    if (node.children && node.children.length > 0) {
      node.children.forEach(ch => connectedNeighbors.push(ch.label));
    }

    const uniqueNeighbors = [...new Set(connectedNeighbors)];
    const uniqueSnippets = [...new Set(citedSnippets)].slice(0, 3);
    const existingNote = (currentDocument.annotations && currentDocument.annotations[node.id]) || '';

    let html = `
      <div style="margin-bottom: 0.45rem;">
        <span style="font-weight: 700; font-size: 0.95rem; color: var(--text-primary);">${escapeHtml(node.label)}</span>
        <span style="font-size: 0.7rem; color: var(--accent-primary); margin-left: 0.4rem; text-transform: uppercase;">[${escapeHtml(node.sublabel || node.type)}]</span>
      </div>
      <div style="font-size: 0.75rem; color: var(--text-muted); margin-bottom: 0.5rem;">
        Branch: <strong>${escapeHtml(node.parent ? node.parent.label : 'Root Trunk')}</strong> • Cross-Links: <strong>${uniqueNeighbors.length}</strong>
      </div>
      <div style="margin-bottom: 0.5rem;">
        <strong>Connected Lineage &amp; Co-Occurrences:</strong>
        <div style="display: flex; flex-wrap: wrap; gap: 0.25rem; margin-top: 0.3rem;">
          ${uniqueNeighbors.slice(0, 8).map(n => `<span style="background: var(--bg-surface); border: 1px solid var(--border-default); padding: 0.1rem 0.4rem; border-radius: 2px; font-size: 0.7rem;">${escapeHtml(n)}</span>`).join('') || '<span style="color: var(--text-muted);">None detected</span>'}
        </div>
      </div>
      <div style="margin-bottom: 0.65rem;">
        <strong>Verifiable Textual Citations:</strong>
        <div style="margin-top: 0.3rem; display: flex; flex-direction: column; gap: 0.35rem;">
          ${uniqueSnippets.map(s => `
            <div style="background: var(--bg-surface); border: 1px solid var(--border-subtle); border-left: 2px solid var(--accent-primary); padding: 0.35rem 0.5rem; font-size: 0.725rem; font-style: italic;">
              "${escapeHtml(s)}"
              <button type="button" class="btn-locate-source" data-locate="${escapeHtml(s.slice(0, 70))}">[Locate]</button>
            </div>
          `).join('') || '<div style="color: var(--text-muted); font-size: 0.725rem;">Structural category branch node.</div>'}
        </div>
      </div>
      <div>
        <strong>Researcher Note:</strong>
        <textarea id="node-annotation-input" class="node-note-textarea" placeholder="Add research note (exported in Markdown/JSON)...">${escapeHtml(existingNote)}</textarea>
        <button id="btn-save-node-note" class="btn-action-sm" type="button" style="margin-top: 0.35rem;">Save Node Note</button>
      </div>
    `;

    nodeInspectorContent.innerHTML = html;

    const saveBtn = document.getElementById('btn-save-node-note');
    const noteInput = document.getElementById('node-annotation-input');
    if (saveBtn && noteInput) {
      saveBtn.addEventListener('click', () => {
        if (!currentDocument.annotations) currentDocument.annotations = {};
        const val = noteInput.value.trim();
        if (val) {
          currentDocument.annotations[node.id] = val;
        } else {
          delete currentDocument.annotations[node.id];
        }
        knowledgeGraph.setAnnotations(currentDocument.annotations);
        saveBtn.textContent = '[Saved]';
        setTimeout(() => { saveBtn.textContent = 'Save Node Note'; }, 1200);
      });
    }
  }

  // Graph Viewport, Search, Filter & Image Exports
  if (btnGraphZoomIn) btnGraphZoomIn.addEventListener('click', () => knowledgeGraph && knowledgeGraph.zoomIn());
  if (btnGraphZoomOut) btnGraphZoomOut.addEventListener('click', () => knowledgeGraph && knowledgeGraph.zoomOut());
  if (btnGraphZoom100) btnGraphZoom100.addEventListener('click', () => knowledgeGraph && knowledgeGraph.setZoom(1.0));
  if (btnGraphReset) btnGraphReset.addEventListener('click', () => {
    if (graphSearchInput) graphSearchInput.value = '';
    if (graphMinCitations) graphMinCitations.value = '1';
    if (knowledgeGraph) {
      knowledgeGraph.setFilter({ minCitations: 1, searchQuery: '' });
      knowledgeGraph.resetView();
    }
  });

  if (btnGraphSearch && graphSearchInput) {
    const runSearch = () => {
      if (!knowledgeGraph) return;
      const found = knowledgeGraph.focusNodeByQuery(graphSearchInput.value);
      if (!found && graphSearchInput.value.trim()) {
        alert(`No node matching "${graphSearchInput.value.trim()}" found in the active Knowledge Tree.`);
      }
    };
    btnGraphSearch.addEventListener('click', runSearch);
    graphSearchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        runSearch();
      }
    });
  }

  if (graphMinCitations) {
    graphMinCitations.addEventListener('change', () => {
      if (!knowledgeGraph) return;
      knowledgeGraph.setFilter({ minCitations: parseInt(graphMinCitations.value, 10) || 1 });
    });
  }

  if (btnGraphExportPng) {
    btnGraphExportPng.addEventListener('click', () => {
      if (!knowledgeGraph || !currentDocument.cleanText) return;
      const dataUrl = knowledgeGraph.exportPNG();
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `${currentDocument.filename || 'dossier'}-knowledge-tree.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    });
  }

  if (btnGraphExportSvg) {
    btnGraphExportSvg.addEventListener('click', () => {
      if (!knowledgeGraph || !currentDocument.cleanText) return;
      const svgStr = knowledgeGraph.exportSVG();
      downloadFile(svgStr, `${currentDocument.filename || 'dossier'}-knowledge-tree.svg`, 'image/svg+xml');
    });
  }

  // ==========================================================================
  // Multi-Document Corpus Comparison
  // ==========================================================================
  function refreshCorpusDropdowns() {
    if (!compareDocASelect || !compareDocBSelect) return;
    const docs = Array.from(corpusStore.values());
    if (compareBadge) compareBadge.textContent = `${docs.length} Docs`;

    const prevA = compareDocASelect.value;
    const prevB = compareDocBSelect.value;

    compareDocASelect.innerHTML = '';
    compareDocBSelect.innerHTML = '';

    docs.forEach(d => {
      const oA = document.createElement('option');
      oA.value = d.id;
      oA.textContent = d.filename || d.title;
      compareDocASelect.appendChild(oA);

      const oB = document.createElement('option');
      oB.value = d.id;
      oB.textContent = d.filename || d.title;
      compareDocBSelect.appendChild(oB);
    });

    if (prevA && corpusStore.has(prevA)) compareDocASelect.value = prevA;
    if (prevB && corpusStore.has(prevB)) {
      compareDocBSelect.value = prevB;
    } else if (docs.length > 1) {
      compareDocBSelect.value = docs[1].id;
    }
  }

  function renderComparison() {
    if (!compareOutput || !compareDocASelect || !compareDocBSelect) return;
    const docA = corpusStore.get(compareDocASelect.value);
    const docB = corpusStore.get(compareDocBSelect.value);

    if (!docA || !docB) {
      compareOutput.innerHTML = '<div class="empty-inst-state"><p class="empty-inst-text">Load at least two documents into the session corpus to run a comparison.</p></div>';
      return;
    }

    const cmp = window.documentAnalyzer.compareDocuments(docA, docB);
    if (!cmp) return;

    let html = `
      <div class="compare-summary-banner">
        <strong>Corpus Similarity Index:</strong> ${cmp.similarityScore}% salient vocabulary overlap between <strong>${escapeHtml(docA.filename)}</strong> and <strong>${escapeHtml(docB.filename)}</strong>.
        • Shared Figures: <strong>${cmp.sharedEntities.length}</strong> • Shared Dates: <strong>${cmp.sharedDates.length}</strong>
      </div>

      <div class="compare-columns">
        <div class="compare-card">
          <h4>Shared Entities (${cmp.sharedEntities.length})</h4>
          ${cmp.sharedEntities.length === 0 ? '<p style="font-size:0.775rem;color:var(--text-muted);">No overlapping named figures found.</p>' : `
            <table class="compare-table">
              <thead><tr><th>Entity</th><th>Doc A</th><th>Doc B</th></tr></thead>
              <tbody>
                ${cmp.sharedEntities.map(e => `<tr><td><strong>${escapeHtml(e.name)}</strong></td><td>${e.countA}x</td><td>${e.countB}x</td></tr>`).join('')}
              </tbody>
            </table>
          `}
        </div>

        <div class="compare-card">
          <h4>Shared Chronological Dates (${cmp.sharedDates.length})</h4>
          ${cmp.sharedDates.length === 0 ? '<p style="font-size:0.775rem;color:var(--text-muted);">No identical dates found across both documents.</p>' : `
            <ul style="padding-left:1.1rem;font-size:0.775rem;">
              ${cmp.sharedDates.map(d => `<li style="margin-bottom:0.35rem;"><strong>${escapeHtml(d.date)}</strong></li>`).join('')}
            </ul>
          `}
        </div>
      </div>

      <div class="compare-columns">
        <div class="compare-card">
          <h4>Unique to ${escapeHtml(docA.filename)}</h4>
          <p style="font-size:0.725rem;color:var(--text-muted);margin-bottom:0.4rem;">Key Figures &amp; Quantitative Claims</p>
          <div style="display:flex;flex-wrap:wrap;gap:0.25rem;margin-bottom:0.55rem;">
            ${cmp.uniqueA.map(e => `<span class="thematic-tag-pill">${escapeHtml(e.name)} (${e.occurrences})</span>`).join('') || '<span style="font-size:0.75rem;color:var(--text-muted);">None</span>'}
          </div>
          ${cmp.claimsA.slice(0, 3).map(c => `<div class="figure-quote-box" style="margin-bottom:0.35rem;">${escapeHtml(c)}</div>`).join('')}
        </div>

        <div class="compare-card">
          <h4>Unique to ${escapeHtml(docB.filename)}</h4>
          <p style="font-size:0.725rem;color:var(--text-muted);margin-bottom:0.4rem;">Key Figures &amp; Quantitative Claims</p>
          <div style="display:flex;flex-wrap:wrap;gap:0.25rem;margin-bottom:0.55rem;">
            ${cmp.uniqueB.map(e => `<span class="thematic-tag-pill">${escapeHtml(e.name)} (${e.occurrences})</span>`).join('') || '<span style="font-size:0.75rem;color:var(--text-muted);">None</span>'}
          </div>
          ${cmp.claimsB.slice(0, 3).map(c => `<div class="figure-quote-box" style="margin-bottom:0.35rem;">${escapeHtml(c)}</div>`).join('')}
        </div>
      </div>
    `;
    compareOutput.innerHTML = html;
  }

  if (btnRunCompare) btnRunCompare.addEventListener('click', renderComparison);

  // ==========================================================================
  // Privacy & PII Audit / Redactor
  // ==========================================================================
  function getCustomRedactTerms() {
    if (!customRedactTermsInput || !customRedactTermsInput.value.trim()) return [];
    return customRedactTermsInput.value.split(',').map(t => t.trim()).filter(Boolean);
  }

  function renderPrivacyAudit() {
    if (!privacyAuditOutput || !currentDocument.cleanText) return;
    const customTerms = getCustomRedactTerms();
    const findings = window.documentAnalyzer.scanSensitiveData(currentDocument.cleanText, customTerms);
    const totalMatches = findings.reduce((acc, f) => acc + f.count, 0);

    if (privacyBadge) privacyBadge.textContent = totalMatches.toString();

    let html = '';
    if (totalMatches === 0) {
      html += `<div class="privacy-clean-banner">Zero high-risk PII patterns (emails, phone numbers, SSNs, IPv4s, account numbers) detected in this document.</div>`;
    } else {
      findings.forEach(f => {
        if (f.count === 0) return;
        html += `
          <div class="privacy-finding-card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.25rem;">
              <strong>${escapeHtml(f.type)} &rarr; ${escapeHtml(f.replacement)}</strong>
              <span class="figure-count">${f.count} ${f.count === 1 ? 'match' : 'matches'}</span>
            </div>
            <div style="font-size:0.75rem;color:var(--text-muted);margin-bottom:0.25rem;">
              Masked Preview: <code>${escapeHtml(f.maskedSamples.join(', '))}</code>
            </div>
            <div style="font-size:0.75rem;font-style:italic;color:var(--text-secondary);">"${escapeHtml(f.snippet)}"</div>
          </div>
        `;
      });
    }

    const redactedPreview = window.documentAnalyzer.redactText(currentDocument.cleanText, customTerms);
    html += `
      <div class="panel-title-row" style="margin-top:0.9rem;">
        <h4 class="panel-title" style="font-size:0.9rem;">Redacted Document Preview</h4>
      </div>
      <div class="redacted-preview-box">${escapeHtml(redactedPreview.slice(0, 4500))}${redactedPreview.length > 4500 ? '\n\n[Preview truncated — click Download Redacted (.txt) for full scrubbed output]' : ''}</div>
    `;
    privacyAuditOutput.innerHTML = html;
  }

  if (btnRunPrivacyScan) btnRunPrivacyScan.addEventListener('click', renderPrivacyAudit);
  if (btnDownloadRedacted) {
    btnDownloadRedacted.addEventListener('click', () => {
      if (!currentDocument.cleanText) return;
      const scrubbed = window.documentAnalyzer.redactText(currentDocument.cleanText, getCustomRedactTerms());
      downloadFile(scrubbed, `${currentDocument.filename || 'document'}-redacted.txt`, 'text/plain');
    });
  }

  // ==========================================================================
  // Source Text Archive Live Search & Click-to-Locate Verification
  // ==========================================================================
  function renderSourceViewer(query = '', isExactJump = false) {
    const rawTextViewer = document.getElementById('raw-text-viewer');
    if (!rawTextViewer) return;

    const clean = currentDocument.cleanText || '';
    const trimmed = query.trim();
    if (!trimmed) {
      rawTextViewer.textContent = clean;
      if (rawSearchCount) rawSearchCount.textContent = '0 matches';
      return;
    }

    const escapedTerm = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${escapedTerm})`, 'gi');
    let matchCount = 0;

    const safeHtml = escapeHtml(clean).replace(regex, (m) => {
      const idx = matchCount++;
      const cls = idx === 0 ? 'source-active-highlight' : '';
      return `<mark class="${cls}" data-match-idx="${idx}">${m}</mark>`;
    });

    rawTextViewer.innerHTML = safeHtml;
    activeSourceMatchIdx = 0;
    if (rawSearchCount) rawSearchCount.textContent = `${matchCount} ${matchCount === 1 ? 'match' : 'matches'}`;

    if (matchCount > 0) {
      const firstMark = rawTextViewer.querySelector('mark.source-active-highlight');
      if (firstMark) {
        setTimeout(() => firstMark.scrollIntoView({ behavior: isExactJump ? 'smooth' : 'auto', block: 'center' }), 40);
      }
    }
  }

  function stepSourceMatch(delta) {
    const rawTextViewer = document.getElementById('raw-text-viewer');
    if (!rawTextViewer) return;
    const marks = rawTextViewer.querySelectorAll('mark');
    if (marks.length === 0) return;

    marks[activeSourceMatchIdx]?.classList.remove('source-active-highlight');
    activeSourceMatchIdx = (activeSourceMatchIdx + delta + marks.length) % marks.length;
    const active = marks[activeSourceMatchIdx];
    active.classList.add('source-active-highlight');
    active.scrollIntoView({ behavior: 'smooth', block: 'center' });
    if (rawSearchCount) rawSearchCount.textContent = `${activeSourceMatchIdx + 1} / ${marks.length}`;
  }

  if (rawSearchInput) {
    rawSearchInput.addEventListener('input', () => renderSourceViewer(rawSearchInput.value));
  }
  if (btnRawPrev) btnRawPrev.addEventListener('click', () => stepSourceMatch(-1));
  if (btnRawNext) btnRawNext.addEventListener('click', () => stepSourceMatch(1));

  function locateInSource(snippet) {
    if (!snippet) return;
    const phrase = snippet.trim().slice(0, 65);
    if (rawSearchInput) rawSearchInput.value = phrase;
    switchTab('raw');
    renderSourceViewer(phrase, true);
  }

  // Global Event Delegation for [Locate] Citation Buttons
  document.addEventListener('click', (e) => {
    const locateBtn = e.target.closest('.btn-locate-source');
    if (locateBtn) {
      const snippet = locateBtn.getAttribute('data-locate');
      if (snippet) locateInSource(snippet);
      return;
    }
    const excludeBtn = e.target.closest('.btn-exclude-entity');
    if (excludeBtn) {
      const name = excludeBtn.getAttribute('data-exclude-name');
      if (name) {
        customExclusions.add(name.toLowerCase());
        analyzeCurrentDocument();
      }
    }
  });

  // ==========================================================================
  // Targeted Query Engine
  // ==========================================================================
  function executeCustomPromptAction() {
    const prompt = customPromptInput ? customPromptInput.value.trim() : '';
    const analyzer = window.documentAnalyzer;
    const container = document.getElementById('custom-result-container');
    if (!container) return;

    if (!prompt) {
      if (customBadge) customBadge.textContent = '0';
      container.innerHTML = `
        <div class="empty-inst-state">
          <h4 class="empty-inst-title">Targeted Query Engine Inactive</h4>
          <p class="empty-inst-text">Specify an analytical requirement or click one of the pre-configured heuristic chips on the left (e.g. <em>Financial Figures</em>, <em>Attributed Quotations</em>, or <em>Casualties &amp; Safety</em>) to isolate targeted textual propositions.</p>
        </div>
      `;
      return;
    }

    const result = analyzer.processUserPrompt(currentDocument.cleanText, prompt);
    currentDocument.customResult = result;

    if (!result || result.matches.length === 0) {
      if (customBadge) customBadge.textContent = '0';
      container.innerHTML = `
        <div class="query-report-header">
          <div class="query-report-title">Targeted Query: "${escapeHtml(prompt)}"</div>
          <div class="query-report-desc">No verifiable propositions matching these lexical criteria were discovered within the parsed document text.</div>
        </div>
      `;
    } else {
      if (customBadge) customBadge.textContent = result.matches.length.toString();
      let html = `
        <div class="query-report-header">
          <div class="query-report-title">${escapeHtml(result.category)}</div>
          <div class="query-report-desc">${escapeHtml(result.description)}</div>
        </div>
        <div class="query-match-list">
      `;
      for (let match of result.matches) {
        html += `
          <div class="query-match-card">
            ${match.html}
            <button type="button" class="btn-locate-source" data-locate="${escapeHtml(match.original.slice(0, 70))}">[Locate]</button>
          </div>
        `;
      }
      html += `</div>`;
      container.innerHTML = html;
    }
  }

  quickPromptChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const query = chip.getAttribute('data-prompt');
      if (customPromptInput) customPromptInput.value = query;
      executeCustomPromptAction();
      switchTab('custom');
    });
  });

  if (btnRunCustomAction) {
    btnRunCustomAction.addEventListener('click', () => {
      executeCustomPromptAction();
      switchTab('custom');
    });
  }

  if (btnCopySummary) {
    btnCopySummary.addEventListener('click', () => {
      if (!currentDocument.summary) return;
      const text = currentDocument.summary.bullets.map((b, i) => `${i + 1}. ${b}`).join('\n\n') + '\n\n' + currentDocument.summary.narrative;
      navigator.clipboard.writeText(text).then(() => {
        const origText = btnCopySummary.innerHTML;
        btnCopySummary.innerHTML = `<span>[Copied to Clipboard]</span>`;
        setTimeout(() => { btnCopySummary.innerHTML = origText; }, 1800);
      }).catch(err => console.warn('Clipboard write failure:', err));
    });
  }

  // ==========================================================================
  // Tab Panel Rendering Functions (Zero Emojis)
  // ==========================================================================
  function renderSummary(summaryData) {
    const bulletsEl = document.getElementById('summary-bullets');
    const narrativeEl = document.getElementById('summary-narrative');
    if (!bulletsEl || !narrativeEl) return;

    if (!summaryData || !summaryData.bullets || summaryData.bullets.length === 0) {
      bulletsEl.innerHTML = '<li class="briefing-item"><span class="briefing-body">No briefing available. Select a context dossier or upload a document.</span></li>';
      narrativeEl.textContent = '';
      return;
    }

    let bulletsHtml = '';
    summaryData.bullets.forEach((bullet, idx) => {
      bulletsHtml += `
        <li class="briefing-item">
          <span class="briefing-num">[${idx + 1}]</span>
          <span class="briefing-body">
            ${escapeHtml(bullet)}
            <button type="button" class="btn-locate-source" data-locate="${escapeHtml(bullet.slice(0, 70))}">[Locate]</button>
          </span>
        </li>
      `;
    });
    bulletsEl.innerHTML = bulletsHtml;
    narrativeEl.textContent = summaryData.narrative;
  }

  function renderTelemetryDashboard(tel) {
    const el = document.getElementById('telemetry-dashboard');
    if (!el || !tel) return;
    const maxQ = Math.max(...tel.quintiles, 1);

    el.innerHTML = `
      <div class="telemetry-kpi-grid">
        <div class="telemetry-kpi-card">
          <div class="telemetry-kpi-label">Flesch Reading Ease</div>
          <div class="telemetry-kpi-val">${tel.fleschEase} / 100</div>
        </div>
        <div class="telemetry-kpi-card">
          <div class="telemetry-kpi-label">Avg Sentence Length</div>
          <div class="telemetry-kpi-val">${tel.avgSentenceLen} words</div>
        </div>
        <div class="telemetry-kpi-card">
          <div class="telemetry-kpi-label">Unique Vocabulary</div>
          <div class="telemetry-kpi-val">${tel.uniqueWords.toLocaleString()}</div>
        </div>
        <div class="telemetry-kpi-card">
          <div class="telemetry-kpi-label">Monetary Figures</div>
          <div class="telemetry-kpi-val">${tel.monetaryCount}</div>
        </div>
        <div class="telemetry-kpi-card">
          <div class="telemetry-kpi-label">Attributed Quotes</div>
          <div class="telemetry-kpi-val">${tel.quoteCount}</div>
        </div>
      </div>
      <div class="density-chart-box">
        <div class="density-chart-title">Section Evidence Density (Entities, Dates &amp; Quantitative Signals Across Document Quintiles)</div>
        <div class="density-bars">
          ${tel.quintiles.map((val, i) => {
            const pct = Math.max(8, Math.round((val / maxQ) * 100));
            return `
              <div class="density-col" title="Section ${i + 1}: ${val} signals">
                <div class="density-bar-fill" style="height: ${pct}%;"></div>
                <span class="density-col-label">Q${i + 1} (${val})</span>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderDates(dates) {
    const listEl = document.getElementById('dates-list');
    if (datesBadge) datesBadge.textContent = dates.length.toString();
    if (!listEl) return;

    if (dates.length === 0) {
      listEl.innerHTML = '<div class="empty-inst-state"><p class="empty-inst-text">No chronological milestones detected in this document.</p></div>';
      return;
    }

    let html = '';
    dates.forEach(item => {
      html += `
        <div class="chronology-card">
          <div class="chronology-header">
            <span class="chronology-date">${escapeHtml(item.date)}</span>
            ${item.count > 1 ? `<span class="chronology-cite-count">(${item.count} citations)</span>` : ''}
          </div>
          <div class="chronology-snippet">
            ${escapeHtml(item.snippet)}
            <button type="button" class="btn-locate-source" data-locate="${escapeHtml(item.snippet.slice(0, 70))}">[Locate]</button>
          </div>
        </div>
      `;
    });
    listEl.innerHTML = html;
  }

  function renderNames(names) {
    const gridEl = document.getElementById('names-grid');
    if (namesBadge) namesBadge.textContent = names.length.toString();
    if (!gridEl) return;

    if (names.length === 0) {
      gridEl.innerHTML = '<div class="empty-inst-state"><p class="empty-inst-text">No notable key entities identified in this document.</p></div>';
      return;
    }

    let html = '';
    names.forEach(item => {
      html += `
        <div class="figure-card">
          <div class="figure-card-top">
            <span class="figure-name">${escapeHtml(item.name)}</span>
            <div style="display:flex;align-items:center;gap:0.35rem;">
              <span class="figure-count">${item.occurrences}x</span>
              <button type="button" class="btn-exclude-entity" data-exclude-name="${escapeHtml(item.name)}" title="Hide false-positive entity">Exclude</button>
            </div>
          </div>
          <div class="figure-role-tag">${escapeHtml(item.category)}</div>
          <div class="figure-quote-box" title="${escapeHtml(item.snippet)}">
            "${escapeHtml(item.snippet)}"
            <button type="button" class="btn-locate-source" data-locate="${escapeHtml(item.snippet.slice(0, 70))}">[Locate]</button>
          </div>
        </div>
      `;
    });
    gridEl.innerHTML = html;
  }

  function renderTopics(topics) {
    const topicsEl = document.getElementById('topics-container');
    if (topicsBadge) topicsBadge.textContent = topics.length.toString();
    if (!topicsEl) return;

    if (topics.length === 0) {
      topicsEl.innerHTML = '<div class="empty-inst-state"><p class="empty-inst-text">No disciplinary thematic clusters identified.</p></div>';
      return;
    }

    let html = '';
    topics.forEach(cluster => {
      html += `
        <div class="thematic-card">
          <div class="thematic-title">${escapeHtml(cluster.title)}</div>
          <div class="thematic-explanation">${escapeHtml(cluster.connection)}</div>
          <div class="thematic-tags">
            ${cluster.tags.map(t => `<span class="thematic-tag-pill">${escapeHtml(t)}</span>`).join('')}
          </div>
        </div>
      `;
    });
    topicsEl.innerHTML = html;
  }

  // Non-Destructive Status Notification
  function showLoadingState(message) {
    if (statusNotification) {
      statusNotification.style.display = 'flex';
      if (statusMessage) statusMessage.textContent = message;
    }
  }

  function hideLoadingState() {
    if (statusNotification) {
      statusNotification.style.display = 'none';
    }
  }

  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // ==========================================================================
  // Export Actions (Markdown, JSON, CSV, BibTeX, Print PDF)
  // ==========================================================================
  if (exportMdBtn) {
    exportMdBtn.addEventListener('click', () => {
      if (!currentDocument.cleanText) {
        alert("Please load or ingest a document first.");
        return;
      }

      let md = `# Document Intelligence Report: ${currentDocument.title || currentDocument.filename}\n\n`;
      md += `**Document Title:** ${currentDocument.filename} | **Pages:** ${currentDocument.pages} | **Processed:** ${new Date().toISOString()}\n\n`;
      if (currentDocument.telemetry) {
        md += `**Readability:** Grade ${currentDocument.telemetry.fkGrade} (Flesch Ease ${currentDocument.telemetry.fleschEase}/100) | **Lexical Diversity:** ${currentDocument.telemetry.lexicalDiversity}%\n\n`;
      }
      md += `*Methodology: Executed 100% locally via DocuLens in-memory extraction engine. Zero external cloud dependencies.*\n\n`;

      md += `## 1. Executive Briefing\n\n`;
      if (currentDocument.summary) {
        currentDocument.summary.bullets.forEach((b, i) => { md += `${i + 1}. ${b}\n`; });
        md += `\n### Narrative Synthesis\n\n${currentDocument.summary.narrative}\n\n`;
      }

      md += `## 2. Chronological Milestones\n\n`;
      currentDocument.dates.forEach(d => { md += `- **${d.date}**: ${d.snippet}\n`; });
      md += `\n`;

      md += `## 3. Key Figures & Entities\n\n`;
      currentDocument.names.forEach(n => { md += `- **${n.name}** [${n.category}] (${n.occurrences} citations): "${n.snippet}"\n`; });
      md += `\n`;

      md += `## 4. Thematic Disciplines\n\n`;
      currentDocument.topics.forEach(t => { md += `### ${t.title}\n${t.connection}\n- **Concepts:** ${t.tags.join(', ')}\n\n`; });

      const noteEntries = Object.entries(currentDocument.annotations || {});
      if (noteEntries.length > 0) {
        md += `## 5. Researcher Knowledge Tree Annotations\n\n`;
        noteEntries.forEach(([nodeId, note]) => {
          md += `- **${nodeId.replace(/^(leaf:|cat:|root:)/, '')}**: ${note}\n`;
        });
        md += `\n`;
      }

      if (currentDocument.customResult && currentDocument.customResult.matches.length > 0) {
        md += `## 6. Targeted Query Findings\n\n`;
        md += `**Query:** "${currentDocument.customResult.query}" (${currentDocument.customResult.category})\n\n`;
        currentDocument.customResult.matches.forEach((m, idx) => { md += `${idx + 1}. ${m.original}\n`; });
      }

      downloadFile(md, `${currentDocument.filename || 'dossier'}-report.md`, 'text/markdown');
    });
  }

  if (exportJsonBtn) {
    exportJsonBtn.addEventListener('click', () => {
      if (!currentDocument.cleanText) {
        alert("Please load or ingest a document first.");
        return;
      }
      const data = {
        metadata: {
          title: currentDocument.title,
          filename: currentDocument.filename,
          pages: currentDocument.pages,
          telemetry: currentDocument.telemetry,
          timestamp: new Date().toISOString()
        },
        summary: currentDocument.summary,
        chronologicalMilestones: currentDocument.dates,
        keyFigures: currentDocument.names,
        thematicDisciplines: currentDocument.topics,
        treeAnnotations: currentDocument.annotations,
        targetedExtraction: currentDocument.customResult
      };
      downloadFile(JSON.stringify(data, null, 2), `${currentDocument.filename || 'dossier'}-data.json`, 'application/json');
    });
  }

  if (exportCsvBtn) {
    exportCsvBtn.addEventListener('click', () => {
      if (!currentDocument.cleanText) {
        alert("Please load or ingest a document first.");
        return;
      }
      const csvEsc = (v) => `"${String(v || '').replace(/"/g, '""')}"`;
      const rows = [['RecordType', 'Label', 'Classification', 'Citations', 'ContextSnippet']];
      currentDocument.names.forEach(n => {
        rows.push(['Entity', n.name, n.category, n.occurrences, n.snippet]);
      });
      currentDocument.dates.forEach(d => {
        rows.push(['Milestone', d.date, 'Chronology', d.count, d.snippet]);
      });
      const csvStr = rows.map(r => r.map(csvEsc).join(',')).join('\n');
      downloadFile(csvStr, `${currentDocument.filename || 'dossier'}-entities.csv`, 'text/csv');
    });
  }

  if (exportBibBtn) {
    exportBibBtn.addEventListener('click', () => {
      if (!currentDocument.cleanText) {
        alert("Please load or ingest a document first.");
        return;
      }
      const slug = (currentDocument.filename || 'dossier').replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();
      const year = new Date().getFullYear();
      const bib = `@misc{doculens_${slug}_${year},\n  title = {${currentDocument.title || currentDocument.filename}},\n  note = {Analyzed via DocuLens Client-Side Intelligence Engine; ${currentDocument.pages} pages, ${(currentDocument.telemetry?.totalWords || 0)} words},\n  year = {${year}}\n}\n`;
      downloadFile(bib, `${currentDocument.filename || 'dossier'}.bib`, 'application/x-bibtex');
    });
  }

  if (printReportBtn) {
    printReportBtn.addEventListener('click', () => {
      window.print();
    });
  }

  function downloadFile(content, fileName, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 100);
  }

  // ==========================================================================
  // Startup: Pre-index All 3 Wikipedia Samples into Corpus & Activate Default
  // ==========================================================================
  if (window.PRELOADED_SAMPLES) {
    ['frankenstein', 'current_events'].forEach((k) => {
      const s = window.PRELOADED_SAMPLES[k];
      if (!s) return;
      analyzeDocumentIntoObject({
        ...createEmptyDoc(),
        id: `sample:${k}`,
        title: s.title,
        filename: s.filename,
        pages: s.pages,
        rawText: s.text
      });
    });

    if (window.PRELOADED_SAMPLES.the_shining) {
      loadSample('the_shining');
    }
  }
});
