import json
import time


def generate_data(count, distribution):
    values = []

    if distribution == "cancellation":
        pattern = [1e16, 1.0, -1e16, 1.0]
        for index in range(count):
            values.append(pattern[index % len(pattern)])
        return values

    if distribution == "harmonic":
        for index in range(count):
            sign = 1.0 if index % 2 == 0 else -1.0
            values.append(sign / float(index + 1))
        return values

    for index in range(count):
        values.append(1.0 + (((index % 17) - 8) * 1e-10))
    return values


def naive_sum(values):
    total = 0.0
    for value in values:
        total += value
    return total


def kahan_sum(values):
    total = 0.0
    compensation = 0.0

    for value in values:
        adjusted = value - compensation
        next_total = total + adjusted
        compensation = (next_total - total) - adjusted
        total = next_total

    return total


def pairwise_sum(values):
    if not values:
        return 0.0

    working = list(values)
    while len(working) > 1:
        next_values = []
        for index in range(0, len(working), 2):
            if index + 1 < len(working):
                next_values.append(working[index] + working[index + 1])
            else:
                next_values.append(working[index])
        working = next_values

    return working[0]


def reference_sum(values):
    return kahan_sum(sorted(values, key=abs))


def run_demo(count, distribution, method):
    count = max(4, int(count))
    values = generate_data(count, distribution)
    methods = {
        "naive": naive_sum,
        "pairwise": pairwise_sum,
        "kahan": kahan_sum,
    }

    start = time.perf_counter()
    result = methods.get(method, kahan_sum)(values)
    runtime_ms = (time.perf_counter() - start) * 1000.0
    reference = reference_sum(values)

    return json.dumps(
        {
            "engine": "Pyodide (browser-side Python)",
            "result": result,
            "reference": reference,
            "error": abs(result - reference),
            "runtime_ms": runtime_ms,
        }
    )
