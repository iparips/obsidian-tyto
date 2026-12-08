# Choosing a Model

Tyto runs any model on the Mistral API. Enter its id under Edit model in [Settings](3-settings.md), and its effort under Reasoning effort.

## The Default

DeepSeek V4.1 Flash at low reasoning effort is the default and the recommended model. It passed every case in the eval suite, the best result of the models tried. The others below run untested, and a smaller model is likelier to misread you.

Every model here is hosted by Mistral, so your notes go to Mistral whichever you pick. See [Limits and Privacy](4-limits-and-privacy.md#what-leaves-your-vault).

## Models Tried

| Model                    | Id to enter              |
| ------------------------ | ------------------------ |
| DeepSeek V4.1 Flash 1017 | deepseek-v4-1-flash-1017 |
| Mistral Medium 3.5       | mistral-medium-latest    |
| GLM 5.3 Flash            | zai-glm-5-3-flash        |
| GLM 5.3                  | zai-glm-5-3              |
| GLM 5.4                  | zai-glm-5-4              |
| Mistral Large 4          | mistral-large-4          |

Mistral Small 4 is left out: the suite's failures on Medium 3.5 are ones a smaller model of the same family would only repeat.

## How They Compare

Figures as of December 2026, fastest first answer first. The effort is the value to enter under Reasoning effort; default means leave it empty.

| Model                    | Reasoning effort | First answer token | Output tok/s             | AA Index v5 | AutomationBench | Price in / out (USD per M tokens) | Cost per AA task |
| ------------------------ | ---------------- | ------------------ | ------------------------ | ----------- | --------------- | --------------------------------- | ---------------- |
| DeepSeek V4.1 Flash 1017 | none             | 0.92 s             | 162                      | 19          | 48.8%           | $0.30 / $1.20                     | $0.43            |
| GLM 5.3                  | low              | 6.6 s              | 75                       | 23          | 52.0%           | $1.40 / $4.40                     | $1.57            |
| DeepSeek V4.1 Flash 1017 | high             | 20 s               | 172                      | 29          | 68.5%           | $0.30 / $1.20                     | $0.46            |
| Mistral Medium 3.5       | default          | 25 to 28 s         | 125 to 131               | 5           | n/a             | $1.50 / $7.50                     | $1.04            |
| Mistral Large 4          | medium           | 28 to 31 s         | 80 to 88                 | 23          | 52.8%           | $0.70 / $2.10                     | $1.41            |
| GLM 5.4                  | max              | 30 s               | 83 to 87                 | 42          | n/a             | $1.40 / $4.40                     | $5.08            |
| GLM 5.3 Flash            | max              | 95 to 99 s         | 53 (about 98 on Mistral) | 28          | 60.4%           | $0.15 / $0.50                     | $0.58            |
