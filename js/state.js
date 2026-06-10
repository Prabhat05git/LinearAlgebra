export class StateManager {
    constructor() {
        this.listeners = [];
        this.state = {
            activeModule: 'vector_addition',
            // Global state vectors
            v1: { x: 2, y: 1 },
            v2: { x: 1, y: 3 },
            // Global state matrix
            matrix: { a: 1, b: 0.5, c: 0, d: 1 }, // Default shear
            
            // Viewport
            zoom: 1,
            pan: { x: 0, y: 0 },
            
            // Overlay Text
            infoText: ''
        };
    }

    subscribe(listener) {
        this.listeners.push(listener);
        // initial fire
        listener(this.state);
        return () => {
            this.listeners = this.listeners.filter(l => l !== listener);
        };
    }

    set(newState) {
        this.state = { ...this.state, ...newState };
        this.notify();
    }

    notify() {
        for (let listener of this.listeners) {
            listener(this.state);
        }
    }
}

export const store = new StateManager();
