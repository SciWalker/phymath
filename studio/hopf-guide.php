<?php if (!defined('PHYMATH_ASSETS')) exit; ?>
<section id="circles">
  <h2>How can two circles link without meeting?</h2>
  <p>Start with <a href="<?=destination('hopf')?>?example=pair#viewer">Linked pair</a>. Follow one colour all the way around. At a crossing, the two strands appear at the same place on your screen, but one passes behind the other. Turn the model to see the gap. Imagine making both loops from wire. You could slide them around, but you could never pull them apart without cutting one.</p>
  <p>In the classic Hopf fibration, <strong>every pair of distinct fibres links once</strong>. The surprising part is that every point of the space belongs to exactly one such circle. To describe that space, start with a familiar sphere.</p>
  <dl class="dimensions">
    <dt>S¹</dt><dd>A circle. Two coordinates satisfy x² + y² = 1. One angle locates a point.</dd>
    <dt>S²</dt><dd>The surface of a ball. Three coordinates satisfy x² + y² + z² = 1. You need two directions, like latitude and longitude.</dd>
    <dt>S³</dt><dd>The unit three-sphere. Four coordinates satisfy x² + y² + z² + w² = 1. The constraint leaves three independent directions of motion.</dd>
  </dl>
  <p>The superscript counts the dimensions of the surface. To work with S³, group the four real coordinates into two complex numbers, z₁ = x + iy and z₂ = z + iw. Then the same constraint reads <strong>|z₁|² + |z₂|² = 1</strong>.</p>
</section>
<section id="map">
  <h2>One point stands for a whole circle</h2>
  <p>Think of z₁ and z₂ as arrows in two complex planes. Turn both arrows by the same angle t. Their lengths stay fixed, as does the angle <em>between</em> their directions. The pair traces a great circle in S³ as t runs from 0 to 2π.</p>
  <div class="equation"><span>Common rotation</span>(z₁, z₂) → (e<sup>it</sup>z₁, e<sup>it</sup>z₂)</div>
  <p>The <strong>Hopf map</strong> assigns a point (X, Y, Z) on S² to the pair. The bar below denotes complex conjugation, which reverses the angle of the first arrow. Re and Im mean the real and imaginary parts.</p>
  <div class="equation"><span>Hopf map · S³ → S²</span>
    X = 2 Re(<span class="overline">z₁</span> z₂)<br>
    Y = 2 Im(<span class="overline">z₁</span> z₂)<br>
    Z = |z₁|² − |z₂|²
  </div>
  <p>The common rotation cancels in the product because e<sup>−it</sup>e<sup>it</sup> = 1. All the points on that circle therefore have the same image. The full set of points that map to one chosen point is its <strong>fibre</strong>.</p>
  <details><summary>Why does the image lie on the unit sphere?</summary>
    <p>Write A = |z₁|² and B = |z₂|². The first two coordinates give X² + Y² = 4AB. Adding the third gives</p>
    <div class="equation">4AB + (A − B)² = (A + B)² = 1.</div>
    <p>Conversely, Z fixes both lengths through A = (1 + Z)/2 and B = (1 − Z)/2. Away from the poles, X + iY fixes the relative angle. Only the common phase remains free. At a pole one arrow vanishes and the remaining arrow still traces a circle.</p>
  </details>
  <details><summary>How does the complex ratio give the same map?</summary>
    <p>When z₁ ≠ 0, let C = z₂/z₁ = u + iv. Dividing removes the common phase. Normalisation then gives |z₁|² = 1/(1 + |C|²). Substitute into the map above to get an inverse stereographic projection.</p>
    <div class="equation">(X, Y, Z) = (2u, 2v, 1 − |C|²) / (1 + |C|²)</div>
    <p>At z₁ = 0 the ratio becomes the point at infinity, corresponding to (0, 0, −1). This is why a complex plane with one point added can label all the fibres.</p>
  </details>
</section>
<section id="projection">
  <h2>How do we see four coordinates in 3D?</h2>
  <p>The Hopf map tells us which points belong together. To <em>draw</em> them, we use a different operation called <strong>stereographic projection</strong>.</p>
  <figure class="projection">
    <svg viewBox="0 0 440 238" role="img" aria-label="A straight line from the north pole N through point P on a unit circle meets the horizontal axis at Q, twice as far from the centre as the circle’s radius.">
      <g stroke="currentColor" fill="none" stroke-width="1.5">
        <circle cx="138" cy="120" r="90"/>
        <path d="M20 120H413 M138 12V222" opacity=".6"/>
        <path d="M210 66V120" stroke-dasharray="4 4"/>
        <path d="M138 30L318 120" stroke="#6ef1db" stroke-width="2.5"/>
      </g>
      <g fill="#6ef1db"><circle cx="138" cy="30" r="5"/><circle cx="210" cy="66" r="5"/><circle cx="318" cy="120" r="5"/></g>
      <g fill="currentColor" font-size="14"><text x="149" y="24">N (0, 1)</text><text x="218" y="58">P (0.8, 0.6)</text><text x="312" y="143">Q (2, 0)</text><text x="121" y="139">0</text><text x="201" y="139">0.8</text><text x="233" y="112">1</text></g>
    </svg>
    <figcaption>Projecting a circle onto a line. The same construction works one dimension higher at each step.</figcaption>
  </figure>
  <p>Draw a line from N through P. To reach the horizontal axis it must drop 1 unit, while the drop to P is only 0.4. Similar triangles give a horizontal distance of 0.8 / 0.4 = 2. For any point (x, y) on the circle except N, the result is x / (1 − y).</p>
  <p>The explorer repeats this construction from (0, 0, 0, 1) on S³ to the hyperplane w = 0. The line must drop from w = 1 to w = 0, so all three remaining coordinates receive the same scale factor.</p>
  <div class="equation"><span>Projection used by the renderer</span>
    (x, y, z, w) → (x, y, z) / (1 − w)
  </div>
  <p>This projection preserves local angles, though it changes distances. Circles remain circles except for the one Hopf fibre through the projection point. Removing that point turns its image into an infinite straight line. In our coordinates this is the vertical axis. The other polar fibre projects to a unit circle around that axis.</p>
</section>
<section id="tori">
  <h2>Where do the nested tori come from?</h2>
  <p>In <a href="<?=destination('hopf')?>?example=classic#viewer">Hopf torus</a>, the angle α sets the arrow lengths to cos α and sin α. The identity cos² α + sin² α = 1 keeps the pair on S³. Choose a relative phase φ and trace one fibre by varying t.</p>
  <div class="equation">z₁ = cos α · e<sup>it</sup><br>z₂ = sin α · e<sup>i(t + φ)</sup></div>
  <p>The image on S² has longitude φ and polar angle 2α measured from the north pole. Holding α fixed and varying φ gives a latitude circle on S². Take <em>all</em> its fibres together in S³ and you get a torus. Its projected slanting circles are called <strong>Villarceau circles</strong>.</p>
  <p>Try <a href="<?=destination('hopf')?>?example=shells#viewer">Nested tori</a>. Each layer uses a different α. Increasing <strong>Fibres</strong> samples more curves. Increasing <strong>Layers</strong> spreads the same total among more tori. <strong>Highlight one fibre</strong> picks out the first curve on the outermost layer. The entire fibration has infinitely many fibres.</p>
  <details><summary>Derive the hole size shown above</summary>
    <p>Let r be the distance from the vertical axis and h the height after projection. With s = t + φ, the formulas give r = cos α / (1 − sin α sin s) and h = sin α cos s / (1 − sin α sin s). Eliminating s gives</p>
    <div class="equation">(r − sec α)² + h² = tan² α.</div>
    <p>Revolving this circle around the vertical axis gives a torus with major radius sec α and tube radius tan α. Its inner and outer radii are sec α − tan α and sec α + tan α. At 45° these are √2 − 1 and √2 + 1. Their product is always 1.</p>
  </details>
</section>
<section id="qubit">
  <h2>Why a qubit lives on a sphere</h2>
  <p>A pure single-qubit state has two complex amplitudes. The same normalisation condition places the pair on S³. In the computational basis we write</p>
  <div class="equation">|ψ⟩ = z₁|0⟩ + z₂|1⟩<br>
    = e<sup>it</sup>(cos α |0⟩ + e<sup>iφ</sup> sin α |1⟩).</div>
  <p>The common factor e<sup>it</sup> is a <strong>global phase</strong>. It leaves every measurement probability unchanged. Identifying all these equivalent vectors gives one point on the Bloch sphere. This is the classic Hopf map in quantum mechanics.</p>
  <p>Move the global phase slider. Both arrows turn, yet the gold point stays put. A dashed gold line indicates the far side of the sphere. Now change the relative phase φ. The second arrow turns relative to the first and the Bloch point travels around a latitude.</p>
  <div class="phase-lab">
    <svg id="bloch-demo" viewBox="0 0 470 218" role="img" aria-label="The two complex amplitudes on the left determine the Bloch vector on the right.">
      <g stroke="#88b0d8" stroke-width="1" fill="none">
        <?php foreach ([65,185] as $cx): ?>
          <g transform="translate(<?=$cx?> 101)"><circle r="46"/><path d="M-51 0H51M0 -51V51" opacity=".5"/></g>
        <?php endforeach; ?>
        <circle cx="355" cy="101" r="80"/>
        <ellipse cx="355" cy="101" rx="80" ry="40" stroke-dasharray="4 3"/>
        <path d="M355 31.72V170.28M291 77L419 125M403 69L307 133" opacity=".6"/>
        <ellipse id="latitude" cx="355" cy="101" rx="80" ry="40" stroke="#7beee1"/>
      </g>
      <g font-size="15" text-anchor="middle" fill="#dbeaff">
        <text x="65" y="182">z₁</text><text x="185" y="182">z₂</text>
        <text x="355" y="207">Bloch vector</text>
        <text x="363" y="15">|0⟩</text><text x="363" y="187">|1⟩</text>
        <text x="445" y="131">X</text><text x="281" y="148">Y</text>
      </g>
      <?php foreach ([['first',65,'#78eee0'],['second',185,'#c0a6ff'],['state',355,'#ffd275']] as [$key,$cx,$colour]): ?>
        <g id="<?=$key?>-vector" fill="<?=$colour?>">
          <line x1="<?=$cx?>" y1="101" stroke="<?=$colour?>" stroke-width="3" stroke-linecap="round"/>
          <circle r="5"/>
        </g>
      <?php endforeach; ?>
    </svg>
    <?php foreach ([['global','Global phase t',360,0],['relative','Relative phase φ',360,0],['mix','Amplitude angle α',90,45]] as [$id,$label,$max,$start]): ?>
      <label><?=$label?> <output id="<?=$id?>-value" for="<?=$id?>"></output>
        <input type="range" id="<?=$id?>" min="0" max="<?=$max?>" value="<?=$start?>" step="1">
      </label>
    <?php endforeach;?>
    <div class="readouts"><div>Bloch vector (X, Y, Z)<output id="coordinates"></output></div>
      <div>Measure 0<output id="zero"></output></div>
      <div>Measure 1<output id="one"></output></div>
      <div>Measure + in the X basis<output id="plus"></output></div>
    </div>
    <button type="button" id="phase-reset">Reset example</button>
  </div>
  <p>At α = 45°, the probabilities for 0 and 1 are both ½. Try φ = 0° and 180°. The two states have identical probabilities in the computational basis, yet an X measurement gives the + outcome with certainty for the first state and never for the second. <strong>Relative phase has observable effects.</strong></p>
  <details><summary>From amplitudes to Pauli measurements and density matrices</summary>
    <p>Substitute the amplitudes into the Hopf map. The resulting coordinates are the expectation values of the three Pauli observables.</p>
    <div class="equation">X = ⟨σ<sub>x</sub>⟩ = sin(2α) cos φ<br>Y = ⟨σ<sub>y</sub>⟩ = sin(2α) sin φ<br>Z = ⟨σ<sub>z</sub>⟩ = cos(2α)</div>
    <p>Each observable has outcomes +1 and −1. Thus P(+) in the X basis is (1 + X)/2. Likewise P(0) = (1 + Z)/2 = cos² α, and P(1) = sin² α.</p>
    <p>The density matrix of the pure state is ρ = |ψ⟩⟨ψ|. Multiplying the column vector by its conjugate transpose cancels the global phase again.</p>
    <div class="equation">ρ = ½ (I + Xσ<sub>x</sub> + Yσ<sub>y</sub> + Zσ<sub>z</sub>)</div>
    <p>Its diagonal entries are (1 + Z)/2 and (1 − Z)/2. The upper-right entry is (X − iY)/2 and the lower-left is its conjugate. Pure states lie on the unit sphere. Mixed states lie inside it, with the maximally mixed state I/2 at the centre.</p>
  </details>
</section>
<section id="knots">
  <h2>What changes when the windings change?</h2>
  <p>So far the arrows have rotated together. Let them make p and q turns respectively while t runs from 0 to 2π. The explorer uses this more general rule for its presets.</p>
  <div class="equation">z₁ = cos α · e<sup>ipt</sup><br>z₂ = sin α · e<sup>i(qt + φ/p)</sup></div>
  <p>Here φ labels the whole curve. You can check that p arg(z₂) − q arg(z₁) stays equal to φ modulo 2π. The chosen integers are coprime, so the moving point traces one closed curve before returning to its starting position.</p>
  <dl class="dimensions">
    <dt>(1, 1)</dt><dd>Classic Hopf. Every curve is a circle, and any two link once.</dd>
    <dt>(1, −1)</dt><dd>Mirror Hopf. Reversing the second rotation reverses the handedness of the linking.</dd>
    <dt>(1, 2)</dt><dd>Each regular orbit is an unknot. Two regular orbits link twice.</dd>
    <dt>(2, 3)</dt><dd><a href="<?=destination('hopf')?>?example=knot#viewer">Trefoil</a>. A single strand already forms a knot.</dd>
    <dt>(3, 5)</dt><dd><a href="<?=destination('hopf')?>?example=weave#viewer">Fivefold weave</a>. Follow a single strand as it winds three times around the hole and five times around the tube.</dd>
  </dl>
  <p>The weighted examples are <strong>Seifert fibrations</strong>. Where one amplitude vanishes, the other can return early if its winding has magnitude greater than one. These exceptional orbits are outside the slider range. Only the (1, 1) motion represents a common phase in the qubit coordinates above.</p>
</section>
<section id="challenge">
  <h2>Test your understanding</h2>
  <details><summary>If α = 30° and φ = 0°, where is the Bloch point?</summary>
    <p>Double α to get the polar angle 60°. The point is (√3/2, 0, ½). The probability of measuring 0 is ¾. Check it in the <a href="#qubit">qubit example</a>.</p>
  </details>
  <details><summary>What happens as the torus angle approaches 90°?</summary>
    <p>The inner radius tends to zero and the outer radius grows without bound. At 90° the first amplitude vanishes. The remaining circle passes through the projection point, so its finite image is the vertical line.</p>
  </details>
  <details><summary>Is a linked pair the same as a trefoil?</summary>
    <p>No. A linked pair has two separate components. Cut either circle and the other is still an unknot. A trefoil has one component. Set Fibres to 1 and switch between Classic Hopf and Weighted (2, 3) to compare them.</p>
  </details>
</section>
<section class="further">
  <h2>Further reading</h2>
  <p>Adapted from PhyMath’s articles on stereographic projection and single-qubit geometry. The coordinate order and projection pole here match the explorer.</p>
  <a class="row" href="https://nilesjohnson.net/hopf-articles/Lyons_Elem-intro-Hopf-fibration.pdf">David W. Lyons · An Elementary Introduction to the Hopf Fibration ↗</a>
  <a class="row" href="https://www.physik.fu-berlin.de/en/einrichtungen/ag/ag-eisert/teaching/ss26/sheet_05.pdf">Freie Universität Berlin · Bloch sphere exercises ↗</a>
  <a class="row" href="https://intlpress.com/site/pub/files/_fulltext/journals/atmp/2013/0017/0001/ATMP-2013-0017-0001-a001.pdf#page=130">Seifert orbits and torus knots · Section 7 ↗</a>
  <a class="row" href="#viewer">Back to the explorer ↑</a>
</section>
