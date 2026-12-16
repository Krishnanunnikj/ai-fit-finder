# Loads the speech model and turns a sound file into words.

import warnings

import torch
from transformers import AutoModel

# SraVaani comes from ARTPARK at the Indian Institute of Science.
NAME = "ARTPARK-IISc/SraVaani-1.5"
# The model comes with its own code. This version was checked before it was added here,
# so keep it fixed. Read the new code first if you ever change this.
VERSION = "ffd15cc3d5ae9b9d7fa5cec6badac2accbf91e01"


# torch prints a long warning about the way this model was saved. It still works fine.
warnings.filterwarnings("ignore", message=".*torch.jit.load.*")


def load():
    model = AutoModel.from_pretrained(NAME, revision=VERSION, trust_remote_code=True).eval()

    def listen(sound_file: str) -> str:
        """Write down the words in one sound file. The model works out the language itself."""
        with torch.inference_mode():
            found = model.transcribe([sound_file])
        return found[0].strip()

    # The first try is always slow, so get it over with now on a second of silence.
    with torch.inference_mode():
        model.transcribe([torch.zeros(16000)])

    return listen
