import { Vector2 } from './math.js';

export class VectorRenderer {
    constructor(svgElement) {
        this.svg = svgElement;
        this.scale = 60; // pixels per unit
        this.elements = {}; // track created elements by ID
        
        window.addEventListener('resize', () => {
            this.resize();
            this.onResizeCallback && this.onResizeCallback();
        });
        this.resize();
    }

    setScale(newScale) {
        this.scale = Math.max(10, Math.min(300, newScale));
        // Note: the main loop will need to trigger a redraw after changing scale
    }

    resize() {
        const rect = this.svg.getBoundingClientRect();
        this.width = rect.width;
        this.height = rect.height;
        this.cx = this.width / 2;
        this.cy = this.height / 2;
    }

    toScreen(v) {
        return new Vector2(this.cx + v.x * this.scale, this.cy - v.y * this.scale);
    }
    
    toMath(s) {
        return new Vector2((s.x - this.cx) / this.scale, (this.cy - s.y) / this.scale);
    }

    clear() {
        this.svg.innerHTML = '';
        this.elements = {};
        this.drawGrid();
    }

    createSVGNode(tag, attrs) {
        const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
        for (const [k, v] of Object.entries(attrs)) {
            el.setAttribute(k, v);
        }
        return el;
    }

    drawGrid() {
        const g = this.createSVGNode('g', { id: 'grid' });
        const step = this.scale;
        g.classList.add('grid-layer');

        const maxLines = Math.ceil(Math.max(this.width, this.height) / this.scale);
        for(let i = -maxLines; i <= maxLines; i++) {
            if (i === 0) continue;
            
            // X-axis ticks & vertical lines
            const x = this.cx + i * step;
            if (x >= 0 && x <= this.width) {
                g.appendChild(this.createSVGNode('line', {
                    x1: x, y1: 0, x2: x, y2: this.height,
                    stroke: 'var(--grid-color)', 'stroke-width': 1
                }));
                // tick
                g.appendChild(this.createSVGNode('line', {
                    x1: x, y1: this.cy - 5, x2: x, y2: this.cy + 5,
                    stroke: 'var(--axis-color)', 'stroke-width': 1
                }));
                // label
                const labelX = this.createSVGNode('text', {
                    x: x, y: this.cy + 20, fill: 'var(--text-muted)',
                    'font-size': '12px', 'text-anchor': 'middle', 'font-family': 'monospace'
                });
                labelX.textContent = i;
                g.appendChild(labelX);
            }
            
            // Y-axis ticks & horizontal lines
            const y = this.cy - i * step;
            if (y >= 0 && y <= this.height) {
                g.appendChild(this.createSVGNode('line', {
                    x1: 0, y1: y, x2: this.width, y2: y,
                    stroke: 'var(--grid-color)', 'stroke-width': 1
                }));
                // tick
                g.appendChild(this.createSVGNode('line', {
                    x1: this.cx - 5, y1: y, x2: this.cx + 5, y2: y,
                    stroke: 'var(--axis-color)', 'stroke-width': 1
                }));
                // label
                const labelY = this.createSVGNode('text', {
                    x: this.cx - 10, y: y + 4, fill: 'var(--text-muted)',
                    'font-size': '12px', 'text-anchor': 'end', 'font-family': 'monospace'
                });
                labelY.textContent = i;
                g.appendChild(labelY);
            }
        }
        
        g.appendChild(this.createSVGNode('line', {
            x1: this.cx, y1: 0, x2: this.cx, y2: this.height,
            stroke: 'var(--axis-color)', 'stroke-width': 2
        }));
        g.appendChild(this.createSVGNode('line', {
            x1: 0, y1: this.cy, x2: this.width, y2: this.cy,
            stroke: 'var(--axis-color)', 'stroke-width': 2
        }));

        this.svg.appendChild(g);
        
        const defs = this.createSVGNode('defs', {});
        const createMarker = (id, color) => {
            const marker = this.createSVGNode('marker', {
                id, markerWidth: 10, markerHeight: 10,
                refX: 9, refY: 3, orient: 'auto-start-reverse'
            });
            marker.appendChild(this.createSVGNode('path', {
                d: 'M0,0 L0,6 L9,3 z', fill: color
            }));
            return marker;
        };
        defs.appendChild(createMarker('arrow-i', 'var(--vector-i)'));
        defs.appendChild(createMarker('arrow-j', 'var(--vector-j)'));
        defs.appendChild(createMarker('arrow-result', 'var(--vector-result)'));
        defs.appendChild(createMarker('arrow-transform', 'var(--vector-transform)'));
        this.svg.appendChild(defs);
    }

    setupTooltip(el, text) {
        if (!this.tooltipEl) {
            this.tooltipEl = document.getElementById('tooltip');
        }
        if (!this.tooltipEl) return;
        
        el.style.cursor = 'pointer';

        el.addEventListener('mouseenter', () => {
            this.tooltipEl.textContent = text;
            this.tooltipEl.classList.add('visible');
        });
        el.addEventListener('mousemove', (e) => {
            const rect = this.svg.parentElement.getBoundingClientRect();
            this.tooltipEl.style.left = (e.clientX - rect.left) + 'px';
            this.tooltipEl.style.top = (e.clientY - rect.top) + 'px';
        });
        el.addEventListener('mouseleave', () => {
            this.tooltipEl.classList.remove('visible');
        });
    }

    drawVector(v, id, type = 'result', origin = new Vector2(0,0), dashed = false, labelText = null) {
        const p1 = this.toScreen(origin);
        const p2 = this.toScreen(new Vector2(origin.x + v.x, origin.y + v.y));
        
        const colorVar = type.startsWith('#') || type.startsWith('rgba') ? type : `var(--vector-${type})`;
        
        let line = this.elements[id];
        if (!line) {
            let attrs = {
                id,
                stroke: colorVar,
                'stroke-width': 3
            };
            if (!dashed && !type.startsWith('#') && !type.startsWith('rgba')) {
                attrs['marker-end'] = `url(#arrow-${type})`;
            }
            if (dashed) {
                attrs['stroke-dasharray'] = '5,5';
                attrs['stroke-width'] = 2;
                attrs['opacity'] = 0.6;
            }
            line = this.createSVGNode('line', attrs);
            this.svg.appendChild(line);
            this.elements[id] = line;
        }
        
        line.setAttribute('x1', p1.x);
        line.setAttribute('y1', p1.y);
        line.setAttribute('x2', p2.x);
        line.setAttribute('y2', p2.y);

        if (labelText) {
            let hoverId = id + '_hover';
            let hoverLine = this.elements[hoverId];
            if (!hoverLine) {
                hoverLine = this.createSVGNode('line', {
                    id: hoverId,
                    stroke: 'transparent',
                    'stroke-width': 15
                });
                this.svg.appendChild(hoverLine);
                this.elements[hoverId] = hoverLine;
                this.setupTooltip(hoverLine, labelText);
            }
            hoverLine.setAttribute('x1', p1.x);
            hoverLine.setAttribute('y1', p1.y);
            hoverLine.setAttribute('x2', p2.x);
            hoverLine.setAttribute('y2', p2.y);
        }
    }
    
    drawPolygon(points, id, color = 'rgba(255,255,255,0.1)', stroke = 'transparent', labelText = null) {
        let path = this.elements[id];
        if (!path) {
            path = this.createSVGNode('polygon', {
                id, fill: color, stroke: stroke, 'stroke-width': 2
            });
            this.svg.insertBefore(path, this.svg.querySelector('line[id]') || null);
            this.elements[id] = path;
            if (labelText) {
                this.setupTooltip(path, labelText);
            }
        }
        
        const pointsStr = points.map(p => {
            const sp = this.toScreen(p);
            return `${sp.x},${sp.y}`;
        }).join(' ');
        
        path.setAttribute('points', pointsStr);
    }
    
    drawText(text, pos, id, color = 'var(--text-primary)') {
        let el = this.elements[id];
        if(!el) {
            el = this.createSVGNode('text', {
                id, fill: color, 'font-size': '14px', 'font-family': 'monospace',
                'text-anchor': 'middle', 'dominant-baseline': 'middle',
                style: 'pointer-events: none; text-shadow: 0 2px 4px rgba(0,0,0,0.8);'
            });
            this.svg.appendChild(el);
            this.elements[id] = el;
        }
        const sp = this.toScreen(pos);
        el.setAttribute('x', sp.x);
        el.setAttribute('y', sp.y - 15); // Offset slightly
        el.textContent = text;
    }
    
    removeElement(id) {
        if (this.elements[id]) {
            this.elements[id].remove();
            delete this.elements[id];
        }
    }
}
