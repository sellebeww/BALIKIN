import { monteCarlo, type SimOptions } from "../domain/simulator";
import type { Brand, CostParameters } from "../domain/types";
self.onmessage = (
  event: MessageEvent<{
    brands: Brand[];
    parameters: CostParameters;
    options: SimOptions;
  }>,
) => {
  try {
    const { brands, parameters, options } = event.data;
    const result = monteCarlo(brands, parameters, options, 200, (progress) => {
      if (progress % 5 === 0) self.postMessage({ progress });
    });
    self.postMessage({ result });
  } catch (error) {
    self.postMessage({ error: (error as Error).message });
  }
};
