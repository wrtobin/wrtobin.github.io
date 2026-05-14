#include <cstddef>
#include <utility>
#include <vector>

extern "C" {

double naive_sum(const double* values, int length) {
  if (values == nullptr || length <= 0) {
    return 0.0;
  }

  double total = 0.0;
  for (int index = 0; index < length; index += 1) {
    total += values[index];
  }
  return total;
}

double kahan_sum(const double* values, int length) {
  if (values == nullptr || length <= 0) {
    return 0.0;
  }

  double total = 0.0;
  double compensation = 0.0;

  for (int index = 0; index < length; index += 1) {
    const double adjusted = values[index] - compensation;
    const double next_total = total + adjusted;
    compensation = (next_total - total) - adjusted;
    total = next_total;
  }

  return total;
}

double pairwise_sum(const double* values, int length) {
  if (values == nullptr || length <= 0) {
    return 0.0;
  }

  std::vector<double> working(values, values + length);
  while (working.size() > 1) {
    std::vector<double> next;
    next.reserve((working.size() + 1U) / 2U);

    for (std::size_t index = 0; index < working.size(); index += 2U) {
      if (index + 1U < working.size()) {
        next.push_back(working[index] + working[index + 1U]);
      } else {
        next.push_back(working[index]);
      }
    }

    working = std::move(next);
  }

  return working.front();
}

}
