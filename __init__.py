"""FantasyForge 0.1.0 — local prompt generator."""
from random import Random

WORLDS = {
    "Ferrocarril astral": (
        "a midnight train crossing a glass viaduct above a sea of clouds",
        "a steam locomotive pulling into a station carved into a crescent moon",
        "a silver train winding around the rings of a distant planet"),
    "Bosque encantado": (
        "a white stag carrying a tiny glowing village in its antlers",
        "a mossy staircase spiraling around a tree full of lanterns",
        "a fox following a ribbon of fireflies through giant bluebells"),
    "Mar imposible": (
        "a lighthouse projecting a spiral staircase across the ocean",
        "a fleet of paper boats sailing inside a translucent wave",
        "a whale lifting a ruined cathedral out of a mirrorlike sea"),
    "Ciudades flotantes": (
        "a copper city suspended from a flock of enormous kites",
        "a market on rope bridges between floating islands",
        "a castle drifting above a valley on roots of living stone"),
    "Desierto lunar": (
        "a caravan approaching a colossal hourglass half buried in dunes",
        "an observatory inside the skull of a sand dragon",
        "a nomad unfolding a map that becomes a mountain range"),
    "Invierno mágico": (
        "a solitary skater tracing constellations on a frozen lake",
        "an ice palace growing from a snow globe in a snowy courtyard",
        "a lantern bearer approaching a doorway in a glacier"),
}
STYLES = {
    "Cine": "cinematic fantasy still, subtle film grain",
    "Acuarela": "storybook watercolor, translucent washes on textured paper",
    "Óleo": "romantic oil painting, expressive brushwork",
    "Grabado": "intricate color woodcut, fine carved lines",
    "Miniatura": "handmade miniature diorama, tactile materials",
}
LIGHT = ["violet twilight with amber rim light", "pale gold dawn and long shadows",
         "deep blue moonlight and silver highlights", "emerald aurora overhead",
         "coral sunset with glowing haze"]
FRAME = ["wide establishing shot", "low angle, dramatic scale",
         "high oblique view", "centered symmetrical composition"]
NEG = "watermark, signature, text, jpeg artifacts, blurry subject"
AUTO = "Aleatorio"


class FantasyForge:
    @classmethod
    def INPUT_TYPES(cls):
        return {"required": {
            "seed": ("INT", {"default": 42, "min": 0, "max": 2**32-1}),
            "mundo": ([AUTO, *WORLDS],),
            "estilo": ([AUTO, *STYLES],),
            "luz": ([AUTO, *LIGHT],),
            "encuadre": ([AUTO, *FRAME],),
            "extra": ("STRING", {"default": "", "multiline": True}),
            "negativo": ("STRING", {"default": NEG, "multiline": True})}}

    CATEGORY = "TEKLAB"
    FUNCTION = "generate"
    RETURN_TYPES = ("STRING", "STRING")
    RETURN_NAMES = ("positive", "negative")

    def generate(self, seed, mundo=AUTO, estilo=AUTO, luz=AUTO,
                 encuadre=AUTO, extra="", negativo=NEG):
        def pick(key, options, selected=AUTO):
            if selected != AUTO:
                return selected
            return Random(f"{seed}/{key}").choice(tuple(options))

        scene = pick("scene", WORLDS[pick("world", WORLDS, mundo)])
        parts = [scene, pick("frame", FRAME, encuadre), pick("light", LIGHT, luz),
                 STYLES[pick("style", STYLES, estilo)], extra.strip()]
        return ", ".join(filter(None, parts)), negativo.strip()


NODE_CLASS_MAPPINGS = {"TeklabFantasyForge": FantasyForge}
NODE_DISPLAY_NAME_MAPPINGS = {"TeklabFantasyForge": "FantasyForge · TEKLAB"}
