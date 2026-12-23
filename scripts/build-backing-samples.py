#!/usr/bin/env python3
"""Construit les sons du backing track (public/sounds/{drums,upright,ebass,bassround,bassmute,rhodes,wurli,pianet}) à partir de banques libres.

  - batterie : Virtuosity Drums (CC0), micro « mid » ; + clap (body_percussion, CC0) et shaker (Dim Cabasa, CC BY 4.0)
  - contrebasse : dsmolken.double-bass (CC0), pizzicato
  - basse « ebass » : Karoryfer Sneaky Bass (CC0), dossier « finger »
  - basses électriques : Karoryfer Black And Blue Basses (CC0), « Dark Black » : `bassround` (jeu normal, rond) et `bassmute` (staccato, sec)
  - claviers : jRhodes3d (Rhodes Mark I, CC BY 4.0), Wurlitzer EP200 et Pianet T de Greg Sullivan (CC BY 3.0)
  Les orgues et nappes ne sont pas des échantillons : ils sont synthétisés (Web Audio) dans src/audio/synth.ts.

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


def encode(src, dst, dur, fade, gain_db=0.0, shift=0.0, sr=44100, q=4):
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    flt = []
    if shift:
        # la source peut avoir une autre fréquence (48 kHz…) : on la ramène à 44,1 kHz avant de changer la hauteur par la vitesse
        flt.append(f'aresample=44100,asetrate={44100 * 2 ** (shift / 12):.3f},aresample={sr}')
    flt.append(f'volume={gain_db}dB')
    flt.append(f'atrim=0:{dur},afade=t=out:st={dur - fade}:d={fade}')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-ac', '1', '-ar', str(sr), '-af', ','.join(flt),
                    '-c:a', 'libmp3lame', '-q:a', str(q), dst], check=True)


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


# ───── basses électriques (Karoryfer Black And Blue Basses, « Dark Black », CC0) ─────
# Comme pour Sneaky Bass, les noms de fichiers sont écrits une octave au-dessus du son réel (c2 = Do1 = 24 ; mesuré à l'analyse
# spectrale). Les plus graves, si1 = Si0 (23), sont donc plus graves que la basse du backing : un fichier par demi-ton de 32 à 56.
BB = 'https://raw.githubusercontent.com/sfzinstruments/karoryfer.black-and-blue-basses/HEAD/Samples/darkblack'
NAMES = ['c', 'db', 'd', 'eb', 'e', 'f', 'gb', 'g', 'ab', 'a', 'bb', 'b']


def bb_files(kind):
    """{hauteur réelle (MIDI): nom de note du fichier} pour les notes enregistrées (si1 à mi5 ; réel = nom - 12)."""
    out = {}
    for name_midi in range(35, 77):
        out[name_midi - 12] = NAMES[name_midi % 12] + str(name_midi // 12 - 1)
    return out


def build_electric(voice, folder, pattern, dur, fade):
    notes = bb_files(folder)
    cache = {}
    for midi in range(32, 57):
        near = min(notes, key=lambda m: abs(m - midi))
        n = notes[near]
        if n not in cache:
            fn = pattern.format(n=n)
            cache[n] = fetch(f'{BB}/{folder}/{fn}', 'bb_' + fn)
        encode(cache[n], os.path.join(out_root, voice, f'{midi}.mp3'), dur, fade, 0.0, midi - near, sr=32000, q=6)
    print('basse', voice, 25, 'fichiers')


build_electric('bassround', 'reg', 'darkblack_{n}_mf_rr1.wav', 2.2, 0.5)
build_electric('bassmute', 'stac', 'darkblack_{n}_stac_rr1.wav', 1.0, 0.25)

# ───── claviers : une note tous les 2 demi-tons de 48 à 78 (un fichier numéroté par hauteur MIDI) ─────
KLO, KHI, KSTEP = 48, 78, 2
GS = 'https://raw.githubusercontent.com/sfzinstruments/GregSullivan.E-Pianos/HEAD'
RH = 'https://raw.githubusercontent.com/sfzinstruments/jlearman.jRhodes3d/HEAD/jRhodes3d-mono'


def build_keys(voice, recorded, url_of, dur, fade):
    """recorded : {hauteur MIDI réelle: nom de fichier}. Chaque cible prend la note enregistrée la plus proche, décalée au besoin."""
    cache = {}
    for midi in range(KLO, KHI + 1, KSTEP):
        near = min(recorded, key=lambda m: abs(m - midi))
        fn = recorded[near]
        if fn not in cache:
            cache[fn] = fetch(url_of(fn), voice + '_' + fn.replace('#', 's'))
        encode(cache[fn], os.path.join(out_root, voice, f'{midi}.mp3'), dur, fade, 0.0, midi - near, sr=32000, q=6)
    print('clavier', voice, len(range(KLO, KHI + 1, KSTEP)), 'fichiers')


# Rhodes : couche de nuance 3 (4 au-delà de fa4, où il n'y a pas de couche 3).
build_keys(
    'rhodes',
    {50: 'A_050__D3_3.flac', 55: 'A_055__G3_3.flac', 59: 'A_059__B3_3.flac', 62: 'A_062__D4_3.flac', 65: 'A_065__F4_3.flac', 71: 'A_071__B4_4.flac', 76: 'A_076__E5_4.flac', 45: 'A_045__A2_3.flac'},
    lambda fn: f'{RH}/{fn}',
    2.4,
    0.7,
)
# Wurlitzer EP200 : nuance « mp ».
build_keys(
    'wurli',
    {45: 'a2mp.flac', 51: 'eb3mp.flac', 56: 'ab3mp.flac', 61: 'db4mp.flac', 66: 'gb4mp.flac', 71: 'b4mp.flac', 73: 'db5mp.flac', 79: 'g5mp.flac'},
    lambda fn: f'{GS}/Wurlitzer%20EP200/Samples/{fn}',
    1.8,
    0.5,
)
# Pianet T : nuance « P » (douce) ; fichiers « <midi>_<note>_P.flac ».
build_keys(
    'pianet',
    {45: '45_A2_P.flac', 49: '49_C#3_P.flac', 52: '52_E3_P.flac', 57: '57_A3_P.flac', 61: '61_C#4_P.flac', 65: '65_F4_P.flac', 69: '69_A4_P.flac', 73: '73_C#5_P.flac', 77: '77_F5_P.flac'},
    lambda fn: f'{GS}/Pianet%20T/Samples/' + fn.replace('#', '%23'),
    1.2,
    0.4,
)

# ───── percussions : clap (body_percussion, CC0) et shaker (Dim Cabasa, CC BY 4.0) ─────
BODY = 'https://raw.githubusercontent.com/sfzinstruments/body_percussion/HEAD/Samples/body'
CAB = 'https://raw.githubusercontent.com/sfzinstruments/kinwie.dim-cabasa/HEAD/Dim%20Cabasa%20Samples'
claps = {(0, 0): 'handclap_vl1_rr1.wav', (0, 1): 'handclap_vl1_rr2.wav', (1, 0): 'handclap_vl2_rr1.wav', (1, 1): 'handclap_vl2_rr2.wav'}
files = {k: fetch(f'{BODY}/{fn}', fn) for k, fn in claps.items()}
gain = -1.5 - max(peak_db(p) for p in files.values())
for (li, ri), p in files.items():
    encode(p, os.path.join(out_root, 'drums', f'clap-{li + 1}-{"ab"[ri]}.mp3'), 0.5, 0.2, gain, 0.0, 44100, 5)
# Shaker : une seule couche, quatre prises alternant aller (fw) et retour (bw) ; l'intensité est réglée à la lecture.
shk = ['fw_rr1_01', 'bw_rr1_01', 'fw_rr2_03', 'bw_rr2_03']
files = [fetch(f'{CAB}/{n}.flac'.replace(' ', '%20'), n + '.flac') for n in shk]
gain = -1.5 - max(peak_db(p) for p in files)
for i, p in enumerate(files):
    encode(p, os.path.join(out_root, 'drums', f'shaker-1-{"abcd"[i]}.mp3'), 0.35, 0.15, gain, 0.0, 44100, 5)
print('percussions : clap, shaker')
