---
title: Direct Wasm Demos
kicker: Lab runtime track
lede: Small browser-runnable numerical kernels compiled from C or C++ with Emscripten.
permalink: /lab/cxx-wasm/
extra_css:
  - /assets/css/lab.css
---

<div class="lab-disclaimer">
  <p>These are public-safe toy experiments for demonstrating numerical and scientific-computing concepts in the browser. They are not derived from controlled work, production systems, or non-public datasets.</p>
</div>

Direct Wasm pages use small compiled kernels for the numerical work while keeping the page itself static and inspectable. Built artifacts are collected from each experiment package into the public website tree.

{% assign experiments = site.data.lab_experiments | default: empty | where: "category", "cxx-wasm" | sort: "order" %}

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
<p>No direct Wasm experiments have been collected yet.</p>
{% endif %}
</div>
