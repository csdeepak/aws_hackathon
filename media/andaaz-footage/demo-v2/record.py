"""Optional regeneration only. Uses Edge TTS for script text, never for media.
The film builder reads the cached WAVs and is fully offline.
"""
import asyncio
from pathlib import Path
import subprocess
import sys
import tempfile
import wave

import edge_tts

VOICES = {"G":"en-IN-NeerjaExpressiveNeural", "T":"en-IN-PrabhatNeural",
          "B":"en-IN-NeerjaNeural", "D":"te-IN-ShrutiNeural"}
# Phonetic spellings are for narration only. See build.py for the subtitles.
LINES = {
    "opening": ("G",-6,"Dadi... no bottle I buy tastes like yours."),
    "teach": ("G",-6,"This time, teach me your recipe."),
    "how": ("G",-4,"How much chilli?"),
    "feeling": ("G",-8,"How do you write down a feeling?"),
    "talk": ("G",1,"Just keep talking, Dadi."),
    "save": ("G",-3,"So I recorded the whole conversation, and saved it in Memreplit."),
    "save_b": ("G",-3,"So I recorded the whole conversation and saved it in Memm Replit."),
    "recipe": ("G",-4,"It turns a cooking video into a recipe I can come back to."),
    "steps": ("G",-4,"It picked out the ingredients, the steps, and the little things she explained along the way."),
    "easy": ("G",-3,"One kilo of mango. That part was easy to write down."),
    "more": ("G",-3,"But there was so much more."),
    "mustard": ("G",-2,"I couldn't even remember which one was aava pindi."),
    "secret": ("G",0,"And her secret? It mattered when you added it."),
    "later": ("G",0,"A few months later, I was making it on my own."),
    "hotter": ("G",0,"And my chilli powder was much hotter."),
    "question": ("G",-3,"My chilli powder is stronger. What did Dadi say I should do?"),
    "found": ("G",-5,"And there it was. The part I'd forgotten."),
    "storage": ("T",1,"We store the original video in Amazon S three. Amazon Transcribe converts the conversation into text, with timestamps."),
    "cards": ("T",0,"Amazon Bedrock drafts the recipe cards from that transcript. Our A W S Lambda functions link each card to the moments it came from."),
    "ask": ("T",1,"When she asks a question, Bedrock uses the saved recipe and transcript to answer. And she can always go back and hear what Dadi actually said."),
    # v2: one short line per AWS slot, natural pace (v1 ran these at 1.15-1.2x)
    "w01": ("T",-2,"Dadi's video goes into Amazon S three."),
    "w02": ("T",-2,"Amazon Transcribe turns her words into text, with timestamps."),
    "w03": ("T",-2,"Amazon Bedrock drafts the recipe cards."),
    "w04": ("T",-2,"A Lambda function ties each card to the moment it came from."),
    "w05": ("T",-2,"When she asks, Bedrock answers from that recipe and transcript."),
    "w06": ("T",-2,"And one tap plays what Dadi actually said."),
    "blank": ("G",-7,"I never did fill in that blank."),
    "stop": ("G",-9,"But now I know when to stop."),
}
HERE = Path(__file__).resolve().parent
async def generate(key, temp):
    speaker, speed, line = LINES[key]
    dest = HERE / "voice" / (key+".wav")
    if dest.exists():
        return
    mp3 = temp / (key+".mp3")
    for trial in range(3):
        try:
            voice = edge_tts.Communicate(line, VOICES[speaker], rate=f"{speed:+d}%",
                                         pitch="-2Hz" if speaker=="G" else "-1Hz")
            await voice.save(str(mp3))
            break
        except Exception as exc:
            print(key, type(exc).__name__,str(exc)[:110],flush=True)
            if trial==2:
                raise SystemExit(1)
            await asyncio.sleep(1+trial)
    wav = temp / (key+".wav")
    trim = "silenceremove=start_periods=1:start_threshold=-59dB:start_silence=0.04"
    subprocess.run(["ffmpeg","-v","error","-y","-i",str(mp3),"-af",
        f"{trim},areverse,{trim},areverse","-ar","48000","-ac","1",str(wav)],check=True)
    with wave.open(str(wav)) as stream:
        print(key,round(stream.getnframes()/stream.getframerate(),3),flush=True)
    wav.replace(dest)

async def main():
    (HERE/"voice").mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(dir=HERE) as folder:
        for key in (sys.argv[1:] or LINES):
            await generate(key,Path(folder))

if __name__ == "__main__":
    asyncio.run(main())
