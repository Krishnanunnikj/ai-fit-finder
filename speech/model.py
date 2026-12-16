# FILE: model.py
# Loads the speech model and turns a sound file into words.

import torch
from transformers import AutoModel

# ============================================================================
# SECTION 1: WHICH MODEL
# SraVaani was made by ARTPARK at the Indian Institute of Science.
# ============================================================================
NAME = "ARTPARK-IISc/SraVaani-1.5"
# Why a fixed version: the model brings its own code. This way, new code never
# runs on your computer before someone has read it and changed this line.
VERSION = "ffd15cc3d5ae9b9d7fa5cec6badac2accbf91e01"


# ============================================================================
# SECTION 2: LOAD THE MODEL AND LISTEN
# The first time, this downloads about 1 GB. After that it starts from your disk.
# ============================================================================
def load():
    model = AutoModel.from_pretrained(NAME, revision=VERSION, trust_remote_code=True).eval()

    def listen(sound_file: str) -> str:
        """Write down the words in one sound file. The model works out the language."""
        with torch.inference_mode():
            found = model.transcribe([sound_file])
        return found[0].strip()

    # Why: the first try is always slow. Doing it now, with silence, means the
    # first real words show up quickly.
    with torch.inference_mode():
        model.transcribe([torch.zeros(16000)])

    return listen
