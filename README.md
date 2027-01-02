# FantasyForge by TEKLAB

**[Web 1.5](docs/web-1.5.md)** · [Public generator and AI budget](docs/web-1.3.md). Connect is restricted to private Studio.

[Open the generator](https://fantasyforge.teklabtools.com/en) · [Español](README.es.md) · [Catalog](docs/catalog.md)

Create English fantasy prompts locally with a seed, a world and a model profile. No GPU, account or model download is needed for text generation. This prerelease awaits hardware testing in ComfyUI.



![FantasyForge desktop](docs/web-13.png)

[Mobile](docs/mobile-13.png) · [Art styles](https://fantasyforge.teklabtools.com/styles) · [NOCTILVA](https://noctilva.com/)

## Reproducible example

Enter “two red dragons above snow-covered mountains”, choose SDXL, cinematic, Enchanted forest and seed 42. Generate and export JSON. Try 43 to compare framing. Explore 40 worlds, 20 collections, 61 techniques and eight photography exercises. Text seeds are independent of sampler noise.

## Install manually

Close ComfyUI. From its custom_nodes directory run

```sh
git clone https://github.com/davbarrio/ComfyUI-FantasyForge.git
```

Restart and search for FantasyForge in TEKLAB. Existing TeklabFantasyForge graphs keep the original two strings. Generator and Advanced emit positive and negative strings, integer seed and JSON metadata. Feed the strings to CLIP Text Encode. Connect metadata to Variations and change its seed to preserve the subject. Batch emits lists. Viewer passes text through and prints it to the server console. Avoid private text in shared logs.

## Example

Try SDXL, Floating city and seed 42. Change the image sampler seed separately. For FLUX use positive conditioning and the appropriate model workflow. Its negative output is empty. The [SDXL](workflows/SDXL.json) and [SD 1.5](workflows/SD1.5.json) files are **API graphs**, not canvas exports. Replace SELECT_LOCAL_CHECKPOINT.safetensors with the exact installed checkpoint before submitting as the prompt field to your local ComfyUI API. They have been checked structurally only.

The browser stores ratings and history locally. Surprise adjusts world selection using ratings and rejections. This does not train a model. Export JSON before clearing storage. Private production tools and [NOCTILVA](https://noctilva.com/) assets are excluded.

## Development

Use Python 3.10+ and Node 20+. Run `python -m unittest test_node` and `python check.py`. Deploy only site/ to a static host supporting clean HTML paths. [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md)

MIT is proposed, pending owner approval. No MIT license is granted by this proposal.
See the [NOCTILVA v1 deep link contract](docs/noctilva.md) and [shared JSON vocabulary](site/noctilva-v1.json).

## 1.1 · [Optional private rendering and batch recovery](docs/connect.md)

## Update and recovery

Export history and workflows first. With ComfyUI closed use git pull --ff-only in the node folder. Record the previous revision and reinstall it in a clean folder if startup fails.
