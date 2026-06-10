import { store } from './state.js';
import { VectorRenderer } from './ui.js';
import { ConceptModules } from './modules.js';

document.addEventListener('DOMContentLoaded', () => {
    const svgEl = document.getElementById('vector-plane');
    const renderer = new VectorRenderer(svgEl);
    const navEl = document.getElementById('concept-nav');
    const controlsEl = document.getElementById('controls-container');
    const conceptContent = document.querySelector('.concept-content');
    const tabBtns = document.querySelectorAll('.tab-btn');
    const viewPanels = document.querySelectorAll('.view-panel');

    // Setup Tabs
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            viewPanels.forEach(p => p.classList.remove('active'));
            
            btn.classList.add('active');
            document.getElementById(`${btn.dataset.tab}-view`).classList.add('active');
        });
    });

    // Setup Zoom
    svgEl.addEventListener('wheel', (e) => {
        e.preventDefault();
        const delta = e.deltaY > 0 ? -5 : 5;
        renderer.setScale(renderer.scale + delta);
        renderer.clear();
        ConceptModules[store.state.activeModule].render(renderer, store.state);
    }, { passive: false });

    // Setup Navigation
    for (const [key, mod] of Object.entries(ConceptModules)) {
        const btn = document.createElement('button');
        btn.className = 'nav-item';
        btn.textContent = mod.title;
        btn.onclick = () => {
            store.set({ activeModule: key });
        };
        navEl.appendChild(btn);
    }

    // Two-way binding helper
    function bindInputs(container) {
        const inputs = container.querySelectorAll('input[data-state]');
        inputs.forEach(input => {
            const path = input.getAttribute('data-state').split('.');
            
            // Initial value from store
            let val = store.state;
            for(let p of path) val = val[p];
            input.value = val;

            // Listen for input changes
            input.addEventListener('input', (e) => {
                const v = parseFloat(e.target.value);
                if (isNaN(v)) return;
                
                if (path.length === 2) {
                    store.set({
                        [path[0]]: { ...store.state[path[0]], [path[1]]: v }
                    });
                } else {
                    store.set({ [path[0]]: v });
                }
            });
        });
    }

    // Main render loop based on state changes
    store.subscribe((state) => {
        // Update Nav UI
        navEl.querySelectorAll('.nav-item').forEach(btn => {
            if (btn.textContent === ConceptModules[state.activeModule].title) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });

        // Check if controls need to be swapped
        const mod = ConceptModules[state.activeModule];
        if (!controlsEl.dataset.currentModule || controlsEl.dataset.currentModule !== state.activeModule) {
            controlsEl.dataset.currentModule = state.activeModule;
            controlsEl.innerHTML = mod.controls;
            conceptContent.innerHTML = mod.conceptHtml || '<p>No concept information available.</p>';
            bindInputs(controlsEl);
            renderer.clear();
        } else {
            // Just value updates, do nothing to DOM structure
        }

        // Render visualization
        mod.render(renderer, state);
    });
});
