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

The Lab collects compact browser-runnable experiments in numerical and scientific computing. Each page stays lightweight, loads only the runtime it needs, and presents public-safe toy examples.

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

## Current experiments

{% assign experiments = site.data.lab_experiments | default: empty | sort: "order" %}

<div class="lab-section">
{% if experiments.size > 0 %}
<div class="lab-grid lab-grid--cards">
	{% for experiment in experiments limit:10 %}
	<article class="lab-card {% if experiment.media.url %}lab-card--media{% else %}lab-card--feature{% endif %}">
		<div class="lab-card__body">
			<h2><a href="{{ experiment.url | relative_url }}">{{ experiment.title }}</a></h2>
			<p>{{ experiment.summary }}</p>
		</div>
		{% if experiment.media.url %}
		<aside class="lab-card__media">
			<img src="{{ experiment.media.url | relative_url }}" alt="{{ experiment.media.alt | escape }}">
		</aside>
		{% endif %}
	</article>
	{% endfor %}
</div>
{% else %}
<p>No collected Lab experiments are listed yet. Run <code>./scripts/lab/collect-artifacts.sh</code> after initializing any desired Lab packages.</p>
{% endif %}
</div>
