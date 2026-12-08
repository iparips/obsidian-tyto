# Choosing a Model

Tyto runs any chat model on the Mistral API that supports tool calling. Enter its id under Edit model in [Settings](4-settings.md), and its effort under Reasoning effort.

## The Default

DeepSeek V4.1 Flash at low reasoning effort is the default and the recommended model. It passed all nine cases in the eval suite, the best result of the models tried. The others below run untested, and a smaller model is likelier to misread you.

Every model here is hosted by Mistral, so your notes go to Mistral whichever you pick. See [Limits and Privacy](5-limits-and-privacy.md#what-leaves-your-vault).

## Models Tried

| Model                    | Id to enter              |
| ------------------------ | ------------------------ |
| DeepSeek V4.1 Flash 1017 | deepseek-v4-1-flash-1017 |
| GLM 5.3 Flash            | zai-glm-5-3-flash        |
| GLM 5.3                  | zai-glm-5-3              |
| GLM 5.4                  | zai-glm-5-4              |
| Mistral Medium 3.5       | mistral-medium-latest    |
| Mistral Large 4          | mistral-large-4          |

Mistral Small 4 is left out: the suite's failures on Medium 3.5 are ones a smaller model of the same family would only repeat.

## How They Compare

Figures as of December 2026, grouped by family, fastest first answer first within each. The effort is the value to enter under Reasoning effort; default means leave it empty. Artificial Analysis benchmarks DeepSeek at none, high and max but not at low, the default. Its speed at low is Tyto's own measurement instead: the median of 224 calls in one run of the eval suite on Mistral. Those calls are short tool-calling replies, so its output rate is not directly comparable with the benchmark rows.

| Model                    | Reasoning effort | First answer token | Output tok/s             | AA Index v5 | AutomationBench | Price in / out (USD per M tokens) | Cost per AA task |
| ------------------------ | ---------------- | ------------------ | ------------------------ | ----------- | --------------- | --------------------------------- | ---------------- |
| DeepSeek V4.1 Flash 1017 | none             | 0.92 s             | 162                      | 19          | 48.8%           | $0.30 / $1.20                     | $0.43            |
| DeepSeek V4.1 Flash 1017 | low              | 1.0 s              | 427                      | n/a         | n/a             | $0.30 / $1.20                     | n/a              |
| DeepSeek V4.1 Flash 1017 | high             | 20 s               | 172                      | 29          | 68.5%           | $0.30 / $1.20                     | $0.46            |
| GLM 5.3                  | low              | 6.6 s              | 75                       | 23          | 52.0%           | $1.40 / $4.40                     | $1.57            |
| GLM 5.4                  | max              | 30 s               | 83 to 87                 | 42          | n/a             | $1.40 / $4.40                     | $5.08            |
| GLM 5.3 Flash            | max              | 95 to 99 s         | 53 (about 98 on Mistral) | 28          | 60.4%           | $0.15 / $0.50                     | $0.58            |
| Mistral Medium 3.5       | default          | 25 to 28 s         | 125 to 131               | 5           | n/a             | $1.50 / $7.50                     | $1.04            |
| Mistral Large 4          | medium           | 28 to 31 s         | 80 to 88                 | 23          | 52.8%           | $0.70 / $2.10                     | $1.41            |

## References

### Pricing

Prices come from Mistral's own docs.

- [Mistral pricing](https://docs.mistral.ai/inference/pricing)
- [Mistral models list](https://docs.mistral.ai/models.md)
- [GLM 5.3 Flash model page](https://docs.mistral.ai/models/zai-glm-5-3-flash)
- [DeepSeek V4 Flash 1017 model page](https://docs.mistral.ai/models/deepseek-v4-flash-1017)

### Speed, Scores and Cost per Task

First answer token, output rate, AA Index v5, AutomationBench and cost per AA task come from Artificial Analysis, except DeepSeek's speed at low, which the eval suite's summary reports.

- [Mistral Medium 3.5](https://artificialanalysis.ai/models/mistral-medium-3-5)
- [Mistral Large 4](https://artificialanalysis.ai/models/mistral-large-4)
- [GLM 5.3 Flash](https://artificialanalysis.ai/models/glm-5-3-flash)
- [DeepSeek V4.1 Flash 1017](https://artificialanalysis.ai/models/deepseek-v4-1-flash-1017)
- [DeepSeek V4.1 Flash 1017, non-reasoning](https://artificialanalysis.ai/models/deepseek-v4-1-flash-1017-non-reasoning)
- [DeepSeek](https://artificialanalysis.ai/providers/deepseek) - the efforts DeepSeek is benchmarked at, which leave out low
- [GLM 5.3 Flash vs Mistral Medium 3.5](https://artificialanalysis.ai/models/comparisons/glm-5-3-flash-vs-mistral-medium-3-5)
- [Mistral Large 4 vs DeepSeek V4.1 Flash 1017](https://artificialanalysis.ai/models/comparisons/mistral-large-4-vs-deepseek-v4-1-flash-1017)
- [DeepSeek V4.1 Flash 1017 vs GLM 5.3](https://artificialanalysis.ai/models/comparisons/deepseek-v4-1-flash-1017-vs-glm-5-3)
- [DeepSeek V4.1 Flash 1017 vs Mistral Small 4](https://artificialanalysis.ai/models/comparisons/deepseek-v4-1-flash-1017-vs-mistral-small-4)

### GLM 5.4

Its score and cost come from OrcaRouter's write-ups.

- [GLM-5.4 AA score 42](https://www.orcarouter.ai/blog/glm-5-4-aa-score-42)
- [GLM-5.4 vs Qwen 3.8 Max](https://www.orcarouter.ai/blog/glm-5-4-vs-qwen-3-8-max)

### GLM 5.3 Flash on Mistral

The "about 98 on Mistral" output rate comes from one independent test of 200 requests.

- [Up to 2.3x faster GLM and DeepSeek inference by switching providers (DEV Community)](https://dev.to/inozem/how-to-get-up-to-23x-faster-glm-and-deepseek-inference-by-switching-providers-1pc5)
