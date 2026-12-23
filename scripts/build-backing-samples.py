#!/usr/bin/env python3
"""Construit les sons du backing track (public/sounds/{upright,ebass,drums}) à partir de banques libres (CC0).

  - batterie : Virtuosity Drums (sfzinstruments/virtuosity_drums, CC0), micro « mid »
  - contrebasse : dsmolken.double-bass (CC0), pizzicato
  - basse électrique : Karoryfer Sneaky Bass (CC0), jeu au doigt

Usage : python3 scripts/build-backing-samples.py <dossier de travail>   (nécessite ffmpeg et un accès réseau)
"""
import os, subprocess, sys, re, math

work = sys.argv[1] if len(sys.argv) > 1 else '/tmp/backing-samples'
out_root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'sounds')
os.makedirs(work, exist_ok=True)

DRUMS = 'https://raw.githubusercontent.com/sfzinstruments/virtuosity_drums/HEAD/Samples/mid'
UPRIGHT = 'https://raw.githubusercontent.com/sfzinstruments/dsmolken.double-bass/HEAD/pizz'
EBASS = 'https://raw.githubusercontent.com/sfzinstruments/karoryfer.sneakybass/HEAD/Samples/finger'


def fetch(url, name):
    p = os.path.join(work, name)
    if not os.path.exists(p) or os.path.getsize(p) < 1000:
        subprocess.run(['curl', '-sfL', '-m', '120', '-o', p, url], check=True)
    return p


def peak_db(path):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', path, '-af', 'volumedetect', '-f', 'null', '-'], capture_output=True, text=True)
    m = re.search(r'max_volume: (-?[\d.]+) dB', r.stderr)
    return float(m.group(1)) if m else 0.0


def encode(src, dst, dur, fade, gain_db=0.0, shift=0.0, sr=44100):
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    flt = []
    if shift:
        flt.append(f'asetrate={sr * 2 ** (shift / 12):.3f},aresample={sr}')
    flt.append(f'volume={gain_db}dB')
    flt.append(f'atrim=0:{dur},afade=t=out:st={dur - fade}:d={fade}')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-ac', '1', '-ar', str(sr), '-af', ','.join(flt),
                    '-c:a', 'libmp3lame', '-q:a', '4', dst], check=True)


# ───── batterie ─────
# nom -> (dossier, motif, durée, fondu) ; une même normalisation pour toutes les couches d'un instrument
KIT = {
    'kick': ('kick', 'mid_kick_snon_vl{v}_rr{r}.flac', [1, 2, 3, 4], [1, 2], 0.8, 0.3),
    'snare': ('snare', 'mid_snare_center_vl{v}.flac', [6, 14, 24, 34], [0, 1], 0.9, 0.35),
    'rim': ('snare', 'mid_snare_crossstick_vl{v}.flac', [4, 9, 14], [0], 0.6, 0.2),
    'hat': ('hh', 'mid_hh_closed_vl{v}_rr{r}.flac', [1, 2, 3, 4], [1, 2], 0.3, 0.12),
    'ride': ('ride', 'mid_ride_ride_vl{v}_rr{r}.flac', [1, 2, 3], [1, 2], 2.0, 0.8),
}
for name, (folder, pat, layers, rrs, dur, fade) in KIT.items():
    files = {}
    for li, v in enumerate(layers):
        for ri, r in enumerate(rrs):
            vv = v + (ri if r == 0 else 0)
            fn = pat.format(v=vv, r=r)
            files[(li, ri)] = fetch(f'{DRUMS}/{folder}/{fn}', fn)
    loudest = max(peak_db(p) for p in files.values())
    gain = -1.5 - loudest  # la couche la plus forte plafonne à -1,5 dB
    for (li, ri), p in files.items():
        encode(p, os.path.join(out_root, 'drums', f'{name}-{li + 1}-{"ab"[ri]}.mp3'), dur, fade, gain)
    print('batterie', name, len(files), 'fichiers')

# ───── basses ─────
LO, HI = 28, 52  # Mi1 à Mi3 : toute la tessiture de la basse du backing
NOTE = {'c': 0, 'd': 2, 'e': 4, 'f': 5, 'g': 7, 'a': 9, 'b': 11}


def pitch_class(name):
    return NOTE[name[0]] + (-1 if name[1] == 'b' else 0)


def build_bass(voice, names, midi_of, url_of, dur, fade):
    """Un fichier par demi-ton de LO à HI : la note enregistrée la plus proche, décalée au besoin."""
    src = {midi_of(n): n for n in names}
    cache = {}
    for midi in range(LO, HI + 1):
        near = min(src, key=lambda m: abs(m - midi))
        n = src[near]
        if n not in cache:
            fn = url_of(n).rsplit('/', 1)[1]
            cache[n] = fetch(url_of(n), fn)
        encode(cache[n], os.path.join(out_root, voice, f'{midi}.mp3'), dur, fade, 0.0, midi - near)
    print('basse', voice, HI - LO + 1, 'fichiers')


# Contrebasse (pizzicato, nuance moyenne) : une note tous les 3-4 demi-tons enregistrée ; hauteurs réelles (c1 = Do1 = 24).
build_bass(
    'upright',
    ['c1', 'eb1', 'g1', 'bb1', 'd2', 'f2', 'a2', 'c3', 'e3', 'g3'],
    lambda n: 12 * (int(n[-1]) + 1) + pitch_class(n),
    lambda n: f'{UPRIGHT}/pizz_{n}_ma.wav',
    2.4,
    0.5,
)
# Basse électrique au doigt : toutes les notes ; les noms du fichier sont écrits une octave au-dessus du son réel (e2 = Mi1 = 28).
sneaky = [n + str(o) for o in (2, 3) for n in ['c', 'db', 'd', 'eb', 'e', 'f', 'gb', 'g', 'ab', 'a', 'bb', 'b']]
build_bass(
    'ebass',
    sneaky,
    lambda n: 12 * int(n[-1]) + pitch_class(n),
    lambda n: f'{EBASS}/sneakybass_{n}_finger_rr1.wav',
    2.2,
    0.5,
)
