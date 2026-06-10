export class Vector2 {
    constructor(x = 0, y = 0) {
        this.x = x;
        this.y = y;
    }

    add(v) { return new Vector2(this.x + v.x, this.y + v.y); }
    sub(v) { return new Vector2(this.x - v.x, this.y - v.y); }
    scale(s) { return new Vector2(this.x * s, this.y * s); }
    dot(v) { return this.x * v.x + this.y * v.y; }
    cross(v) { return this.x * v.y - this.y * v.x; } // 2D pseudo-cross product (scalar area)
    magSq() { return this.x * this.x + this.y * this.y; }
    mag() { return Math.sqrt(this.magSq()); }
    normalize() {
        const m = this.mag();
        return m === 0 ? new Vector2() : new Vector2(this.x / m, this.y / m);
    }
    angle() { return Math.atan2(this.y, this.x); }
    clone() { return new Vector2(this.x, this.y); }

    static fromAngle(angle, mag = 1) {
        return new Vector2(Math.cos(angle) * mag, Math.sin(angle) * mag);
    }
}

export class Matrix2x2 {
    constructor(a = 1, b = 0, c = 0, d = 1) {
        // [a b]
        // [c d]
        this.a = a; this.b = b;
        this.c = c; this.d = d;
    }

    multVec(v) {
        return new Vector2(
            this.a * v.x + this.b * v.y,
            this.c * v.x + this.d * v.y
        );
    }

    multMat(m) {
        return new Matrix2x2(
            this.a * m.a + this.b * m.c,  this.a * m.b + this.b * m.d,
            this.c * m.a + this.d * m.c,  this.c * m.b + this.d * m.d
        );
    }

    transpose() {
        return new Matrix2x2(this.a, this.c, this.b, this.d);
    }

    det() {
        return this.a * this.d - this.b * this.c;
    }

    inv() {
        const d = this.det();
        if (Math.abs(d) < 1e-10) return null;
        return new Matrix2x2(
            this.d / d, -this.b / d,
            -this.c / d, this.a / d
        );
    }

    eigenvalues() {
        const tr = this.a + this.d;
        const d = this.det();
        const gap = tr * tr - 4 * d;
        if (gap < 0) return []; // Complex eigenvalues
        if (gap === 0) return [tr / 2];
        const sqrtGap = Math.sqrt(gap);
        return [(tr + sqrtGap) / 2, (tr - sqrtGap) / 2];
    }

    eigenvectors() {
        const evals = this.eigenvalues();
        const evecs = [];
        for (let l of evals) {
            // Solve (A - lambda*I)v = 0
            // [a-l  b ] [x] = 0
            // [ c  d-l] [y]
            let v;
            if (Math.abs(this.b) > 1e-10) {
                v = new Vector2(this.b, l - this.a);
            } else if (Math.abs(this.c) > 1e-10) {
                v = new Vector2(l - this.d, this.c);
            } else {
                v = new Vector2(this.a === l ? 1 : 0, this.d === l ? 1 : 0);
            }
            if (v.mag() > 1e-10) evecs.push(v.normalize());
        }
        return evecs;
    }
}
