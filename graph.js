// Structured Hierarchical Knowledge Tree & Lineage Engine (Family-Tree Architecture)
// Replaces cluttered force-directed hairballs with an orderly, legible, non-overlapping hierarchical chart

class RelationalKnowledgeGraph {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');

    this.rootNode = null;
    this.categoryNodes = [];
    this.entityNodes = [];
    this.allNodes = [];
    this.crossLinks = [];
    this.nodeMap = new Map();

    // Viewport & Pan/Zoom (Cursor-Centered & Bounded)
    this.minZoom = 0.45;
    this.maxZoom = 1.75;
    this.zoom = 0.85;
    this.panX = 0;
    this.panY = 40;
    this.isPanning = false;
    this.hoveredNode = null;
    this.selectedNode = null;
    this.highlightedPath = null; // array of node IDs on active path

    // Interactive Controls State
    this.minCitations = 1;
    this.searchQuery = '';
    this.collapsedCategories = new Set();
    this.annotations = new Map();

    this.cardWidth = 195;
    this.cardHeight = 48;
    this.colSpacing = 220;
    this.rowSpacing = 68;

    this.resize();
    window.addEventListener('resize', () => this.resize());
    this.initEvents();
  }

  // Compatibility getter
  get nodes() {
    return this.allNodes;
  }

  reheat() {
    this.requestRender();
  }

  resize() {
    if (!this.canvas) return;
    const rect = this.canvas.parentElement.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    this.width = rect.width || 800;
    this.height = rect.height || 580;
    this.canvas.width = this.width * dpr;
    this.canvas.height = this.height * dpr;
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.scale(dpr, dpr);
    this.requestRender();
  }

  // Build Structured Family-Tree Hierarchy from Document Content
  buildFromDocument(docData, analyzer) {
    if (!docData || !docData.cleanText) return;

    this.allNodes = [];
    this.categoryNodes = [];
    this.entityNodes = [];
    this.crossLinks = [];
    this.nodeMap = new Map();
    this.selectedNode = null;
    this.highlightedPath = null;

    if (docData.annotations) {
      this.annotations = new Map(Object.entries(docData.annotations));
    } else {
      this.annotations = new Map();
    }

    const sentences = analyzer.splitSentences(docData.cleanText);

    // 1. Root Node (Document Title / Head of the Tree)
    const docTitle = docData.filename ? docData.filename.replace(/\.[^/.]+$/, '').replace(/_/g, ' ') : 'Primary Context Dossier';
    this.rootNode = {
      id: 'root:doc',
      label: docTitle,
      sublabel: `${docData.pages || 1} Pages • ${docData.cleanText.split(/\s+/).length} Words`,
      type: 'root',
      level: 0,
      count: 999,
      x: 0,
      y: 0,
      width: 260,
      height: 54,
      children: []
    };
    this.allNodes.push(this.rootNode);
    this.nodeMap.set(this.rootNode.id, this.rootNode);

    // 2. Define 4 Distinct Institutional Branches (Tiers)
    const categories = [
      { id: 'cat:people_lead', label: 'Primary Figures & Leadership', sublabel: 'Directors, Officials, Authors', type: 'person' },
      { id: 'cat:people_roles', label: 'Key Roles & Entities', sublabel: 'Cast, Subjects, Named Actors', type: 'person' },
      { id: 'cat:dates', label: 'Chronological Milestones', sublabel: 'Temporal Sequence & Years', type: 'date' },
      { id: 'cat:topics', label: 'Thematic Disciplines', sublabel: 'Concepts, Literature, Policy', type: 'topic' }
    ];

    for (let c of categories) {
      let catNode = {
        id: c.id,
        label: c.label,
        sublabel: c.sublabel,
        type: 'category',
        categoryType: c.type,
        level: 1,
        count: 999,
        x: 0,
        y: 0,
        width: this.cardWidth,
        height: this.cardHeight,
        children: [],
        parent: this.rootNode
      };
      this.categoryNodes.push(catNode);
      this.allNodes.push(catNode);
      this.nodeMap.set(catNode.id, catNode);
      this.rootNode.children.push(catNode);
    }

    // 3. Distribute Extracted Items Legibly Under Categories
    const names = docData.names || [];
    const midPoint = Math.ceil(Math.min(names.length, 14) / 2);

    // Branch 0: Leadership / Primary Figures
    const leadNames = names.slice(0, midPoint);
    for (let n of leadNames) {
      this.addEntityLeaf(this.categoryNodes[0], n.name, n.category || 'Figure', `${n.occurrences} citations`, n.occurrences || 1, 'person', n.snippet);
    }

    // Branch 1: Additional Entities / Roles
    const roleNames = names.slice(midPoint, midPoint * 2);
    for (let n of roleNames) {
      this.addEntityLeaf(this.categoryNodes[1], n.name, n.category || 'Entity', `${n.occurrences} citations`, n.occurrences || 1, 'person', n.snippet);
    }

    // Branch 2: Chronological Milestones (Top 7 dates)
    const dates = (docData.dates || []).slice(0, 7);
    for (let d of dates) {
      this.addEntityLeaf(this.categoryNodes[2], d.date, 'Milestone', `${d.count} mentions`, d.count || 1, 'date', d.snippet);
    }

    // Branch 3: Thematic Disciplines (Top 6 clusters)
    const topics = (docData.topics || []).slice(0, 6);
    for (let t of topics) {
      this.addEntityLeaf(this.categoryNodes[3], t.title, 'Discipline', `${t.tags.length} Sub-concepts`, Math.max(2, t.tags.length), 'topic', t.connection);
    }

    // 4. Calculate Cross-Branch Co-occurrences
    for (let sentence of sentences) {
      let matched = [];
      let sLower = sentence.toLowerCase();
      for (let leaf of this.entityNodes) {
        if (sLower.includes(leaf.label.toLowerCase())) {
          matched.push(leaf);
        }
      }
      for (let i = 0; i < matched.length; i++) {
        for (let j = i + 1; j < matched.length; j++) {
          let u = matched[i];
          let v = matched[j];
          if (u.parent !== v.parent) {
            this.crossLinks.push({
              source: u,
              target: v,
              snippet: sentence
            });
          }
        }
      }
    }

    // 5. Compute Clean, Non-Overlapping Grid Coordinates & Auto-Fit Viewport
    this.layoutTree();
    this.fitToView();
  }

  addEntityLeaf(parentCategory, label, tag, metric, count, type, citationSnippet) {
    let id = `leaf:${label.toLowerCase()}`;
    let node = {
      id: id,
      label: label,
      sublabel: tag,
      metric: metric,
      count: count,
      type: type,
      level: 2,
      x: 0,
      y: 0,
      width: this.cardWidth,
      height: this.cardHeight,
      parent: parentCategory,
      citationSnippet: citationSnippet || 'Direct source citation.'
    };
    parentCategory.children.push(node);
    this.entityNodes.push(node);
    this.allNodes.push(node);
    this.nodeMap.set(id, node);
    this.nodeMap.set(label.toLowerCase(), node);
  }

  isNodeVisible(node) {
    if (!node) return false;
    if (node.level === 0 || node.level === 1) return true;
    if (node.parent && this.collapsedCategories.has(node.parent.id)) return false;
    if (node.count < this.minCitations) return false;
    return true;
  }

  getVisibleNodes() {
    return this.allNodes.filter(n => this.isNodeVisible(n));
  }

  setFilter({ minCitations, searchQuery }) {
    if (typeof minCitations === 'number') this.minCitations = minCitations;
    if (typeof searchQuery === 'string') this.searchQuery = searchQuery.trim().toLowerCase();
    this.layoutTree();
    this.requestRender();
  }

  focusNodeByQuery(query) {
    const q = (query || '').trim().toLowerCase();
    this.searchQuery = q;
    if (!q) {
      this.requestRender();
      return null;
    }
    const found = this.entityNodes.find(n => n.label.toLowerCase().includes(q))
      || this.categoryNodes.find(n => n.label.toLowerCase().includes(q));
    if (found) {
      if (found.parent && this.collapsedCategories.has(found.parent.id)) {
        this.collapsedCategories.delete(found.parent.id);
      }
      if (found.count < this.minCitations) {
        this.minCitations = 1;
      }
      this.layoutTree();
      this.selectedNode = found;
      this.panX = this.width / 2 - found.x * this.zoom;
      this.panY = this.height / 2 - found.y * this.zoom;
      this.onNodeSelected(found);
      this.requestRender();
      return found;
    }
    this.requestRender();
    return null;
  }

  setAnnotations(annotationsObj) {
    this.annotations = new Map(Object.entries(annotationsObj || {}));
    this.requestRender();
  }

  // Geometric Tree Positioning (Clean Family-Tree Columns)
  layoutTree() {
    if (!this.rootNode) return;
    const numCols = this.categoryNodes.length;
    const totalWidth = (numCols - 1) * this.colSpacing;
    const startX = -totalWidth / 2;

    this.rootNode.x = 0;
    this.rootNode.y = 0;

    for (let col = 0; col < numCols; col++) {
      let cat = this.categoryNodes[col];
      cat.x = startX + col * this.colSpacing;
      cat.y = 95;

      if (this.collapsedCategories.has(cat.id)) continue;

      let visibleRow = 0;
      for (let child of cat.children) {
        if (child.count >= this.minCitations) {
          child.x = cat.x;
          child.y = 175 + visibleRow * this.rowSpacing;
          visibleRow++;
        }
      }
    }
  }

  // Render the Tree to Canvas (supports live viewport or offscreen full-tree export)
  draw(targetCtx = this.ctx, exportBounds = null) {
    if (!targetCtx) return;
    const ctx = targetCtx;
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

    ctx.save();
    if (!exportBounds) {
      ctx.clearRect(0, 0, this.width, this.height);
      ctx.translate(this.panX, this.panY);
      ctx.scale(this.zoom, this.zoom);
    } else {
      ctx.fillStyle = isDark ? '#192026' : '#f6f7f8';
      ctx.fillRect(0, 0, exportBounds.width, exportBounds.height);
      ctx.translate(-exportBounds.minX + exportBounds.padding, -exportBounds.minY + exportBounds.padding);
    }

    if (!this.rootNode) {
      ctx.restore();
      return;
    }

    // 1. Draw Orthogonal Family-Tree Branch Lines (Root to Categories -> Visible Leaves)
    for (let cat of this.categoryNodes) {
      let isPathLink = this.isLinkInPath(this.rootNode.id, cat.id);
      this.drawTreeConnector(ctx, this.rootNode.x, this.rootNode.y + this.rootNode.height / 2, cat.x, cat.y - cat.height / 2, isPathLink, isDark);

      if (!this.collapsedCategories.has(cat.id)) {
        for (let child of cat.children) {
          if (!this.isNodeVisible(child)) continue;
          let isChildPath = this.isLinkInPath(cat.id, child.id) || this.isLinkInPath(this.rootNode.id, child.id);
          this.drawTreeConnector(ctx, cat.x, cat.y + cat.height / 2, child.x, child.y - child.height / 2, isChildPath, isDark);
        }
      }
    }

    // 2. Draw Cross-Branch Relations (Subtle Dashed Arcs) when Inspected or Traced
    if (this.selectedNode || this.highlightedPath) {
      for (let link of this.crossLinks) {
        if (!this.isNodeVisible(link.source) || !this.isNodeVisible(link.target)) continue;
        let isHighlighted = false;
        if (this.selectedNode && (link.source === this.selectedNode || link.target === this.selectedNode)) {
          isHighlighted = true;
        }
        if (this.highlightedPath && this.isLinkInPath(link.source.id, link.target.id)) {
          isHighlighted = true;
        }

        if (isHighlighted) {
          ctx.beginPath();
          ctx.setLineDash([4, 4]);
          ctx.moveTo(link.source.x, link.source.y);
          let midY = Math.min(link.source.y, link.target.y) - 30;
          ctx.quadraticCurveTo((link.source.x + link.target.x) / 2, midY, link.target.x, link.target.y);
          ctx.strokeStyle = isDark ? '#ff7878' : '#b32424';
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.setLineDash([]);
        }
      }
    }

    // 3. Render Visible Cards
    for (let node of this.allNodes) {
      if (this.isNodeVisible(node)) {
        this.drawNodeCard(ctx, node, isDark);
      }
    }

    ctx.restore();
  }

  // Draw clean orthogonal branch connector
  drawTreeConnector(ctx, x1, y1, x2, y2, isPath, isDark) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    const midY = (y1 + y2) / 2;
    ctx.lineTo(x1, midY);
    ctx.lineTo(x2, midY);
    ctx.lineTo(x2, y2);

    if (isPath) {
      ctx.strokeStyle = isDark ? '#ff7878' : '#b32424';
      ctx.lineWidth = 2.5;
    } else {
      ctx.strokeStyle = isDark ? '#384656' : '#a2a9b1';
      ctx.lineWidth = 1.25;
    }
    ctx.stroke();
  }

  // Draw a readable, professional card element
  drawNodeCard(ctx, node, isDark) {
    const isSelected = this.selectedNode === node;
    const isHovered = this.hoveredNode === node;
    const isPath = this.highlightedPath && this.highlightedPath.includes(node.id);
    const isSearchMatch = this.searchQuery && node.label.toLowerCase().includes(this.searchQuery);
    const hasNote = this.annotations.has(node.id) && this.annotations.get(node.id).trim().length > 0;

    const x = node.x - node.width / 2;
    const y = node.y - node.height / 2;
    const w = node.width;
    const h = node.height;

    // Card Background
    ctx.beginPath();
    this.roundRect(ctx, x, y, w, h, 4);
    if (isPath) {
      ctx.fillStyle = isDark ? '#3a1e22' : '#fdf2f2';
    } else if (isSelected || isSearchMatch) {
      ctx.fillStyle = isDark ? '#1e2c3d' : '#eaf3ff';
    } else if (node.type === 'root') {
      ctx.fillStyle = isDark ? '#232d36' : '#f0f3f6';
    } else if (node.type === 'category') {
      ctx.fillStyle = isDark ? '#1f2730' : '#f8f9fa';
    } else {
      ctx.fillStyle = isDark ? '#192026' : '#ffffff';
    }
    ctx.fill();

    // Card Outer Border
    ctx.lineWidth = (isSelected || isSearchMatch) ? 2 : 1;
    if (isPath) {
      ctx.strokeStyle = isDark ? '#ff7878' : '#b32424';
    } else if (isSelected || isSearchMatch) {
      ctx.strokeStyle = isDark ? '#6ba3ff' : '#3366cc';
    } else if (isHovered) {
      ctx.strokeStyle = isDark ? '#8b9baa' : '#54595d';
    } else {
      ctx.strokeStyle = isDark ? '#384656' : '#c8ccd1';
    }
    ctx.stroke();

    // Left Accent Strip (Identity by Type)
    let stripColor = '#72777d';
    if (node.type === 'root') stripColor = isDark ? '#eaecf0' : '#202122';
    else if (node.type === 'person' || node.categoryType === 'person') stripColor = isDark ? '#6ba3ff' : '#3366cc';
    else if (node.type === 'date' || node.categoryType === 'date') stripColor = isDark ? '#e5a93c' : '#8a5700';
    else if (node.type === 'topic' || node.categoryType === 'topic') stripColor = isDark ? '#4cdbbd' : '#14866d';

    ctx.fillStyle = stripColor;
    ctx.fillRect(x, y, 4, h);

    // Card Text Formatting
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    // Label
    ctx.font = `${node.type === 'root' ? 'bold 12px' : 'bold 11px'} -apple-system, sans-serif`;
    ctx.fillStyle = isDark ? '#eaecf0' : '#202122';
    let label = node.label;
    let maxChars = node.type === 'category' ? 20 : 24;
    if (label.length > maxChars) label = label.slice(0, maxChars - 2) + '...';
    ctx.fillText(label, x + 10, y + (h * 0.38));

    // Sublabel & Metrics
    ctx.font = '9px -apple-system, sans-serif';
    ctx.fillStyle = isDark ? '#8392a2' : '#72777d';
    let sub = node.sublabel || '';
    if (node.metric) sub += ` • ${node.metric}`;
    if (sub.length > 30) sub = sub.slice(0, 28) + '...';
    ctx.fillText(sub, x + 10, y + (h * 0.72));

    // Category Collapse Indicator [-] or [+]
    if (node.type === 'category') {
      const isCollapsed = this.collapsedCategories.has(node.id);
      ctx.font = 'bold 10px ui-monospace, monospace';
      ctx.fillStyle = isDark ? '#8392a2' : '#54595d';
      ctx.textAlign = 'right';
      ctx.fillText(isCollapsed ? '[+]' : '[-]', x + w - 8, y + (h * 0.38));
    } else if (hasNote) {
      ctx.font = 'bold 8px ui-monospace, monospace';
      ctx.fillStyle = isDark ? '#4cdbbd' : '#14866d';
      ctx.textAlign = 'right';
      ctx.fillText('[Note]', x + w - 8, y + (h * 0.36));
    }
  }

  roundRect(ctx, x, y, width, height, radius) {
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
  }

  getTreeBounds(padding = 40) {
    const visible = this.getVisibleNodes();
    if (visible.length === 0) {
      return { minX: -200, minY: -50, maxX: 200, maxY: 200, width: 480, height: 330, padding };
    }
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (let n of visible) {
      minX = Math.min(minX, n.x - n.width / 2);
      minY = Math.min(minY, n.y - n.height / 2);
      maxX = Math.max(maxX, n.x + n.width / 2);
      maxY = Math.max(maxY, n.y + n.height / 2);
    }
    return {
      minX,
      minY,
      maxX,
      maxY,
      width: (maxX - minX) + padding * 2,
      height: (maxY - minY) + padding * 2,
      padding
    };
  }

  // Export Full Visible Knowledge Tree as High-Resolution PNG Data URL
  exportPNG() {
    const bounds = this.getTreeBounds(44);
    const scale = 2;
    const offscreen = document.createElement('canvas');
    offscreen.width = bounds.width * scale;
    offscreen.height = bounds.height * scale;
    const octx = offscreen.getContext('2d');
    octx.scale(scale, scale);
    this.draw(octx, bounds);
    return offscreen.toDataURL('image/png');
  }

  // Export Full Visible Knowledge Tree as Clean Vector SVG String
  exportSVG() {
    const bounds = this.getTreeBounds(44);
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const bgColor = isDark ? '#192026' : '#f6f7f8';
    const lineColor = isDark ? '#384656' : '#a2a9b1';
    const pathColor = isDark ? '#ff7878' : '#b32424';
    const escXml = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

    const ox = -bounds.minX + bounds.padding;
    const oy = -bounds.minY + bounds.padding;
    let parts = [];
    parts.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${bounds.width}" height="${bounds.height}" viewBox="0 0 ${bounds.width} ${bounds.height}">`);
    parts.push(`<rect width="100%" height="100%" fill="${bgColor}"/>`);

    // Connectors
    for (let cat of this.categoryNodes) {
      let x1 = this.rootNode.x + ox, y1 = this.rootNode.y + this.rootNode.height / 2 + oy;
      let x2 = cat.x + ox, y2 = cat.y - cat.height / 2 + oy;
      let midY = (y1 + y2) / 2;
      let p1 = this.isLinkInPath(this.rootNode.id, cat.id);
      parts.push(`<path d="M ${x1} ${y1} L ${x1} ${midY} L ${x2} ${midY} L ${x2} ${y2}" fill="none" stroke="${p1 ? pathColor : lineColor}" stroke-width="${p1 ? 2.5 : 1.25}"/>`);

      if (!this.collapsedCategories.has(cat.id)) {
        for (let child of cat.children) {
          if (!this.isNodeVisible(child)) continue;
          let cx1 = cat.x + ox, cy1 = cat.y + cat.height / 2 + oy;
          let cx2 = child.x + ox, cy2 = child.y - child.height / 2 + oy;
          let cmidY = (cy1 + cy2) / 2;
          let pc = this.isLinkInPath(cat.id, child.id) || this.isLinkInPath(this.rootNode.id, child.id);
          parts.push(`<path d="M ${cx1} ${cy1} L ${cx1} ${cmidY} L ${cx2} ${cmidY} L ${cx2} ${cy2}" fill="none" stroke="${pc ? pathColor : lineColor}" stroke-width="${pc ? 2.5 : 1.25}"/>`);
        }
      }
    }

    // Cards
    for (let node of this.getVisibleNodes()) {
      const x = node.x - node.width / 2 + ox;
      const y = node.y - node.height / 2 + oy;
      const w = node.width;
      const h = node.height;
      const isPath = this.highlightedPath && this.highlightedPath.includes(node.id);
      const isSel = this.selectedNode === node;

      let fill = isDark ? '#192026' : '#ffffff';
      if (isPath) fill = isDark ? '#3a1e22' : '#fdf2f2';
      else if (isSel) fill = isDark ? '#1e2c3d' : '#eaf3ff';
      else if (node.type === 'root') fill = isDark ? '#232d36' : '#f0f3f6';
      else if (node.type === 'category') fill = isDark ? '#1f2730' : '#f8f9fa';

      let stroke = isDark ? '#384656' : '#c8ccd1';
      if (isPath) stroke = pathColor;
      else if (isSel) stroke = isDark ? '#6ba3ff' : '#3366cc';

      let strip = '#72777d';
      if (node.type === 'root') strip = isDark ? '#eaecf0' : '#202122';
      else if (node.type === 'person' || node.categoryType === 'person') strip = isDark ? '#6ba3ff' : '#3366cc';
      else if (node.type === 'date' || node.categoryType === 'date') strip = isDark ? '#e5a93c' : '#8a5700';
      else if (node.type === 'topic' || node.categoryType === 'topic') strip = isDark ? '#4cdbbd' : '#14866d';

      let label = node.label.length > 24 ? node.label.slice(0, 22) + '...' : node.label;
      let sub = (node.sublabel || '') + (node.metric ? ` • ${node.metric}` : '');
      if (sub.length > 30) sub = sub.slice(0, 28) + '...';

      parts.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${fill}" stroke="${stroke}" stroke-width="${isSel ? 2 : 1}"/>`);
      parts.push(`<rect x="${x}" y="${y}" width="4" height="${h}" fill="${strip}"/>`);
      parts.push(`<text x="${x + 10}" y="${y + h * 0.42}" font-family="-apple-system, sans-serif" font-size="${node.type === 'root' ? 12 : 11}" font-weight="bold" fill="${isDark ? '#eaecf0' : '#202122'}">${escXml(label)}</text>`);
      parts.push(`<text x="${x + 10}" y="${y + h * 0.76}" font-family="-apple-system, sans-serif" font-size="9" fill="${isDark ? '#8392a2' : '#72777d'}">${escXml(sub)}</text>`);
    }

    parts.push(`</svg>`);
    return parts.join('\n');
  }

  isLinkInPath(u, v) {
    if (!this.highlightedPath || this.highlightedPath.length < 2) return false;
    for (let i = 0; i < this.highlightedPath.length - 1; i++) {
      let a = this.highlightedPath[i];
      let b = this.highlightedPath[i + 1];
      if ((a === u && b === v) || (a === v && b === u)) return true;
    }
    return false;
  }

  // Path-Tracer using Hierarchical & Cross-Link Breadth-First Search
  tracePath(startNodeId, targetNodeId) {
    if (!startNodeId || !targetNodeId || startNodeId === targetNodeId) return null;

    // Build Graph Adjacency
    const adj = new Map();
    for (let node of this.allNodes) {
      adj.set(node.id, []);
    }

    // Add tree parent-child edges
    for (let node of this.allNodes) {
      if (node.children) {
        for (let ch of node.children) {
          adj.get(node.id).push({ neighbor: ch.id, snippet: 'Structural hierarchical taxonomy relation.' });
          adj.get(ch.id).push({ neighbor: node.id, snippet: 'Structural hierarchical taxonomy relation.' });
        }
      }
    }

    // Add document co-occurrence cross-links
    for (let link of this.crossLinks) {
      adj.get(link.source.id).push({ neighbor: link.target.id, snippet: link.snippet });
      adj.get(link.target.id).push({ neighbor: link.source.id, snippet: link.snippet });
    }

    // BFS Search
    const queue = [startNodeId];
    const visited = new Set([startNodeId]);
    const parent = new Map();

    let found = false;
    while (queue.length > 0) {
      let curr = queue.shift();
      if (curr === targetNodeId) {
        found = true;
        break;
      }
      for (let edge of adj.get(curr) || []) {
        if (!visited.has(edge.neighbor)) {
          visited.add(edge.neighbor);
          parent.set(edge.neighbor, { parentId: curr, snippet: edge.snippet });
          queue.push(edge.neighbor);
        }
      }
    }

    if (!found) {
      this.highlightedPath = null;
      this.requestRender();
      return { path: [], steps: [] };
    }

    // Reconstruct steps
    const path = [];
    const steps = [];
    let curr = targetNodeId;
    while (curr !== startNodeId) {
      path.unshift(curr);
      let pInfo = parent.get(curr);
      steps.unshift({
        from: this.nodeMap.get(pInfo.parentId),
        to: this.nodeMap.get(curr),
        snippet: pInfo.snippet
      });
      curr = pInfo.parentId;
    }
    path.unshift(startNodeId);

    this.highlightedPath = path;
    this.requestRender();
    return { path, steps };
  }

  // Pan & Click Handling
  initEvents() {
    if (!this.canvas) return;
    let startX = 0;
    let startY = 0;

    const getPos = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const localX = e.clientX - rect.left;
      const localY = e.clientY - rect.top;
      return {
        x: (localX - this.panX) / this.zoom,
        y: (localY - this.panY) / this.zoom,
        localX,
        localY,
        screenX: e.clientX,
        screenY: e.clientY
      };
    };

    const findNodeAt = (x, y) => {
      for (let i = this.allNodes.length - 1; i >= 0; i--) {
        let n = this.allNodes[i];
        if (!this.isNodeVisible(n)) continue;
        let halfW = n.width / 2;
        let halfH = n.height / 2;
        if (x >= n.x - halfW && x <= n.x + halfW && y >= n.y - halfH && y <= n.y + halfH) {
          return n;
        }
      }
      return null;
    };

    this.canvas.addEventListener('mousedown', (e) => {
      const pos = getPos(e);
      const clicked = findNodeAt(pos.x, pos.y);

      if (clicked) {
        if (clicked.type === 'category') {
          if (this.collapsedCategories.has(clicked.id)) {
            this.collapsedCategories.delete(clicked.id);
          } else {
            this.collapsedCategories.add(clicked.id);
          }
          this.layoutTree();
        }
        this.selectedNode = clicked;
        this.onNodeSelected(clicked);
        this.requestRender();
      } else {
        this.isPanning = true;
        this.canvas.style.cursor = 'grabbing';
        startX = pos.screenX - this.panX;
        startY = pos.screenY - this.panY;
      }
    });

    window.addEventListener('mousemove', (e) => {
      if (this.isPanning) {
        this.panX = e.clientX - startX;
        this.panY = e.clientY - startY;
        this.clampPan();
        this.requestRender();
      } else {
        const pos = getPos(e);
        const node = findNodeAt(pos.x, pos.y);
        if (this.canvas) {
          this.canvas.style.cursor = node ? 'pointer' : 'grab';
        }
        if (node !== this.hoveredNode) {
          this.hoveredNode = node;
          this.requestRender();
        }
      }
    });

    window.addEventListener('mouseup', () => {
      if (this.isPanning) {
        this.isPanning = false;
        if (this.canvas) this.canvas.style.cursor = this.hoveredNode ? 'pointer' : 'grab';
      }
    });

    // Smooth, gentle, cursor-centered wheel zoom (prevents trackpad overshooting)
    this.canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      const rect = this.canvas.getBoundingClientRect();
      const localX = e.clientX - rect.left;
      const localY = e.clientY - rect.top;

      let dy = e.deltaY;
      if (e.deltaMode === 1) dy *= 16; // line-mode mouse wheels
      const clampedStep = Math.max(0.92, Math.min(1.08, Math.exp(-dy * 0.0016)));
      this.zoomAtPoint(this.zoom * clampedStep, localX, localY);
    }, { passive: false });
  }

  clampPan() {
    const bounds = this.getTreeBounds(20);
    const maxPanX = this.width - 80 - bounds.minX * this.zoom;
    const minPanX = 80 - bounds.maxX * this.zoom;
    const maxPanY = this.height - 60 - bounds.minY * this.zoom;
    const minPanY = 60 - bounds.maxY * this.zoom;

    if (minPanX < maxPanX) {
      this.panX = Math.max(minPanX, Math.min(maxPanX, this.panX));
    }
    if (minPanY < maxPanY) {
      this.panY = Math.max(minPanY, Math.min(maxPanY, this.panY));
    }
  }

  zoomAtPoint(targetZoom, screenX, screenY) {
    const clampedZoom = Math.max(this.minZoom, Math.min(this.maxZoom, targetZoom));
    const worldX = (screenX - this.panX) / this.zoom;
    const worldY = (screenY - this.panY) / this.zoom;

    this.zoom = clampedZoom;
    this.panX = screenX - worldX * this.zoom;
    this.panY = screenY - worldY * this.zoom;
    this.clampPan();
    this.notifyZoomChange();
    this.requestRender();
  }

  fitToView() {
    const bounds = this.getTreeBounds(30);
    const w = this.width || 800;
    const h = this.height || 580;
    const scaleX = (w - 32) / bounds.width;
    const scaleY = (h - 32) / bounds.height;
    const fitZoom = Math.max(this.minZoom, Math.min(1.05, Math.min(scaleX, scaleY)));

    const centerX = (bounds.minX + bounds.maxX) / 2;
    const topY = bounds.minY;

    this.zoom = fitZoom;
    this.panX = w / 2 - centerX * this.zoom;
    this.panY = Math.max(28, (h - (bounds.maxY - bounds.minY) * this.zoom) / 2 - topY * this.zoom);
    this.notifyZoomChange();
    this.requestRender();
  }

  setZoom(targetZoom) {
    this.zoomAtPoint(targetZoom, (this.width || 800) / 2, (this.height || 580) / 2);
  }

  requestRender() {
    this.draw();
  }

  zoomIn() {
    this.zoomAtPoint(this.zoom * 1.15, (this.width || 800) / 2, (this.height || 580) / 2);
  }

  zoomOut() {
    this.zoomAtPoint(this.zoom / 1.15, (this.width || 800) / 2, (this.height || 580) / 2);
  }

  resetView() {
    this.highlightedPath = null;
    this.searchQuery = '';
    this.fitToView();
  }

  notifyZoomChange() {
    if (typeof this.onZoomChangeCallback === 'function') {
      this.onZoomChangeCallback(Math.round(this.zoom * 100));
    }
  }

  onNodeSelected(node) {
    if (typeof this.onSelectCallback === 'function') {
      this.onSelectCallback(node);
    }
  }
}

// Global Knowledge Tree Instance
window.RelationalKnowledgeGraph = RelationalKnowledgeGraph;
