import { Vector2, Matrix2x2 } from './math.js';

export const ConceptModules = {
    vector_addition: {
        title: 'Vector Addition',
        controls: `
            <div class="control-group">
                <label>Vector 1 (Red)</label>
                <div class="vector-input">
                    <input type="number" id="v1x" step="0.5" data-state="v1.x">
                    <input type="number" id="v1y" step="0.5" data-state="v1.y">
                </div>
                <label>Vector 2 (Green)</label>
                <div class="vector-input">
                    <input type="number" id="v2x" step="0.5" data-state="v2.x">
                    <input type="number" id="v2y" step="0.5" data-state="v2.y">
                </div>
            </div>
            <div class="info-panel">
                <p>Result = v1 + v2</p>
            </div>
        `,
        conceptHtml: `
            <h1>Vector Addition</h1>
            <p>Vector addition is the process of combining two vectors to form a new vector, called the resultant vector. Geometrically, this can be visualized using the <strong>tip-to-tail</strong> method or the <strong>parallelogram</strong> method.</p>
            <h2>Algebraic Definition</h2>
            <div class="math-eq">
                v<sub>result</sub> = [x<sub>1</sub> + x<sub>2</sub>, y<sub>1</sub> + y<sub>2</sub>]
            </div>
            <p>If you have a vector <strong>v1 = (2, 1)</strong> and a vector <strong>v2 = (1, 3)</strong>, their sum is <strong>(3, 4)</strong>. Notice how the x and y components are simply added together.</p>
            <h2>Geometric Intuition</h2>
            <ul>
                <li><strong>Tip-to-Tail:</strong> Place the tail of the second vector at the tip of the first vector. The resultant vector goes from the tail of the first to the tip of the second.</li>
                <li><strong>Parallelogram:</strong> Place both vectors so their tails meet at the origin. They form two adjacent sides of a parallelogram. The resultant vector is the diagonal of this parallelogram starting from the origin.</li>
            </ul>
        `,
        render(renderer, state) {
            const v1 = new Vector2(state.v1.x, state.v1.y);
            const v2 = new Vector2(state.v2.x, state.v2.y);
            const result = v1.add(v2);

            renderer.drawVector(v1, 'vec1', 'i', new Vector2(0,0), false, `Vector 1: (${v1.x}, ${v1.y})`);
            renderer.drawVector(v2, 'vec2', 'j', new Vector2(0,0), false, `Vector 2: (${v2.x}, ${v2.y})`);
            
            // Draw dashed lines to show parallelogram
            renderer.drawVector(v2, 'vec2_proj', 'j', v1, true);
            renderer.drawVector(v1, 'vec1_proj', 'i', v2, true);
            
            renderer.drawVector(result, 'result', 'result', new Vector2(0,0), false, `Result: (${result.x}, ${result.y})`);
            renderer.drawText(`(${result.x.toFixed(1)}, ${result.y.toFixed(1)})`, result, 'res-text', 'var(--vector-result)');
        }
    },
    
    dot_product: {
        title: 'Dot & Cross Product',
        controls: `
            <div class="control-group">
                <label>Vector 1</label>
                <div class="vector-input">
                    <input type="number" id="v1x" step="0.5" data-state="v1.x">
                    <input type="number" id="v1y" step="0.5" data-state="v1.y">
                </div>
                <label>Vector 2</label>
                <div class="vector-input">
                    <input type="number" id="v2x" step="0.5" data-state="v2.x">
                    <input type="number" id="v2y" step="0.5" data-state="v2.y">
                </div>
            </div>
            <div class="info-panel" id="product-info" style="font-family: monospace; font-size: 1.1em; color: var(--accent-success)">
            </div>
        `,
        conceptHtml: `
            <h1>Dot Product & Cross Product</h1>
            <p>These are two fundamental ways to multiply vectors together, yielding completely different mathematical objects.</p>
            
            <h2>Dot Product (Scalar)</h2>
            <p>The dot product tells you how much of vector A points in the same direction as vector B. It returns a single number (a scalar).</p>
            <div class="math-eq">A · B = |A| |B| cos(θ) = A<sub>x</sub>B<sub>x</sub> + A<sub>y</sub>B<sub>y</sub></div>
            <ul>
                <li>If the vectors point in the exact same direction, the dot product is maximized.</li>
                <li>If the vectors are perpendicular, the dot product is exactly <strong>0</strong>.</li>
                <li>If they point in opposite directions, the dot product is negative.</li>
            </ul>

            <h2>Cross Product (Area / Vector)</h2>
            <p>In 3D, the cross product returns a new vector perpendicular to the first two. In 2D, we calculate a "pseudo-cross product" which returns a scalar representing the <strong>signed area of the parallelogram</strong> spanned by the two vectors.</p>
            <div class="math-eq">A × B = A<sub>x</sub>B<sub>y</sub> - A<sub>y</sub>B<sub>x</sub></div>
            <p>If the vectors are collinear (pointing in the exact same or opposite directions), they span no area, and the cross product is 0.</p>
        `,
        render(renderer, state) {
            const v1 = new Vector2(state.v1.x, state.v1.y);
            const v2 = new Vector2(state.v2.x, state.v2.y);
            const dot = v1.dot(v2);
            const cross = v1.cross(v2);
            
            renderer.drawVector(v1, 'vec1', 'i', new Vector2(0,0), false, `Vector 1: (${v1.x}, ${v1.y})`);
            renderer.drawVector(v2, 'vec2', 'j', new Vector2(0,0), false, `Vector 2: (${v2.x}, ${v2.y})`);
            
            // Draw projection of v2 onto v1
            const v1Norm = v1.normalize();
            const projMag = v2.dot(v1Norm);
            const proj = v1Norm.scale(projMag);
            
            renderer.drawVector(proj, 'proj', 'result', new Vector2(0,0), false, `Projection of V2 onto V1`);
            renderer.drawVector(v2.sub(proj), 'proj_dash', 'rgba(255,255,255,0.5)', proj, true);
            
            // Parallelogram for cross product area
            const p0 = new Vector2(0,0);
            const p3 = v1.add(v2);
            renderer.drawPolygon([p0, v1, p3, v2], 'cross_area', 'rgba(139, 92, 246, 0.2)', 'rgba(139, 92, 246, 0.5)', `Cross Product Area: ${Math.abs(cross).toFixed(2)}`);

            const infoEl = document.getElementById('product-info');
            if(infoEl) {
                infoEl.innerHTML = `Dot Product: ${dot.toFixed(2)}<br>Cross (Area): ${cross.toFixed(2)}`;
            }
        }
    },

    matrix_transform: {
        title: 'Matrix Transformations',
        controls: `
            <div class="control-group">
                <label>Transformation Matrix (A)</label>
                <div class="matrix-input">
                    <input type="number" id="ma" step="0.1" data-state="matrix.a">
                    <input type="number" id="mb" step="0.1" data-state="matrix.b">
                    <input type="number" id="mc" step="0.1" data-state="matrix.c">
                    <input type="number" id="md" step="0.1" data-state="matrix.d">
                </div>
                <label>Vector to Transform (v)</label>
                <div class="vector-input">
                    <input type="number" id="v1x" step="0.5" data-state="v1.x">
                    <input type="number" id="v1y" step="0.5" data-state="v1.y">
                </div>
            </div>
            <div class="info-panel" id="matrix-info" style="font-family: monospace;"></div>
        `,
        conceptHtml: `
            <h1>Matrix Transformations</h1>
            <p>A matrix is essentially a function that takes in a vector and spits out a new, transformed vector. In linear algebra, these transformations must keep grid lines parallel and evenly spaced, and the origin must remain fixed.</p>
            
            <h2>Basis Vectors</h2>
            <p>To understand a 2x2 matrix, just look at where it sends the basis vectors <strong>i-hat (1, 0)</strong> and <strong>j-hat (0, 1)</strong>.</p>
            <div class="math-eq">
                [a  b]<br>
                [c  d]
            </div>
            <p>The first column <code>[a, c]</code> is where <strong>i-hat</strong> lands. The second column <code>[b, d]</code> is where <strong>j-hat</strong> lands.</p>
            
            <h2>The Determinant</h2>
            <p>The determinant measures the scaling factor of the area under the transformation. The unit square (area 1) transforms into a parallelogram. The area of that new parallelogram is exactly the absolute value of the determinant.</p>
            <ul>
                <li><strong>det(A) > 0:</strong> Space is preserved in orientation.</li>
                <li><strong>det(A) < 0:</strong> Space is flipped (e.g., a reflection).</li>
                <li><strong>det(A) = 0:</strong> Space is squished into a line or a point. The matrix is non-invertible.</li>
            </ul>
        `,
        render(renderer, state) {
            const m = new Matrix2x2(state.matrix.a, state.matrix.b, state.matrix.c, state.matrix.d);
            const iHat = new Vector2(1, 0);
            const jHat = new Vector2(0, 1);
            
            const iTrans = m.multVec(iHat);
            const jTrans = m.multVec(jHat);
            
            const det = m.det();
            
            // Draw transformed grid logic can be complex in SVG, let's draw the unit square transformed
            const p0 = new Vector2(0,0);
            renderer.drawPolygon([p0, iTrans, iTrans.add(jTrans), jTrans], 'unit_square', 
                det < 0 ? 'rgba(239, 68, 68, 0.3)' : 'rgba(16, 185, 129, 0.3)', 'transparent',
                `Determinant (Area): ${det.toFixed(2)}`
            );
            
            renderer.drawVector(iTrans, 'ihat', 'i', new Vector2(0,0), false, `Transformed i-hat: (${iTrans.x.toFixed(2)}, ${iTrans.y.toFixed(2)})`);
            renderer.drawVector(jTrans, 'jhat', 'j', new Vector2(0,0), false, `Transformed j-hat: (${jTrans.x.toFixed(2)}, ${jTrans.y.toFixed(2)})`);
            
            // Custom vector
            const v = new Vector2(state.v1.x, state.v1.y);
            const vTrans = m.multVec(v);
            
            renderer.drawVector(v, 'orig_v', 'rgba(255,255,255,0.4)', new Vector2(0,0), false, `Original Vector`);
            renderer.drawVector(vTrans, 'trans_v', 'result', new Vector2(0,0), false, `Transformed Vector: (${vTrans.x.toFixed(2)}, ${vTrans.y.toFixed(2)})`);

            const infoEl = document.getElementById('matrix-info');
            if(infoEl) {
                infoEl.innerHTML = `Determinant: ${det.toFixed(2)}<br>Transformed Vector: (${vTrans.x.toFixed(2)}, ${vTrans.y.toFixed(2)})`;
            }
        }
    },

    eigenvalues: {
        title: 'Eigenvectors & Eigenvalues',
        controls: `
            <div class="control-group">
                <label>Matrix</label>
                <div class="matrix-input">
                    <input type="number" id="ma" step="0.1" data-state="matrix.a">
                    <input type="number" id="mb" step="0.1" data-state="matrix.b">
                    <input type="number" id="mc" step="0.1" data-state="matrix.c">
                    <input type="number" id="md" step="0.1" data-state="matrix.d">
                </div>
            </div>
            <div class="info-panel" id="eigen-info" style="font-family: monospace;"></div>
        `,
        conceptHtml: `
            <h1>Eigenvectors & Eigenvalues</h1>
            <p>When you apply a linear transformation, most vectors get knocked off their original span (the line passing through the origin and the vector). However, for many matrices, there exist special vectors that stay on their original span. They only get stretched or squished.</p>
            
            <h2>Definition</h2>
            <p>An <strong>Eigenvector</strong> (v) is a non-zero vector that only changes by a scalar factor when the linear transformation (A) is applied to it.</p>
            <p>The <strong>Eigenvalue</strong> (λ) is that scalar factor. It tells you how much the eigenvector is stretched or squished.</p>
            <div class="math-eq">A v = λ v</div>
            
            <h2>Intuition</h2>
            <ul>
                <li>If <strong>λ > 1</strong>, the eigenvector stretches.</li>
                <li>If <strong>0 < λ < 1</strong>, the eigenvector shrinks.</li>
                <li>If <strong>λ < 0</strong>, the eigenvector flips direction.</li>
                <li>If there are no real eigenvalues (only complex ones), it means the matrix involves a rotation that knocks every vector off its span.</li>
            </ul>
        `,
        render(renderer, state) {
            const m = new Matrix2x2(state.matrix.a, state.matrix.b, state.matrix.c, state.matrix.d);
            const evals = m.eigenvalues();
            const evecs = m.eigenvectors();

            const infoEl = document.getElementById('eigen-info');
            let infoHtml = '';

            if (evals.length === 0) {
                infoHtml = '<span style="color: var(--accent-danger)">Complex Eigenvalues (Rotation)</span>';
            } else {
                for (let i = 0; i < evals.length; i++) {
                    const l = evals[i];
                    const v = evecs[i];
                    if (v) {
                        // Draw span line
                        const start = v.scale(-10);
                        const end = v.scale(10);
                        renderer.drawVector(start, 'span1_'+i, 'rgba(255,255,255,0.1)', end, true);
                        
                        // Draw eigenvector
                        renderer.drawVector(v, 'evec_'+i, 'i', new Vector2(0,0), false, `Eigenvector ${i+1}`);
                        // Draw transformed vector
                        const transV = m.multVec(v);
                        renderer.drawVector(transV, 'evec_trans_'+i, 'result', new Vector2(0,0), false, `Transformed Eigenvector (λ = ${l.toFixed(2)})`);
                        
                        infoHtml += `λ${i+1} = ${l.toFixed(2)}, v = (${v.x.toFixed(2)}, ${v.y.toFixed(2)})<br>`;
                    }
                }
            }
            if(infoEl) infoEl.innerHTML = infoHtml;
        }
    },

    svd: {
        title: 'Singular Value Decomposition',
        controls: `
            <div class="control-group">
                <label>Matrix A</label>
                <div class="matrix-input">
                    <input type="number" id="ma" step="0.1" data-state="matrix.a">
                    <input type="number" id="mb" step="0.1" data-state="matrix.b">
                    <input type="number" id="mc" step="0.1" data-state="matrix.c">
                    <input type="number" id="md" step="0.1" data-state="matrix.d">
                </div>
            </div>
            <p style="font-size: 0.8rem; color: var(--text-muted);">SVD represents the matrix as a rotation, scaling, and another rotation. The circle transforms into an ellipse.</p>
        `,
        conceptHtml: `
            <h1>Singular Value Decomposition (SVD)</h1>
            <p>Singular Value Decomposition is a way of factoring any matrix into three simpler transformations: a rotation, a scaling, and another rotation.</p>
            <div class="math-eq">A = U Σ V<sup>T</sup></div>
            
            <h2>Geometric Meaning</h2>
            <p>If you take a perfect circle (a set of vectors all with magnitude 1) and apply a matrix transformation to it, the circle will generally deform into an <strong>ellipse</strong>.</p>
            <ul>
                <li><strong>V<sup>T</sup> (Rotation 1):</strong> Rotates the basis vectors so they align perfectly with the axes that will eventually become the major and minor axes of the ellipse.</li>
                <li><strong>Σ (Scaling):</strong> Stretches the circle along the coordinate axes. The amounts of stretch are the <strong>Singular Values</strong> (σ₁, σ₂). These become the lengths of the semi-major and semi-minor axes of the ellipse.</li>
                <li><strong>U (Rotation 2):</strong> Rotates the resulting ellipse into its final position in space.</li>
            </ul>
            <p>In our visualization, you can see the unit circle transform into the ellipse. The longest and shortest vectors on that ellipse correspond to the singular values!</p>
        `,
        render(renderer, state) {
            const m = new Matrix2x2(state.matrix.a, state.matrix.b, state.matrix.c, state.matrix.d);
            
            // Draw unit circle and transformed ellipse by sampling points
            const circlePoints = [];
            const ellipsePoints = [];
            const steps = 60;
            for(let i=0; i<steps; i++) {
                const theta = (i / steps) * Math.PI * 2;
                const v = Vector2.fromAngle(theta);
                circlePoints.push(v);
                ellipsePoints.push(m.multVec(v));
            }
            
            renderer.drawPolygon(circlePoints, 'unit_circle', 'transparent', 'rgba(255,255,255,0.2)', 'Unit Circle');
            renderer.drawPolygon(ellipsePoints, 'transformed_ellipse', 'rgba(139, 92, 246, 0.1)', 'var(--accent-secondary)', 'Transformed Ellipse');
            
            // Find major and minor axes roughly by finding max and min magnitude in ellipse
            let maxM = 0, minM = Infinity;
            let maxV = null, minV = null;
            for (let p of ellipsePoints) {
                const mag = p.mag();
                if (mag > maxM) { maxM = mag; maxV = p; }
                if (mag < minM) { minM = mag; minV = p; }
            }
            
            if (maxV) renderer.drawVector(maxV, 'sigma1', 'result', new Vector2(0,0), false, `σ1 (Major Axis): ${maxM.toFixed(2)}`);
            if (minV) renderer.drawVector(minV, 'sigma2', 'i', new Vector2(0,0), false, `σ2 (Minor Axis): ${minM.toFixed(2)}`);
        }
    }
};
