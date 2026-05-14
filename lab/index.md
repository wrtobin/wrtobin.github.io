---
title: Lab
kicker: Browser-runnable experiments
lede: Public-safe toy experiments for numerical and scientific-computing concepts in the browser.
permalink: /lab/
extra_css:
  - /assets/css/lab.css
---

<div class="lab-disclaimer">
	<p>These are public-safe toy experiments for demonstrating numerical and scientific-computing concepts in the browser. They are not derived from controlled work, production systems, or non-public datasets.</p>
</div>

The Lab collects compact browser-runnable experiments in numerical and scientific computing. Each page stays lightweight, loads only the runtime it needs, and presents public-safe toy examples rather than build-system details.

## Runtime tracks

<div class="lab-section">
<div class="lab-grid lab-grid--cards">
	<article class="lab-card lab-card--feature">
		<div class="lab-card__body">
			<h2><a href="{{ '/lab/cxx-wasm/' | relative_url }}">Direct C/C++ to Wasm</a></h2>
			<p>Small compiled kernels loaded directly in the browser for focused numerical experiments and interactive comparisons.</p>
		</div>
	</article>
	<article class="lab-card lab-card--feature">
		<div class="lab-card__body">
			<h2><a href="{{ '/lab/python-pyodide/' | relative_url }}">Python in the browser</a></h2>
			<p>Browser-side Python demos that start on demand and stay centered on inspectable toy problems.</p>
		</div>
	</article>
</div>
</div>

## Current demos

<div class="lab-section">
<div class="lab-grid lab-grid--cards">
	<article class="lab-card lab-card--media">
		<div class="lab-card__body">
			<h2><a href="{{ '/lab/experiments/floating-point-summation/' | relative_url }}">Floating-point summation</a></h2>
			<p>Compare naive, pairwise, and compensated summation strategies on deliberately cancellation-heavy inputs.</p>
		</div>
		<aside class="lab-card__media">
			<img src="{{ '/images/lab/floating-point-summation.svg' | relative_url }}" alt="Stacked floating-point bars for the summation demo">
		</aside>
	</article>
	<article class="lab-card lab-card--media">
		<div class="lab-card__body">
			<h2><a href="{{ '/lab/python-pyodide/' | relative_url }}">Pyodide floating-point demo</a></h2>
			<p>Run the same comparison in a browser-side Python runtime that loads only after you start it.</p>
		</div>
		<aside class="lab-card__media">
			<img src="{{ '/images/lab/python-pyodide.svg' | relative_url }}" alt="Python and browser runtime icon for the Pyodide demo">
		</aside>
	</article>
</div>
</div>
