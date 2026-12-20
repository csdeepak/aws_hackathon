"""Record the film's synthetic voices with edge-tts.

Three voices: G (granddaughter), Dadi (grandmother, Telugu) and the
narrator Andrev. Lines and film cue frames come from the Seedance pack's
"Voice and caption marks" table. Dadi's lines are fed in Telugu script so
the Telugu voice pronounces them; the romanized copy stays for captions.

Usage: python voices.py <out_dir> [SPEAKER]   (SPEAKER re-records only that voice)
"""
import asyncio
import json
import subprocess
import sys
from pathlib import Path

import edge_tts

VOICES = {
    "G": dict(voice="en-IN-NeerjaExpressiveNeural", rate="+0%", pitch="+0Hz", pause="0.35"),
    "DADI": dict(voice="te-IN-ShrutiNeural", rate="+6%", pitch="-18Hz", pause="0.18"),
    "ANDREV": dict(voice="en-US-AndrewNeural", rate="-4%", pitch="-2Hz", pause="0.35"),
}

# id, speaker, film cue in, film cue out (24 fps), text spoken, caption
LINES = [
    ("g01", "G", 174, 258, "Dadi, whenever I eat Andhra food in Mumbai,", "Dadi, whenever I eat Andhra food in Mumbai,"),
    ("g02", "G", 258, 306, "I miss your Avakaya.", "I miss your Avakaya."),
    ("g03", "G", 306, 378, "No bottle I buy tastes like yours.", "No bottle I buy tastes like yours."),
    ("g04", "G", 378, 426, "Teach me your recipe.", "Teach me your recipe."),
    ("g05", "G", 438, 498, "Aavapindi... which one's that?", "Aavapindi… which one’s that?"),
    ("g06", "G", 516, 552, "How much chilli?", "How much chilli?"),
    ("d01", "DADI", 570, 606, "కారాన్ని బట్టి.", "Depends on the heat."),
    ("d02", "DADI", 648, 684, "అందాజ్ సే, బేటా.", "By feel, dear."),
    ("n01", "ANDREV", 744, 798, "Some recipes aren't written in grams.", "Some recipes aren’t written in grams."),
    ("n02", "ANDREV", 798, 840, "Introducing Mem Replit.", "Introducing MemReplit."),
    ("n03", "ANDREV", 840, 936, "A cooking video becomes recipe cards with matching clips.", "A cooking video becomes|recipe cards with matching clips."),
    ("d03", "DADI", 966, 1010, "ఇదేంటి, సినిమా షూటింగా?", "What’s this, a film shoot?"),
    ("g07", "G", 1014, 1050, "Keep talking, Dadi.", "Keep talking, Dadi."),
    ("g08", "G", 1074, 1134, "That's one kilo of mango.", "That’s one kilo of mango."),
    ("d04", "DADI", 1158, 1218, "ఇది ఆవపిండి. మస్టర్డ్ పౌడర్.", "This is aavapindi. Mustard powder."),
    ("g09", "G", 1236, 1284, "What if mine's hotter?", "What if mine’s hotter?"),
    ("d05", "DADI", 1296, 1404, "ఒక్కో కంపెనీది ఒక్కోలా ఉంటుంది. ఘాటు ఎక్కువైతే తక్కువ వెయ్యి.", "Every brand is different.|If yours is hotter, use less."),
    ("d06", "DADI", 1470, 1578, "ఇప్పుడు తాటి బెల్లం. కారం వేసిన వెంటనే, తురిమి వెయ్యాలి.", "Now, taati bellam: palm jaggery.|Grated, right after the chilli."),
    ("d07", "DADI", 1590, 1650, "ముక్క ముక్కకీ బాగా పట్టాలి.", "Every piece should be coated."),
    ("a01", "ANDREV", 1662, 1746, "She uploads the cooking video to MemReplit.", "She uploads the cooking video to MemReplit."),
    ("a02", "ANDREV", 1752, 1820, "Amazon Transcribe hears the Telugu and the English.", "Amazon Transcribe hears|the Telugu and the English."),
    ("a03", "ANDREV", 1826, 1914, "Amazon Bedrock turns her words into recipe cards.", "Amazon Bedrock turns her words|into recipe cards."),
    ("a04", "ANDREV", 1922, 2010, "An amount appears only if someone said it.", "An amount appears|only if someone said it."),
    ("a05", "ANDREV", 2016, 2062, "Each card keeps her own clip.", "Each card keeps her own clip."),
    ("a06", "ANDREV", 2138, 2182, "Even her secret step.", "Even her secret step."),
    ("a07", "ANDREV", 2402, 2470, "Months later, she opens the same recipe.", "Months later,|she opens the same recipe."),
    ("g10", "G", 2478, 2532, "My chilli powder is stronger.", "My chilli powder is stronger."),
    ("g11", "G", 2532, 2610, "What did Dadi say about adjusting it?", "What did Dadi say about adjusting it?"),
    ("a08", "ANDREV", 2834, 2890, "Then she plays Dadi's own words.", "Then she plays Dadi’s own words."),
    ("g12", "G", 3240, 3312, "I did it. Just like Dadi's.", "I did it. Just like Dadi’s."),
    ("n04", "ANDREV", 3312, 3408, "A cooking session becomes a recipe you can revisit.", "A cooking session becomes|a recipe you can revisit."),
    ("n05", "ANDREV", 3414, 3522, "This A W S job transcribed the video we uploaded.", "This AWS job transcribed|the video we uploaded."),
    ("n06", "ANDREV", 3528, 3624, "Here's when Dadi said to use less chilli.", "Here’s when Dadi said|to use less chilli."),
    ("n07", "ANDREV", 3696, 3804, "That's the moment her granddaughter played back in Mumbai.", "That’s the moment her granddaughter|played back in Mumbai."),
    ("n08", "ANDREV", 3840, 3936, "Un-daahz Say. Generations apart. One taste of home.", "Andaaz Se. Generations apart.|One taste of home."),
]


def duration(path: Path) -> float:
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
        capture_output=True, text=True, check=True,
    )
    return float(out.stdout.strip())


async def record(out_dir: Path, only: str = "") -> None:
    out_dir.mkdir(parents=True, exist_ok=True)
    report = []
    old = {}
    if only and (out_dir / "lines.json").exists():
        old = {r["id"]: r for r in json.loads((out_dir / "lines.json").read_text(encoding="utf-8"))}
    for lid, spk, cin, cout, text, caption in LINES:
        v = VOICES[spk]
        if only and spk != only and lid in old:
            report.append(old[lid])
            continue
        mp3 = out_dir / f"{lid}.mp3"
        wav = out_dir / f"{lid}.wav"
        await edge_tts.Communicate(text, v["voice"], rate=v["rate"], pitch=v["pitch"]).save(str(mp3))
        # 48 kHz mono WAV, leading/trailing silence trimmed
        subprocess.run(
            ["ffmpeg", "-v", "error", "-y", "-i", str(mp3), "-af",
             "silenceremove=start_periods=1:start_threshold=-50dB,areverse,"
             "silenceremove=start_periods=1:start_threshold=-50dB,areverse,"
             f"silenceremove=stop_periods=-1:stop_duration={v['pause']}:stop_threshold=-45dB:stop_silence={v['pause']}",
             "-ar", "48000", "-ac", "1", str(wav)],
            check=True,
        )
        mp3.unlink()
        d = duration(wav)
        slot = (cout - cin) / 24
        report.append(dict(id=lid, speaker=spk, cue_in=cin, cue_out=cout, slot_s=round(slot, 2),
                           voice_s=round(d, 2), fits=d <= slot, caption=caption))
    (out_dir / "lines.json").write_text(json.dumps(report, ensure_ascii=False, indent=1), encoding="utf-8")
    for r in report:
        flag = "" if r["fits"] else "  <-- longer than its cue slot"
        print(f'{r["id"]} {r["speaker"]:6} slot {r["slot_s"]:5}s voice {r["voice_s"]:5}s{flag}')


if __name__ == "__main__":
    asyncio.run(record(Path(sys.argv[1]), sys.argv[2] if len(sys.argv) > 2 else ""))
