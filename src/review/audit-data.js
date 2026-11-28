// Content-review register: glossary, competency, lesson and formula items
// Recovered from CommsLab v34 (main script lines 42552-45730).
var _AUD$items;

export var AUD = {
  asof: '2026-11-07',
  srcs: {
    POC: 'ECE 222 deck (Principles of Communication)',
    MCT: 'ECE 313 deck (Modulation and Coding Techniques)',
    DC: 'ECE 321 deck (Data Communications)',
    TMA: 'ECE 322 deck 1 (Transmission Media and Antenna Systems)',
    TMB: 'ECE 322 deck 2 (Transmission Media, Antennas and Propagation)',
    TOM: 'Tomasi, Electronic Communications Systems',
    FRZ: 'Frenzel, Principles of Electronic Communications Systems'
  },
  items: [{
    "k": "G:Amplitude modulation (AM)",
    "c": "G",
    "s": "P",
    "t": "Amplitude modulation (AM)",
    "st": "ok",
    "a": "Course deck: POC 156, POC 155, POC 157 · Textbook: TOM 16, TOM 99, FRZ 107"
  }, {
    "k": "G:Angle modulation",
    "c": "G",
    "s": "P",
    "t": "Angle modulation",
    "st": "part",
    "a": "Not found in the course deck · Textbook: TOM 336, TOM 282, TOM 283",
    "nt": "The course deck teaches FM and PM separately and never uses the umbrella term. The textbook uses it."
  }, {
    "k": "G:Automatic gain control (AGC)",
    "c": "G",
    "s": "P",
    "t": "Automatic gain control (AGC)",
    "st": "part",
    "a": "Not found in the course deck · Textbook: TOM 183, TOM 181, FRZ 344"
  }, {
    "k": "G:Bandwidth",
    "c": "G",
    "s": "P",
    "t": "Bandwidth",
    "st": "ok",
    "a": "Course deck: POC 262, POC 37, POC 38 · Textbook: TOM 146, FRZ 401, FRZ 605"
  }, {
    "k": "G:Baseband signal",
    "c": "G",
    "s": "P",
    "t": "Baseband signal",
    "st": "ok",
    "a": "Course deck: POC 17, POC 18, POC 29 · Textbook: FRZ 24, FRZ 684, TOM 718 · Figures printed in the sources: 1 of 1"
  }, {
    "k": "G:Bessel function",
    "c": "G",
    "s": "P",
    "t": "Bessel function",
    "st": "ok",
    "a": "Course deck: POC 249, POC 248, POC 250 · Textbook: TOM 292, FRZ 173, TOM 899"
  }, {
    "k": "G:Capture effect",
    "c": "G",
    "s": "P",
    "t": "Capture effect",
    "st": "ok",
    "a": "Course deck: POC 283, POC 284 · Textbook: FRZ 182, TOM 354, TOM 900"
  }, {
    "k": "G:Carrier",
    "c": "G",
    "s": "P",
    "t": "Carrier",
    "st": "ok",
    "a": "Course deck: POC 213, POC 148, POC 38 · Textbook: TOM 254, FRZ 166, TOM 238"
  }, {
    "k": "G:Carson's rule",
    "c": "G",
    "s": "P",
    "t": "Carson's rule",
    "st": "ok",
    "a": "Course deck: POC 261, POC 262, POC 267 · Textbook: FRZ 177, TOM 296, TOM 297 · Figures printed in the sources: 1 of 1"
  }, {
    "k": "G:Channel",
    "c": "G",
    "s": "P",
    "t": "Channel",
    "st": "ok",
    "a": "Course deck: POC 215, POC 31, POC 52 · Textbook: TOM 360, FRZ 430, TOM 49"
  }, {
    "k": "G:Decibel (dB)",
    "c": "G",
    "s": "P",
    "t": "Decibel (dB)",
    "st": "ok",
    "a": "Course deck: POC 43, POC 44, POC 45 · Textbook: FRZ 50, FRZ 51, FRZ 14"
  }, {
    "k": "G:Deviation ratio (DR)",
    "c": "G",
    "s": "P",
    "t": "Deviation ratio (DR)",
    "st": "ok",
    "a": "Course deck: POC 246 · Textbook: TOM 298, FRZ 185, FRZ 173"
  }, {
    "k": "G:Double-sideband suppressed carrier (DSBSC)",
    "c": "G",
    "s": "P",
    "t": "Double-sideband suppressed carrier (DSBSC)",
    "st": "ok",
    "a": "Course deck: POC 196, POC 197, POC 198 · Textbook: TOM 250, TOM 251, TOM 239"
  }, {
    "k": "G:Envelope detector",
    "c": "G",
    "s": "P",
    "t": "Envelope detector",
    "st": "ok",
    "a": "Course deck (the term is worded differently there): POC 136, POC 137, POC 138 · Textbook: FRZ 145, TOM 178, TOM 238"
  }, {
    "k": "G:Frequency deviation",
    "c": "G",
    "s": "P",
    "t": "Frequency deviation",
    "st": "ok",
    "a": "Course deck: POC 243, POC 245, POC 224 · Textbook: TOM 305, TOM 333, FRZ 170"
  }, {
    "k": "G:Frequency discriminator",
    "c": "G",
    "s": "P",
    "t": "Frequency discriminator",
    "st": "ok",
    "a": "Course deck (the term is worded differently there): POC 315, POC 316, POC 317 · Textbook: TOM 337, TOM 324, TOM 339"
  }, {
    "k": "G:Frequency modulation (FM)",
    "c": "G",
    "s": "P",
    "t": "Frequency modulation (FM)",
    "st": "ok",
    "a": "Course deck: POC 223, POC 224, POC 225 · Textbook: FRZ 25, TOM 285, FRZ 166"
  }, {
    "k": "G:Friis formula",
    "c": "G",
    "s": "P",
    "t": "Friis formula",
    "st": "ok",
    "a": "Course deck (the term is worded differently there): POC 108 · Textbook: FRZ 339, FRZ 938"
  }, {
    "k": "G:Heterodyning",
    "c": "G",
    "s": "P",
    "t": "Heterodyning",
    "st": "ok",
    "a": "Course deck: POC 220, POC 339 · Textbook: TOM 152, TOM 153, TOM 154"
  }, {
    "k": "G:Image frequency",
    "c": "G",
    "s": "P",
    "t": "Image frequency",
    "st": "ok",
    "a": "Course deck: POC 343, POC 344 · Textbook: TOM 160, TOM 159, TOM 161"
  }, {
    "k": "G:Image-frequency rejection ratio (IFRR)",
    "c": "G",
    "s": "P",
    "t": "Image-frequency rejection ratio (IFRR)",
    "st": "ok",
    "a": "Course deck: POC 344 · Textbook: TOM 160, TOM 163, TOM 164"
  }, {
    "k": "G:Intermediate frequency (IF)",
    "c": "G",
    "s": "P",
    "t": "Intermediate frequency (IF)",
    "st": "ok",
    "a": "Course deck: POC 221, POC 339, POC 340 · Textbook: FRZ 324, FRZ 321, FRZ 310 · Figures printed in the sources: 2 of 2"
  }, {
    "k": "G:Limiter",
    "c": "G",
    "s": "P",
    "t": "Limiter",
    "st": "ok",
    "a": "Course deck: POC 283, POC 320 · Textbook: TOM 354, TOM 357, FRZ 343"
  }, {
    "k": "G:Local oscillator (LO)",
    "c": "G",
    "s": "P",
    "t": "Local oscillator (LO)",
    "st": "ok",
    "a": "Course deck: POC 340, POC 341, POC 221 · Textbook: FRZ 313, TOM 154, TOM 153"
  }, {
    "k": "G:Mixer",
    "c": "G",
    "s": "P",
    "t": "Mixer",
    "st": "ok",
    "a": "Course deck: POC 220 · Textbook: FRZ 314, FRZ 311, TOM 167"
  }, {
    "k": "G:Modulation index",
    "c": "G",
    "s": "P",
    "t": "Modulation index",
    "st": "ok",
    "a": "Course deck: POC 168, POC 169, POC 171 · Textbook: TOM 289, TOM 298, FRZ 174"
  }, {
    "k": "G:Noise figure (NF)",
    "c": "G",
    "s": "P",
    "t": "Noise figure (NF)",
    "st": "ok",
    "a": "Course deck: POC 109, POC 112, POC 113 · Textbook: TOM 47, TOM 764, TOM 765 · Figures printed in the sources: 1 of 1"
  }, {
    "k": "G:Noise temperature",
    "c": "G",
    "s": "P",
    "t": "Noise temperature",
    "st": "ok",
    "a": "Course deck: POC 110, POC 111, POC 112 · Textbook: TOM 791, FRZ 337, FRZ 338 · Figures printed in the sources: 1 of 1"
  }, {
    "k": "G:Overmodulation",
    "c": "G",
    "s": "P",
    "t": "Overmodulation",
    "st": "ok",
    "a": "Course deck: POC 169 · Textbook: FRZ 111, FRZ 118, TOM 482"
  }, {
    "k": "G:Percent modulation",
    "c": "G",
    "s": "P",
    "t": "Percent modulation",
    "st": "ok",
    "a": "Course deck: POC 174 · Textbook: FRZ 142, TOM 104, TOM 105 · Figures printed in the sources: 2 of 2"
  }, {
    "k": "G:Phase modulation (PM)",
    "c": "G",
    "s": "P",
    "t": "Phase modulation (PM)",
    "st": "ok",
    "a": "Course deck: POC 228, POC 156, POC 214 · Textbook: TOM 306, FRZ 25, FRZ 168"
  }, {
    "k": "G:Phase-locked loop (PLL)",
    "c": "G",
    "s": "P",
    "t": "Phase-locked loop (PLL)",
    "st": "ok",
    "a": "Course deck: POC 328, POC 332, POC 329 · Textbook: FRZ 203, TOM 344, TOM 190"
  }, {
    "k": "G:Pre-emphasis",
    "c": "G",
    "s": "P",
    "t": "Pre-emphasis",
    "st": "ok",
    "a": "Course deck (the term is worded differently there): POC 275, POC 276, POC 277 · Textbook: TOM 309"
  }, {
    "k": "G:Preselector",
    "c": "G",
    "s": "P",
    "t": "Preselector",
    "st": "ok",
    "a": "Course deck (the term is worded differently there): POC 125 · Textbook: TOM 154, TOM 151, TOM 485"
  }, {
    "k": "G:Selectivity",
    "c": "G",
    "s": "P",
    "t": "Selectivity",
    "st": "ok",
    "a": "Course deck: POC 219, POC 337 · Textbook: FRZ 307, FRZ 311, FRZ 360"
  }, {
    "k": "G:Sensitivity",
    "c": "G",
    "s": "P",
    "t": "Sensitivity",
    "st": "ok",
    "a": "Course deck: POC 337 · Textbook: FRZ 309, FRZ 340, TOM 147"
  }, {
    "k": "G:Sideband",
    "c": "G",
    "s": "P",
    "t": "Sideband",
    "st": "ok",
    "a": "Course deck: POC 213, POC 200, POC 212 · Textbook: TOM 264, TOM 240, TOM 237"
  }, {
    "k": "G:Signal-to-noise ratio (SNR)",
    "c": "G",
    "s": "P",
    "t": "Signal-to-noise ratio (SNR)",
    "st": "ok",
    "a": "Course deck: POC 105, POC 114, POC 40 · Textbook: FRZ 219, TOM 44, FRZ 340"
  }, {
    "k": "G:Single sideband (SSB)",
    "c": "G",
    "s": "P",
    "t": "Single sideband (SSB)",
    "st": "ok",
    "a": "Course deck: POC 206, POC 213, POC 151 · Textbook: FRZ 125, FRZ 255, FRZ 126"
  }, {
    "k": "G:Superheterodyne receiver",
    "c": "G",
    "s": "P",
    "t": "Superheterodyne receiver",
    "st": "ok",
    "a": "Course deck: POC 339 · Textbook: TOM 151, FRZ 310, TOM 153"
  }, {
    "k": "G:Thermal noise",
    "c": "G",
    "s": "P",
    "t": "Thermal noise",
    "st": "ok",
    "a": "Course deck: POC 83, POC 84, POC 85 · Textbook: TOM 42, TOM 50, TOM 40 · Figures printed in the sources: 2 of 2"
  }, {
    "k": "G:Up-converter",
    "c": "G",
    "s": "P",
    "t": "Up-converter",
    "st": "part",
    "a": "Not found in the course deck · Textbook: FRZ 692, FRZ 693, TOM 135"
  }, {
    "k": "G:Aliasing",
    "c": "G",
    "s": "M",
    "t": "Aliasing",
    "st": "part",
    "a": "Not found in the course deck · Textbook: FRZ 219, TOM 647, FRZ 218"
  }, {
    "k": "G:Baud",
    "c": "G",
    "s": "M",
    "t": "Baud",
    "st": "ok",
    "a": "Course deck: MCT 136, MCT 141, MCT 123 · Textbook: FRZ 393, TOM 518, FRZ 394"
  }, {
    "k": "G:Binary phase-shift keying (BPSK)",
    "c": "G",
    "s": "M",
    "t": "Binary phase-shift keying (BPSK)",
    "st": "ok",
    "a": "Course deck: MCT 170, MCT 171, MCT 172 · Textbook: FRZ 410, TOM 515, TOM 519 · Figures printed in the sources: 1 of 1"
  }, {
    "k": "G:Bit error rate (BER)",
    "c": "G",
    "s": "M",
    "t": "Bit error rate (BER)",
    "st": "ok",
    "a": "Course deck: MCT 198, MCT 21, MCT 152 · Textbook: FRZ 432, FRZ 741, TOM 551"
  }, {
    "k": "G:Channel capacity",
    "c": "G",
    "s": "M",
    "t": "Channel capacity",
    "st": "ok",
    "a": "Course deck: MCT 247, MCT 242 · Textbook: FRZ 403, FRZ 402, FRZ 447",
    "fx": "Added 'at a fixed S/N'. Capacity grows linearly with bandwidth only while S/N is held constant; with a fixed noise density, more bandwidth lets in more noise and the growth levels off."
  }, {
    "k": "G:Code rate",
    "c": "G",
    "s": "M",
    "t": "Code rate",
    "st": "part",
    "a": "Not found in the course deck · Textbook: FRZ 420"
  }, {
    "k": "G:Companding",
    "c": "G",
    "s": "M",
    "t": "Companding",
    "st": "ok",
    "a": "Course deck: MCT 99, MCT 305 · Textbook: TOM 659, TOM 656, TOM 657"
  }, {
    "k": "G:Constellation diagram",
    "c": "G",
    "s": "M",
    "t": "Constellation diagram",
    "st": "ok",
    "a": "Course deck: MCT 167, MCT 166, MCT 182 · Textbook: FRZ 412, FRZ 415, TOM 515"
  }, {
    "k": "G:Delta modulation",
    "c": "G",
    "s": "M",
    "t": "Delta modulation",
    "st": "ok",
    "a": "Course deck: MCT 102, MCT 103, MCT 104 · Textbook: TOM 668, TOM 669, TOM 670"
  }, {
    "k": "G:Eb/N0",
    "c": "G",
    "s": "M",
    "t": "Eb/N0",
    "st": "part",
    "a": "Not found in the course deck · Textbook: FRZ 418, FRZ 417",
    "nt": "Appears only in FRZ 417 to 418. Competency M-08 asks students to relate Eb/N0 to bit error rate; the ECE 313 deck has a single 'Noise Effects' slide (MCT 204)."
  }, {
    "k": "G:E1 carrier",
    "c": "G",
    "s": "M",
    "t": "E1 carrier",
    "st": "ok",
    "a": "Course deck (the term is worded differently there): DC 266, DC 294, DC 295 · Not found in the textbooks · Figures printed in the sources: 2 of 2"
  }, {
    "k": "G:Forward error correction (FEC)",
    "c": "G",
    "s": "M",
    "t": "Forward error correction (FEC)",
    "st": "ok",
    "a": "Course deck: MCT 359, MCT 349, MCT 351 · Textbook: FRZ 579, FRZ 436, FRZ 937"
  }, {
    "k": "G:Frequency-division multiplexing (FDM)",
    "c": "G",
    "s": "M",
    "t": "Frequency-division multiplexing (FDM)",
    "st": "ok",
    "a": "Course deck: MCT 380, MCT 369, MCT 375 · Textbook: TOM 48, TOM 732, FRZ 364"
  }, {
    "k": "G:Hamming code",
    "c": "G",
    "s": "M",
    "t": "Hamming code",
    "st": "ok",
    "a": "Course deck: MCT 349, MCT 351, MCT 359 · Textbook: FRZ 438, FRZ 436, TOM 573"
  }, {
    "k": "G:Hamming distance",
    "c": "G",
    "s": "M",
    "t": "Hamming distance",
    "st": "ok",
    "a": "Course deck (the term is worded differently there): MCT 349, MCT 351, MCT 359 · Not found in the textbooks"
  }, {
    "k": "G:Information capacity",
    "c": "G",
    "s": "M",
    "t": "Information capacity",
    "st": "ok",
    "a": "Course deck (the term is worded differently there): POC 39, POC 40, POC 41, MCT 26 · Textbook: TOM 507, TOM 22, TOM 23"
  }, {
    "k": "G:M-ary",
    "c": "G",
    "s": "M",
    "t": "M-ary",
    "st": "ok",
    "a": "Course deck: MCT 177, MCT 36, MCT 131 · Textbook: TOM 520, TOM 536, TOM 551"
  }, {
    "k": "G:Nyquist rate",
    "c": "G",
    "s": "M",
    "t": "Nyquist rate",
    "st": "ok",
    "a": "Course deck: MCT 102 · Textbook: FRZ 218, FRZ 216, FRZ 219"
  }, {
    "k": "G:Pulse-code modulation (PCM)",
    "c": "G",
    "s": "M",
    "t": "Pulse-code modulation (PCM)",
    "st": "ok",
    "a": "Course deck: MCT 94, MCT 89, MCT 85 · Textbook: TOM 49, TOM 643, TOM 693 · Figures printed in the sources: 2 of 2"
  }, {
    "k": "G:Quadrature amplitude modulation (QAM)",
    "c": "G",
    "s": "M",
    "t": "Quadrature amplitude modulation (QAM)",
    "st": "ok",
    "a": "Course deck: MCT 216, MCT 202, MCT 210 · Textbook: FRZ 416, FRZ 431, FRZ 414 · Figures printed in the sources: 1 of 1"
  }, {
    "k": "G:Quadrature phase-shift keying (QPSK)",
    "c": "G",
    "s": "M",
    "t": "Quadrature phase-shift keying (QPSK)",
    "st": "ok",
    "a": "Course deck: MCT 187, MCT 188, MCT 179 · Textbook: TOM 526, TOM 522, TOM 521"
  }, {
    "k": "G:Quantization",
    "c": "G",
    "s": "M",
    "t": "Quantization",
    "st": "ok",
    "a": "Course deck: MCT 84, MCT 85, MCT 77 · Textbook: TOM 654, TOM 650, TOM 656 · Figures printed in the sources: 2 of 2"
  }, {
    "k": "G:Sampling",
    "c": "G",
    "s": "M",
    "t": "Sampling",
    "st": "ok",
    "a": "Course deck: MCT 40, MCT 34, MCT 33 · Textbook: FRZ 213, FRZ 220, FRZ 218"
  }, {
    "k": "G:Shannon limit",
    "c": "G",
    "s": "M",
    "t": "Shannon limit",
    "st": "ok",
    "a": "Course deck (the term is worded differently there): POC 40, POC 42, MCT 244, MCT 247 · Textbook: TOM 507, TOM 910, FRZ 820"
  }, {
    "k": "G:Spectral efficiency",
    "c": "G",
    "s": "M",
    "t": "Spectral efficiency",
    "st": "ok",
    "a": "Course deck: MCT 406, MCT 405, MCT 413 · Textbook: FRZ 416, FRZ 445, FRZ 407"
  }, {
    "k": "G:Spread spectrum",
    "c": "G",
    "s": "M",
    "t": "Spread spectrum",
    "st": "ok",
    "a": "Course deck (the term is worded differently there): MCT 188, MCT 399, MCT 400 · Textbook: FRZ 419, FRZ 447, FRZ 418"
  }, {
    "k": "G:Symbol",
    "c": "G",
    "s": "M",
    "t": "Symbol",
    "st": "ok",
    "a": "Course deck: MCT 204, MCT 292, MCT 293 · Textbook: FRZ 393, FRZ 402, FRZ 811"
  }, {
    "k": "G:T1 carrier",
    "c": "G",
    "s": "M",
    "t": "T1 carrier",
    "st": "ok",
    "a": "Course deck (the term is worded differently there): POC 126, DC 285, DC 286, DC 288 · Not found in the textbooks · Figures printed in the sources: 5 of 5"
  }, {
    "k": "G:Time-division multiplexing (TDM)",
    "c": "G",
    "s": "M",
    "t": "Time-division multiplexing (TDM)",
    "st": "ok",
    "a": "Course deck: MCT 386, MCT 390, MCT 392 · Textbook: TOM 49, TOM 676, TOM 675"
  }, {
    "k": "G:Acknowledgement (ACK)",
    "c": "G",
    "s": "D",
    "t": "Acknowledgement (ACK)",
    "st": "ok",
    "a": "Course deck: DC 462, DC 460, DC 457 · Textbook: FRZ 442, TOM 604, TOM 609"
  }, {
    "k": "G:Asynchronous transmission",
    "c": "G",
    "s": "D",
    "t": "Asynchronous transmission",
    "st": "ok",
    "a": "Course deck: DC 80, DC 81 · Textbook: FRZ 395, TOM 579, FRZ 396"
  }, {
    "k": "G:Automatic repeat request (ARQ)",
    "c": "G",
    "s": "D",
    "t": "Automatic repeat request (ARQ)",
    "st": "ok",
    "a": "Course deck (the term is worded differently there): POC 377, MCT 25, MCT 307, MCT 349 · Textbook: TOM 573, TOM 566, TOM 899"
  }, {
    "k": "G:Checksum",
    "c": "G",
    "s": "D",
    "t": "Checksum",
    "st": "ok",
    "a": "Course deck: DC 404, DC 457 · Textbook: FRZ 852, FRZ 719, FRZ 720"
  }, {
    "k": "G:CSMA/CD",
    "c": "G",
    "s": "D",
    "t": "CSMA/CD",
    "st": "part",
    "a": "Not found in the course deck · Textbook: TOM 638, FRZ 471, TOM 637"
  }, {
    "k": "G:Cyclic redundancy check (CRC)",
    "c": "G",
    "s": "D",
    "t": "Cyclic redundancy check (CRC)",
    "st": "ok",
    "a": "Course deck: DC 352, DC 291 · Textbook: TOM 571, FRZ 435, FRZ 472"
  }, {
    "k": "G:Data link layer",
    "c": "G",
    "s": "D",
    "t": "Data link layer",
    "st": "ok",
    "a": "Course deck: DC 48, DC 331, DC 49 · Textbook: TOM 630, TOM 632, FRZ 473"
  }, {
    "k": "G:Default gateway",
    "c": "G",
    "s": "D",
    "t": "Default gateway",
    "st": "part",
    "a": "Not found in the course deck · Not found in the textbooks",
    "nt": "The books use the word 'gateway' (FRZ 449 to 464, TOM 630) but not the phrase 'default gateway', and the ECE 321 deck does not mention it. The definition is ordinary IP networking and is correct as far as Claude can tell; a reviewer should confirm it against the course's own notes."
  }, {
    "k": "G:Encapsulation",
    "c": "G",
    "s": "D",
    "t": "Encapsulation",
    "st": "ok",
    "a": "Course deck: DC 52, DC 59, DC 61 · Textbook: FRZ 473, FRZ 585, FRZ 600"
  }, {
    "k": "G:Ethernet",
    "c": "G",
    "s": "D",
    "t": "Ethernet",
    "st": "ok",
    "a": "Course deck: DC 302, DC 176, DC 177 · Textbook: FRZ 475, FRZ 466, FRZ 476 · Figures printed in the sources: 1 of 1"
  }, {
    "k": "G:Flow control",
    "c": "G",
    "s": "D",
    "t": "Flow control",
    "st": "ok",
    "a": "Course deck: DC 349, DC 21, DC 44 · Textbook: FRZ 444, FRZ 585"
  }, {
    "k": "G:Frame",
    "c": "G",
    "s": "D",
    "t": "Frame",
    "st": "ok",
    "a": "Course deck: DC 291, DC 352, DC 288 · Textbook: TOM 615, TOM 680, TOM 681"
  }, {
    "k": "G:Handshake (three-way)",
    "c": "G",
    "s": "D",
    "t": "Handshake (three-way)",
    "st": "ok",
    "a": "Course deck: DC 458 · Textbook: TOM 590, TOM 608, TOM 609"
  }, {
    "k": "G:Hub",
    "c": "G",
    "s": "D",
    "t": "Hub",
    "st": "ok",
    "a": "Course deck: DC 307, DC 308, DC 50 · Textbook: FRZ 461, FRZ 460, FRZ 455"
  }, {
    "k": "G:IP address",
    "c": "G",
    "s": "D",
    "t": "IP address",
    "st": "ok",
    "a": "Course deck: DC 406, DC 413, DC 429 · Textbook: FRZ 587, FRZ 588, FRZ 591 · Figures printed in the sources: 2 of 2"
  }, {
    "k": "G:Longitudinal redundancy check (LRC)",
    "c": "G",
    "s": "D",
    "t": "Longitudinal redundancy check (LRC)",
    "st": "ok",
    "a": "Course deck (the term is worded differently there): MCT 320, MCT 321, MCT 322, TMA 5 · Textbook: TOM 569, TOM 568, FRZ 436"
  }, {
    "k": "G:MAC address",
    "c": "G",
    "s": "D",
    "t": "MAC address",
    "st": "ok",
    "a": "Course deck: DC 346, DC 344, DC 342 · Textbook: FRZ 462, FRZ 591, FRZ 476"
  }, {
    "k": "G:Network layer",
    "c": "G",
    "s": "D",
    "t": "Network layer",
    "st": "ok",
    "a": "Course deck: DC 46, DC 392, DC 47 · Textbook: FRZ 587, TOM 631, TOM 632"
  }, {
    "k": "G:OSI model",
    "c": "G",
    "s": "D",
    "t": "OSI model",
    "st": "ok",
    "a": "Course deck: DC 35, DC 37, DC 38 · Textbook: FRZ 444, FRZ 10, FRZ 473"
  }, {
    "k": "G:Packet",
    "c": "G",
    "s": "D",
    "t": "Packet",
    "st": "ok",
    "a": "Course deck: DC 403, DC 111, DC 453 · Textbook: FRZ 582, TOM 635, TOM 633"
  }, {
    "k": "G:Parity",
    "c": "G",
    "s": "D",
    "t": "Parity",
    "st": "ok",
    "a": "Course deck: DC 133, DC 130, DC 131 · Textbook: TOM 566, FRZ 433, FRZ 434"
  }, {
    "k": "G:Protocol",
    "c": "G",
    "s": "D",
    "t": "Protocol",
    "st": "ok",
    "a": "Course deck: DC 54, DC 18, DC 404 · Textbook: TOM 603, FRZ 442, FRZ 594"
  }, {
    "k": "G:Router",
    "c": "G",
    "s": "D",
    "t": "Router",
    "st": "ok",
    "a": "Course deck: DC 180, DC 409, DC 178 · Textbook: FRZ 580, FRZ 591, FRZ 463"
  }, {
    "k": "G:Segment",
    "c": "G",
    "s": "D",
    "t": "Segment",
    "st": "ok",
    "a": "Course deck: DC 392, DC 359, DC 441 · Textbook: TOM 661, TOM 662, FRZ 700"
  }, {
    "k": "G:Subnet mask",
    "c": "G",
    "s": "D",
    "t": "Subnet mask",
    "st": "ok",
    "a": "Course deck: DC 413, DC 436, DC 374 · Textbook: FRZ 591, FRZ 943"
  }, {
    "k": "G:Switch",
    "c": "G",
    "s": "D",
    "t": "Switch",
    "st": "ok",
    "a": "Course deck: DC 184, DC 378, DC 176 · Textbook: TOM 628, FRZ 147, FRZ 461"
  }, {
    "k": "G:TCP",
    "c": "G",
    "s": "D",
    "t": "TCP",
    "st": "ok",
    "a": "Course deck: DC 457, DC 54, DC 56 · Textbook: FRZ 585, FRZ 582, FRZ 583"
  }, {
    "k": "G:Throughput",
    "c": "G",
    "s": "D",
    "t": "Throughput",
    "st": "ok",
    "a": "Course deck: DC 176, DC 182 · Textbook: TOM 596, FRZ 827, FRZ 841"
  }, {
    "k": "G:Transport layer",
    "c": "G",
    "s": "D",
    "t": "Transport layer",
    "st": "ok",
    "a": "Course deck: DC 44, DC 45, DC 388 · Textbook: TOM 631, FRZ 599, FRZ 838"
  }, {
    "k": "G:UDP",
    "c": "G",
    "s": "D",
    "t": "UDP",
    "st": "ok",
    "a": "Course deck: DC 489, DC 467, DC 440 · Textbook: FRZ 586, FRZ 838, FRZ 931"
  }, {
    "k": "G:Vertical redundancy check (VRC)",
    "c": "G",
    "s": "D",
    "t": "Vertical redundancy check (VRC)",
    "st": "ok",
    "a": "Course deck (the term is worded differently there): MCT 312, MCT 313, MCT 314, DC 130 · Textbook: TOM 569, FRZ 434, TOM 568"
  }, {
    "k": "G:Window size",
    "c": "G",
    "s": "D",
    "t": "Window size",
    "st": "ok",
    "a": "Course deck: DC 457, DC 465 · Not found in the textbooks"
  }, {
    "k": "G:Antenna gain",
    "c": "G",
    "s": "T",
    "t": "Antenna gain",
    "st": "ok",
    "a": "Course deck: TMA 163, TMA 165, TMA 96 · Textbook: FRZ 534, TOM 801, TOM 808"
  }, {
    "k": "G:Beamwidth",
    "c": "G",
    "s": "T",
    "t": "Beamwidth",
    "st": "ok",
    "a": "Course deck: TMA 178, TMA 176, TMA 114 · Textbook: TOM 450, TOM 783, TOM 467"
  }, {
    "k": "G:Characteristic impedance",
    "c": "G",
    "s": "T",
    "t": "Characteristic impedance",
    "st": "ok",
    "a": "Course deck: TMA 204, TMA 54, TMA 60 · Textbook: FRZ 485, TOM 386, TOM 418"
  }, {
    "k": "G:Critical frequency",
    "c": "G",
    "s": "T",
    "t": "Critical frequency",
    "st": "ok",
    "a": "Course deck: TMA 273, TMA 275, TMA 272 · Textbook: TOM 437, TOM 438, TOM 436"
  }, {
    "k": "G:Dipole antenna",
    "c": "G",
    "s": "T",
    "t": "Dipole antenna",
    "st": "ok",
    "a": "Course deck: TMB 160, TMB 179, TMB 181 · Textbook: FRZ 531, FRZ 536, FRZ 528 · Figures printed in the sources: 1 of 1"
  }, {
    "k": "G:Directivity",
    "c": "G",
    "s": "T",
    "t": "Directivity",
    "st": "ok",
    "a": "Course deck: TMA 166, TMB 187, TMA 132 · Textbook: FRZ 541, TOM 468, FRZ 542"
  }, {
    "k": "G:Effective isotropic radiated power (EIRP)",
    "c": "G",
    "s": "T",
    "t": "Effective isotropic radiated power (EIRP)",
    "st": "ok",
    "a": "Course deck: TMA 160, TMA 161, TMA 166 · Textbook: TOM 789, TOM 448, FRZ 835"
  }, {
    "k": "G:Fade margin",
    "c": "G",
    "s": "T",
    "t": "Fade margin",
    "st": "ok",
    "a": "Course deck: TMA 106, TMA 290, TMA 291 · Textbook: TOM 761, TOM 769, TOM 757"
  }, {
    "k": "G:Fading",
    "c": "G",
    "s": "T",
    "t": "Fading",
    "st": "ok",
    "a": "Course deck: TMA 101, TMA 102, TMA 105 · Textbook: FRZ 563, FRZ 565, FRZ 564"
  }, {
    "k": "G:Free-space path loss",
    "c": "G",
    "s": "T",
    "t": "Free-space path loss",
    "st": "ok",
    "a": "Course deck: TMA 285, TMA 286, TMA 288 · Textbook: TOM 760, TOM 801, TOM 761 · Figures printed in the sources: 0 of 1 (not found: 32.44)",
    "nt": "The constant 32.44 is 20 log(4π/c) for d in km and f in MHz. TOM 760 prints it rounded to 32.4, so no page shows 32.44 itself."
  }, {
    "k": "G:Ground wave",
    "c": "G",
    "s": "T",
    "t": "Ground wave",
    "st": "ok",
    "a": "Course deck: TMA 77, TMB 275, TMA 74 · Textbook: TOM 432, FRZ 556, TOM 430"
  }, {
    "k": "G:Half-wave dipole",
    "c": "G",
    "s": "T",
    "t": "Half-wave dipole",
    "st": "ok",
    "a": "Course deck: TMA 115, TMA 127, TMA 159 · Textbook: TOM 453, TOM 454, FRZ 529 · Figures printed in the sources: 2 of 2"
  }, {
    "k": "G:Ionosphere",
    "c": "G",
    "s": "T",
    "t": "Ionosphere",
    "st": "ok",
    "a": "Course deck: TMA 265, TMA 266, TMA 272 · Textbook: FRZ 558, TOM 435, TOM 437 · Figures printed in the sources: 1 of 1",
    "fx": "Changed 'roughly 60 to 400 km' to 'from about 50 km (D layer) to several hundred km (F layers)'. The formula sheet (sheet p.5) puts the D layer at 50 to 100 km, E at 100 to 140 km and F1 at 140 to 250 km, with F2 about 200 km thick."
  }, {
    "k": "G:Isotropic radiator",
    "c": "G",
    "s": "T",
    "t": "Isotropic radiator",
    "st": "ok",
    "a": "Course deck: TMA 159, TMA 97, TMA 207 · Textbook: FRZ 534, TOM 419, TOM 448"
  }, {
    "k": "G:Line of sight",
    "c": "G",
    "s": "T",
    "t": "Line of sight",
    "st": "ok",
    "a": "Course deck: TMA 88, TMA 262, TMB 286 · Textbook: FRZ 568, FRZ 660, TOM 743"
  }, {
    "k": "G:Maximum usable frequency (MUF)",
    "c": "G",
    "s": "T",
    "t": "Maximum usable frequency (MUF)",
    "st": "ok",
    "a": "Course deck: TMA 277, TMA 278, TMA 280 · Textbook: TOM 437, TOM 438, TOM 439"
  }, {
    "k": "G:Multipath",
    "c": "G",
    "s": "T",
    "t": "Multipath",
    "st": "ok",
    "a": "Course deck: TMA 102, TMA 103, TMA 291 · Textbook: FRZ 565, FRZ 811, TOM 761"
  }, {
    "k": "G:Optical fiber",
    "c": "G",
    "s": "T",
    "t": "Optical fiber",
    "st": "ok",
    "a": "Course deck: TMA 3, TMA 16, TMA 20 · Textbook: TOM 14, TOM 849, TOM 841"
  }, {
    "k": "G:Parabolic reflector antenna",
    "c": "G",
    "s": "T",
    "t": "Parabolic reflector antenna",
    "st": "ok",
    "a": "Course deck (the term is worded differently there): POC 393, DC 323, TMA 108, TMB 306 · Textbook: FRZ 648, FRZ 669"
  }, {
    "k": "G:Polarization",
    "c": "G",
    "s": "T",
    "t": "Polarization",
    "st": "ok",
    "a": "Course deck: TMA 191, TMA 192, TMB 153 · Textbook: FRZ 525, TOM 747, TOM 756"
  }, {
    "k": "G:Quarter-wave transformer",
    "c": "G",
    "s": "T",
    "t": "Quarter-wave transformer",
    "st": "ok",
    "a": "Course deck (the term is worded differently there): TMA 46, TMA 48, TMA 49, TMB 97 · Textbook: TOM 883, TOM 885, TOM 18"
  }, {
    "k": "G:Radiation pattern",
    "c": "G",
    "s": "T",
    "t": "Radiation pattern",
    "st": "ok",
    "a": "Course deck: TMA 136, TMA 137, TMA 138 · Textbook: TOM 445, TOM 454, FRZ 536"
  }, {
    "k": "G:Radio horizon",
    "c": "G",
    "s": "T",
    "t": "Radio horizon",
    "st": "ok",
    "a": "Course deck: TMA 260, TMA 262, TMA 89 · Textbook: TOM 433, TOM 440, TOM 434 · Figures printed in the sources: 0 of 1 (not found: 4.12)",
    "nt": "The constant 4.12 is √17, the constant in the formula sheet's km formula (F97, earth radius factor 4/3). TOM 434 (eq. 10-17) rounds it to 4: d = 4√h_t + 4√h_r with d in km and h in metres. It is the same relation; the entry uses the more exact figure."
  }, {
    "k": "G:Reflection coefficient",
    "c": "G",
    "s": "T",
    "t": "Reflection coefficient",
    "st": "ok",
    "a": "Course deck: TMA 42, TMA 236, TMB 96 · Textbook: FRZ 497, TOM 397, TOM 426"
  }, {
    "k": "G:Return loss",
    "c": "G",
    "s": "T",
    "t": "Return loss",
    "st": "part",
    "a": "Not found in the course deck · Textbook: FRZ 498, FRZ 942",
    "nt": "Appears only in the textbook. The competency T-02 lists it, but the decks cited there do not define it."
  }, {
    "k": "G:Skywave",
    "c": "G",
    "s": "T",
    "t": "Skywave",
    "st": "ok",
    "a": "Course deck (the term is worded differently there): POC 359, POC 363, POC 364, TMA 74 · Textbook: FRZ 567"
  }, {
    "k": "G:Smith chart",
    "c": "G",
    "s": "T",
    "t": "Smith chart",
    "st": "ok",
    "a": "Course deck: TMB 117, TMB 118 · Textbook: FRZ 510, TOM 885, FRZ 507"
  }, {
    "k": "G:Space wave",
    "c": "G",
    "s": "T",
    "t": "Space wave",
    "st": "ok",
    "a": "Course deck: TMA 258, TMA 260, TMA 74 · Textbook: TOM 432, FRZ 558, TOM 433"
  }, {
    "k": "G:Standing wave",
    "c": "G",
    "s": "T",
    "t": "Standing wave",
    "st": "ok",
    "a": "Course deck: TMA 44, TMA 43, TMA 45 · Textbook: TOM 401, TOM 398, TOM 404"
  }, {
    "k": "G:Total internal reflection",
    "c": "G",
    "s": "T",
    "t": "Total internal reflection",
    "st": "ok",
    "a": "Course deck (the term is worded differently there): POC 367, TMA 82, TMA 272, TMA 273 · Textbook: FRZ 751, FRZ 752, FRZ 746"
  }, {
    "k": "G:Velocity factor",
    "c": "G",
    "s": "T",
    "t": "Velocity factor",
    "st": "ok",
    "a": "Course deck: TMA 32, TMA 33, TMA 34 · Textbook: FRZ 486, TOM 392, FRZ 517 · Figures printed in the sources: 2 of 2"
  }, {
    "k": "G:VSWR",
    "c": "G",
    "s": "T",
    "t": "VSWR",
    "st": "ok",
    "a": "Course deck: TMA 44 · Textbook: TOM 398, TOM 912"
  }, {
    "k": "G:Waveguide",
    "c": "G",
    "s": "T",
    "t": "Waveguide",
    "st": "ok",
    "a": "Course deck: TMA 39, TMA 118, TMA 113 · Textbook: FRZ 621, FRZ 622, FRZ 625"
  }, {
    "k": "G:Wavelength",
    "c": "G",
    "s": "T",
    "t": "Wavelength",
    "st": "ok",
    "a": "Course deck: TMA 54, TMA 8, TMA 51 · Textbook: FRZ 502, FRZ 778, TOM 409 · Figures printed in the sources: 1 of 1"
  }, {
    "k": "G:Yagi-Uda antenna",
    "c": "G",
    "s": "T",
    "t": "Yagi-Uda antenna",
    "st": "ok",
    "a": "Course deck (the term is worded differently there): TMB 229, TMB 230, TMB 231 · Textbook: TOM 463, TOM 464, TOM 468"
  }, {
    "k": "G:Oscillator",
    "c": "G",
    "s": "P",
    "t": "Oscillator",
    "st": "ok",
    "a": "Course deck: POC 56, POC 62, POC 63 · Textbook: FRZ 192, FRZ 313, FRZ 318"
  }, {
    "k": "G:Barkhausen criterion",
    "c": "G",
    "s": "P",
    "t": "Barkhausen criterion",
    "st": "ok",
    "a": "Course deck: POC 58 · Textbook: TOM 54, TOM 899 · Figures printed in the sources: 1 of 1"
  }, {
    "k": "G:Hartley oscillator",
    "c": "G",
    "s": "P",
    "t": "Hartley oscillator",
    "st": "ok",
    "a": "Course deck: POC 68, POC 69 · Textbook: TOM 59, TOM 62, TOM 60"
  }, {
    "k": "G:Colpitts oscillator",
    "c": "G",
    "s": "P",
    "t": "Colpitts oscillator",
    "st": "ok",
    "a": "Course deck: POC 70, POC 71, POC 72 · Textbook: TOM 62, TOM 59, TOM 61"
  }, {
    "k": "G:Balanced modulator",
    "c": "G",
    "s": "P",
    "t": "Balanced modulator",
    "st": "ok",
    "a": "Course deck: POC 150, POC 146, POC 147 · Textbook: FRZ 413, TOM 270, TOM 268 · Figures printed in the sources: 1 of 1"
  }, {
    "k": "G:Vestigial sideband (VSB)",
    "c": "G",
    "s": "P",
    "t": "Vestigial sideband (VSB)",
    "st": "ok",
    "a": "Course deck: POC 212, POC 213 · Textbook: TOM 240, FRZ 128, TOM 279 · Figures printed in the sources: 1 of 1",
    "fx": "Reworded 'Analog TV' to 'Analog (NTSC) television'. The 4.2 MHz video and 6 MHz channel figures are the NTSC ones (POC 212; TOM 474 gives the 0.75 MHz and 4 MHz sidebands)."
  }, {
    "k": "G:Peak envelope power (PEP)",
    "c": "G",
    "s": "P",
    "t": "Peak envelope power (PEP)",
    "st": "ok",
    "a": "Course deck: POC 210, POC 206, POC 207 · Textbook: FRZ 126, TOM 278, FRZ 127"
  }, {
    "k": "G:dBm",
    "c": "G",
    "s": "P",
    "t": "dBm",
    "st": "ok",
    "a": "Course deck: POC 52, POC 53, POC 48 · Textbook: FRZ 14, FRZ 54, TOM 763"
  }, {
    "k": "G:Varactor diode",
    "c": "G",
    "s": "P",
    "t": "Varactor diode",
    "st": "ok",
    "a": "Course deck (the term is worded differently there): POC 290, POC 291, POC 292 · Textbook: TOM 71, TOM 310, FRZ 633"
  }, {
    "k": "G:Pulse amplitude modulation (PAM)",
    "c": "G",
    "s": "M",
    "t": "Pulse amplitude modulation (PAM)",
    "st": "ok",
    "a": "Course deck: MCT 36, MCT 39, MCT 35 · Textbook: FRZ 378, TOM 643, FRZ 379"
  }, {
    "k": "G:Quantization error",
    "c": "G",
    "s": "M",
    "t": "Quantization error",
    "st": "ok",
    "a": "Course deck: MCT 84, MCT 85, MCT 108 · Textbook: TOM 650, TOM 653, TOM 654"
  }, {
    "k": "G:Dynamic range",
    "c": "G",
    "s": "M",
    "t": "Dynamic range",
    "st": "ok",
    "a": "Course deck: MCT 89, MCT 88, MCT 90 · Textbook: TOM 651, TOM 652, FRZ 235"
  }, {
    "k": "G:Differential PCM (DPCM)",
    "c": "G",
    "s": "M",
    "t": "Differential PCM (DPCM)",
    "st": "ok",
    "a": "Course deck: MCT 101, MCT 115, MCT 117 · Textbook: TOM 672, TOM 702, TOM 901"
  }, {
    "k": "G:Amplitude-shift keying (ASK)",
    "c": "G",
    "s": "M",
    "t": "Amplitude-shift keying (ASK)",
    "st": "ok",
    "a": "Course deck: MCT 138, MCT 128, MCT 131 · Textbook: FRZ 163, FRZ 934, FRZ 117"
  }, {
    "k": "G:Frequency-shift keying (FSK)",
    "c": "G",
    "s": "M",
    "t": "Frequency-shift keying (FSK)",
    "st": "ok",
    "a": "Course deck: MCT 141, MCT 145, MCT 139 · Textbook: TOM 508, TOM 82, FRZ 405 · Figures printed in the sources: 1 of 1"
  }, {
    "k": "G:Line coding",
    "c": "G",
    "s": "M",
    "t": "Line coding",
    "st": "ok",
    "a": "Course deck: MCT 222, MCT 220, MCT 221 · Textbook: FRZ 35"
  }, {
    "k": "G:Manchester encoding",
    "c": "G",
    "s": "M",
    "t": "Manchester encoding",
    "st": "ok",
    "a": "Course deck: MCT 231 · Textbook: FRZ 465, FRZ 398, FRZ 401"
  }, {
    "k": "G:Entropy",
    "c": "G",
    "s": "M",
    "t": "Entropy",
    "st": "ok",
    "a": "Course deck: MCT 254, MCT 257, MCT 242 · Not found in the textbooks"
  }, {
    "k": "G:Huffman coding",
    "c": "G",
    "s": "M",
    "t": "Huffman coding",
    "st": "ok",
    "a": "Course deck: MCT 258, MCT 272, MCT 274 · Not found in the textbooks"
  }, {
    "k": "G:Frequency-division multiple access (FDMA)",
    "c": "G",
    "s": "M",
    "t": "Frequency-division multiple access (FDMA)",
    "st": "ok",
    "a": "Course deck: MCT 402, MCT 403, MCT 404 · Textbook: TOM 820, FRZ 812, TOM 773"
  }, {
    "k": "G:Time-division multiple access (TDMA)",
    "c": "G",
    "s": "M",
    "t": "Time-division multiple access (TDMA)",
    "st": "ok",
    "a": "Course deck: MCT 407, MCT 408, MCT 409 · Textbook: TOM 816, TOM 773, TOM 820"
  }, {
    "k": "G:Code-division multiple access (CDMA)",
    "c": "G",
    "s": "M",
    "t": "Code-division multiple access (CDMA)",
    "st": "ok",
    "a": "Course deck: MCT 415, MCT 188, MCT 399 · Textbook: TOM 823, FRZ 802, TOM 820"
  }, {
    "k": "G:Duplex",
    "c": "G",
    "s": "D",
    "t": "Duplex",
    "st": "ok",
    "a": "Course deck: DC 203, DC 73, DC 75 · Textbook: FRZ 22, TOM 556, TOM 597"
  }, {
    "k": "G:Network topology",
    "c": "G",
    "s": "D",
    "t": "Network topology",
    "st": "ok",
    "a": "Course deck: DC 120 · Textbook: FRZ 460"
  }, {
    "k": "G:Circuit switching",
    "c": "G",
    "s": "D",
    "t": "Circuit switching",
    "st": "ok",
    "a": "Course deck: DC 109, DC 110, DC 114 · Textbook: TOM 627, TOM 628, TOM 629"
  }, {
    "k": "G:Packet switching",
    "c": "G",
    "s": "D",
    "t": "Packet switching",
    "st": "ok",
    "a": "Course deck: DC 89, DC 111, DC 112 · Textbook: TOM 628, FRZ 582, TOM 627"
  }, {
    "k": "G:ASCII",
    "c": "G",
    "s": "D",
    "t": "ASCII",
    "st": "ok",
    "a": "Course deck: DC 133, DC 15, DC 42 · Textbook: FRZ 392, TOM 562, FRZ 395 · Figures printed in the sources: 1 of 1"
  }, {
    "k": "G:Unicode and UTF-8",
    "c": "G",
    "s": "D",
    "t": "Unicode and UTF-8",
    "st": "ok",
    "a": "Course deck (the term is worded differently there): DC 124, DC 125, DC 135 · Not found in the textbooks"
  }, {
    "k": "G:RS-232",
    "c": "G",
    "s": "D",
    "t": "RS-232",
    "st": "ok",
    "a": "Course deck: DC 15, DC 196, DC 203 · Textbook: FRZ 397"
  }, {
    "k": "G:Modem",
    "c": "G",
    "s": "D",
    "t": "Modem",
    "st": "ok",
    "a": "Course deck: DC 244, DC 251, DC 255 · Textbook: TOM 596, TOM 598, FRZ 404 · Figures printed in the sources: 1 of 1"
  }, {
    "k": "G:VLAN",
    "c": "G",
    "s": "D",
    "t": "VLAN",
    "st": "ok",
    "a": "Course deck: DC 383, DC 371, DC 378 · Textbook: FRZ 600 · Figures printed in the sources: 1 of 1"
  }, {
    "k": "G:DNS",
    "c": "G",
    "s": "D",
    "t": "DNS",
    "st": "ok",
    "a": "Course deck: DC 467, DC 483 · Textbook: FRZ 574"
  }, {
    "k": "G:DHCP",
    "c": "G",
    "s": "D",
    "t": "DHCP",
    "st": "ok",
    "a": "Course deck: DC 62, DC 421, DC 489 · Not found in the textbooks"
  }, {
    "k": "G:Cryptography",
    "c": "G",
    "s": "D",
    "t": "Cryptography",
    "st": "ok",
    "a": "Course deck: DC 388, DC 475, DC 514 · Not found in the textbooks"
  }, {
    "k": "G:Hash function",
    "c": "G",
    "s": "D",
    "t": "Hash function",
    "st": "ok",
    "a": "Course deck: DC 547, DC 555, DC 556 · Textbook: FRZ 598, FRZ 599, FRZ 602"
  }, {
    "k": "G:Skin effect",
    "c": "G",
    "s": "T",
    "t": "Skin effect",
    "st": "ok",
    "a": "Course deck: TMA 38, TMB 78 · Textbook: FRZ 59, TOM 150, TOM 395"
  }, {
    "k": "G:Time-domain reflectometry (TDR)",
    "c": "G",
    "s": "T",
    "t": "Time-domain reflectometry (TDR)",
    "st": "ok",
    "a": "Course deck: TMA 57, TMA 58, TMB 129 · Textbook: FRZ 896, FRZ 886, FRZ 943 · Figures printed in the sources: 1 of 1"
  }, {
    "k": "G:Microstrip",
    "c": "G",
    "s": "T",
    "t": "Microstrip",
    "st": "ok",
    "a": "Course deck: TMA 59, TMA 60, TMB 124 · Textbook: FRZ 613, FRZ 503, FRZ 612 · Figures printed in the sources: 1 of 1"
  }, {
    "k": "G:Stripline",
    "c": "G",
    "s": "T",
    "t": "Stripline",
    "st": "ok",
    "a": "Course deck: TMA 60, TMA 59, TMB 127 · Textbook: FRZ 504, FRZ 503, FRZ 612",
    "fx": "Reworded. It used to say stripline has 'lower loss than microstrip'. FRZ 504 says stripline does not radiate as microstrip does, that radiation produces losses, and that stripline is harder to make. The entry now says that."
  }, {
    "k": "G:Power density",
    "c": "G",
    "s": "T",
    "t": "Power density",
    "st": "ok",
    "a": "Course deck: TMA 155, TMA 139, TMA 166 · Textbook: TOM 421, TOM 445, TOM 449"
  }, {
    "k": "G:Refraction",
    "c": "G",
    "s": "T",
    "t": "Refraction",
    "st": "ok",
    "a": "Course deck: TMA 69, TMB 267, TMA 225 · Textbook: FRZ 744, FRZ 754, TOM 423"
  }, {
    "k": "G:Diffraction",
    "c": "G",
    "s": "T",
    "t": "Diffraction",
    "st": "ok",
    "a": "Course deck: TMA 72, TMB 270, TMA 70 · Textbook: FRZ 555, TOM 429, TOM 423"
  }, {
    "k": "G:Balun",
    "c": "G",
    "s": "T",
    "t": "Balun",
    "st": "ok",
    "a": "Course deck: TMA 12, TMB 20, TMB 18 · Textbook: FRZ 551, FRZ 300, FRZ 299"
  }, {
    "k": "G:Marconi antenna",
    "c": "G",
    "s": "T",
    "t": "Marconi antenna",
    "st": "ok",
    "a": "Course deck: TMA 126, TMB 197 · Textbook: TOM 456, TOM 442, TOM 458"
  }, {
    "k": "C:P-01",
    "c": "C",
    "s": "P",
    "t": "P-01 · Introduction to communication systems",
    "st": "ok",
    "a": "Cited pages: POC 2-20 (in range) · Key terms on those pages: 3 of 3 · Outcome words found: 13 of 13"
  }, {
    "k": "C:P-02",
    "c": "C",
    "s": "P",
    "t": "P-02 · Introduction to communication systems",
    "st": "ok",
    "a": "Cited pages: POC 21-52 (in range) · Key terms on those pages: 5 of 5 · Outcome words found: 9 of 10"
  }, {
    "k": "C:P-03",
    "c": "C",
    "s": "P",
    "t": "P-03 · Oscillators",
    "st": "ok",
    "a": "Cited pages: POC 55-74 (in range) · Key terms on those pages: 4 of 5 · Not on the cited pages: Local oscillator (LO) → POC 221, TOM 154, FRZ 313 · Outcome words found: 11 of 13"
  }, {
    "k": "C:P-04",
    "c": "C",
    "s": "P",
    "t": "P-04 · Noise analysis",
    "st": "ok",
    "a": "Cited pages: POC 76-99 (in range) · Key terms on those pages: 1 of 2 · Not on the cited pages: Decibel (dB) → POC 43, MCT 90, TMA 141 · Outcome words found: 6 of 6"
  }, {
    "k": "C:P-05",
    "c": "C",
    "s": "P",
    "t": "P-05 · Noise analysis",
    "st": "ok",
    "a": "Cited pages: POC 100-113 (in range) · Key terms on those pages: 4 of 4 (Friis formula under different wording) · Outcome words found: 7 of 7"
  }, {
    "k": "C:P-06",
    "c": "C",
    "s": "P",
    "t": "P-06 · Amplitude modulation",
    "st": "ok",
    "a": "Cited pages: POC 156-193 (in range) · Key terms on those pages: 6 of 6 · Outcome words found: 8 of 9"
  }, {
    "k": "C:P-07",
    "c": "C",
    "s": "P",
    "t": "P-07 · AM modulator and demodulator circuits",
    "st": "ok",
    "a": "Cited pages: POC 116-154 (in range) · Key terms on those pages: 3 of 3 (Envelope detector, Amplitude modulation (AM) under different wording) · Outcome words found: 4 of 6",
    "nt": "The deck calls the diode envelope detector simply a 'detector' (POC 136 to 138). Diagonal clipping is in the textbook (TOM 180 to 188) and is not in the deck."
  }, {
    "k": "C:P-08",
    "c": "C",
    "s": "P",
    "t": "P-08 · Single-sideband communications",
    "st": "ok",
    "a": "Cited pages: POC 195-221 (in range) · Key terms on those pages: 4 of 4 · Outcome words found: 4 of 4"
  }, {
    "k": "C:P-09",
    "c": "C",
    "s": "P",
    "t": "P-09 · Frequency modulation",
    "st": "ok",
    "a": "Cited pages: POC 223-286 (in range) · Key terms on those pages: 8 of 8 (Pre-emphasis under different wording) · Outcome words found: 11 of 11"
  }, {
    "k": "C:P-10",
    "c": "C",
    "s": "P",
    "t": "P-10 · FM modulator and demodulator circuits",
    "st": "ok",
    "a": "Cited pages: POC 288-334 (in range) · Key terms on those pages: 4 of 4 (Varactor diode, Frequency discriminator under different wording) · Outcome words found: 7 of 7"
  }, {
    "k": "C:P-11",
    "c": "C",
    "s": "P",
    "t": "P-11 · Radio receivers",
    "st": "ok",
    "a": "Cited pages: POC 336-345 (in range) · Key terms on those pages: 7 of 8 · Not on the cited pages: Mixer → POC 220, TOM 167, FRZ 314 · Outcome words found: 6 of 6"
  }, {
    "k": "C:M-01",
    "c": "C",
    "s": "M",
    "t": "M-01 · Digital communication systems",
    "st": "ok",
    "a": "Cited pages: MCT 2-29 (in range) · Key terms on those pages: 2 of 3 · Not on the cited pages: Forward error correction (FEC) → MCT 349, TOM 575, FRZ 579 · Outcome words found: 10 of 10"
  }, {
    "k": "C:M-02",
    "c": "C",
    "s": "M",
    "t": "M-02 · Pulse modulation",
    "st": "ok",
    "a": "Cited pages: MCT 31-69 (in range) · Key terms on those pages: 3 of 4 (Nyquist rate under different wording) · Not on the cited pages: Aliasing → TOM 647, FRZ 219 · Outcome words found: 3 of 4"
  }, {
    "k": "C:M-03",
    "c": "C",
    "s": "M",
    "t": "M-03 · Pulse-code modulation",
    "st": "ok",
    "a": "Cited pages: MCT 70-99 (in range) · Key terms on those pages: 5 of 5 · Outcome words found: 7 of 7"
  }, {
    "k": "C:M-04",
    "c": "C",
    "s": "M",
    "t": "M-04 · Delta modulation and DPCM",
    "st": "ok",
    "a": "Cited pages: MCT 100-121 (in range) · Key terms on those pages: 3 of 3 · Outcome words found: 4 of 4"
  }, {
    "k": "C:M-05",
    "c": "C",
    "s": "M",
    "t": "M-05 · ASK and FSK",
    "st": "ok",
    "a": "Cited pages: MCT 123-155 (in range) · Key terms on those pages: 4 of 5 · Not on the cited pages: Symbol → POC 39, MCT 8, DC 138 · Outcome words found: 5 of 5"
  }, {
    "k": "C:M-06",
    "c": "C",
    "s": "M",
    "t": "M-06 · Phase-shift keying",
    "st": "ok",
    "a": "Cited pages: MCT 156-200 (in range) · Key terms on those pages: 6 of 6 · Outcome words found: 4 of 4"
  }, {
    "k": "C:M-07",
    "c": "C",
    "s": "M",
    "t": "M-07 · Quadrature amplitude modulation",
    "st": "part",
    "a": "Cited pages: MCT 201-219 (in range) · Key terms on those pages: 2 of 3 · Not on the cited pages: Spectral efficiency → MCT 405, FRZ 416 · Outcome words found: 2 of 3",
    "nt": "The ECE 313 QAM slides (MCT 201 to 219) do not compare spectral efficiency with PSK. The comparison is in TOM 545 to 553 (bandwidth efficiency). A reviewer should confirm that the course teaches it and, if not, soften the outcome."
  }, {
    "k": "C:M-08",
    "c": "C",
    "s": "M",
    "t": "M-08 · Noise effects on digital signals",
    "st": "part",
    "a": "Cited pages: MCT 203-205 (in range) · Key terms on those pages: 2 of 3 (Bit error rate (BER) under different wording) · Not on the cited pages: Eb/N0 → FRZ 418 · Outcome words found: 1 of 1",
    "nt": "The ECE 313 deck has one slide on noise effects (MCT 204). The Eb/N0 to BER relation this outcome asks for comes from the textbooks (FRZ 417 to 418, TOM 551). A reviewer should confirm that the course goes that far."
  }, {
    "k": "C:M-09",
    "c": "C",
    "s": "M",
    "t": "M-09 · Line coding",
    "st": "ok",
    "a": "Cited pages: MCT 220-240 (in range) · Key terms on those pages: 2 of 3 · Not on the cited pages: Baseband signal → POC 17, TOM 718, FRZ 24 · Outcome words found: 6 of 8"
  }, {
    "k": "C:M-10",
    "c": "C",
    "s": "M",
    "t": "M-10 · Information theory",
    "st": "ok",
    "a": "Cited pages: MCT 241-270 (in range) · Key terms on those pages: 5 of 5 (Shannon limit, Information capacity, Nyquist rate under different wording) · Outcome words found: 8 of 8",
    "nt": "Shannon and information capacity are taught in the ECE 222 deck (POC 39 to 42) as well as ECE 313; Nyquist appears on MCT 262."
  }, {
    "k": "C:M-11",
    "c": "C",
    "s": "M",
    "t": "M-11 · Source coding and compression",
    "st": "ok",
    "a": "Cited pages: MCT 271-301 (in range) · Key terms on those pages: 1 of 2 · Not on the cited pages: Entropy → MCT 242 · Outcome words found: 5 of 6"
  }, {
    "k": "C:M-12",
    "c": "C",
    "s": "M",
    "t": "M-12 · Error detection",
    "st": "ok",
    "a": "Cited pages: MCT 302-347 (in range) · Key terms on those pages: 5 of 5 · Outcome words found: 5 of 5"
  }, {
    "k": "C:M-13",
    "c": "C",
    "s": "M",
    "t": "M-13 · Error correction",
    "st": "ok",
    "a": "Cited pages: MCT 348-367 (in range) · Key terms on those pages: 4 of 5 (Hamming distance under different wording) · Not on the cited pages: Code rate → FRZ 420 · Outcome words found: 3 of 3"
  }, {
    "k": "C:M-14",
    "c": "C",
    "s": "M",
    "t": "M-14 · Multiplexing",
    "st": "ok",
    "a": "Cited pages: MCT 368-397; DC 283-294 (in range) · Key terms on those pages: 4 of 4 · Outcome words found: 1 of 2",
    "fx": "Added the ECE 321 deck pages 283 to 294 to its references. The ECE 313 pages cited before cover FDM, WDM and TDM, but the T1 and E1 carriers it lists are taught in the ECE 321 deck."
  }, {
    "k": "C:M-15",
    "c": "C",
    "s": "M",
    "t": "M-15 · Multiple access",
    "st": "ok",
    "a": "Cited pages: MCT 398-425 (in range) · Key terms on those pages: 5 of 5 (Spread spectrum under different wording) · Outcome words found: 5 of 6"
  }, {
    "k": "C:D-01",
    "c": "C",
    "s": "D",
    "t": "D-01 · Foundations of data communication",
    "st": "ok",
    "a": "Cited pages: DC 3-32 (in range) · Key terms on those pages: 1 of 1 · Outcome words found: 12 of 13"
  }, {
    "k": "C:D-02",
    "c": "C",
    "s": "D",
    "t": "D-02 · Protocol architectures",
    "st": "ok",
    "a": "Cited pages: DC 34-65 (in range) · Key terms on those pages: 6 of 6 · Outcome words found: 2 of 2"
  }, {
    "k": "C:D-03",
    "c": "C",
    "s": "D",
    "t": "D-03 · Transmission modes",
    "st": "ok",
    "a": "Cited pages: DC 66-87 (in range) · Key terms on those pages: 2 of 2 · Outcome words found: 10 of 11"
  }, {
    "k": "C:D-04",
    "c": "C",
    "s": "D",
    "t": "D-04 · Networks, topologies and switching",
    "st": "ok",
    "a": "Cited pages: DC 88-122 (in range) · Key terms on those pages: 4 of 4 · Outcome words found: 8 of 8"
  }, {
    "k": "C:D-05",
    "c": "C",
    "s": "D",
    "t": "D-05 · Data codes",
    "st": "ok",
    "a": "Cited pages: DC 123-157 (in range) · Key terms on those pages: 2 of 2 (Unicode and UTF-8 under different wording) · Outcome words found: 6 of 6"
  }, {
    "k": "C:D-06",
    "c": "C",
    "s": "D",
    "t": "D-06 · Network components",
    "st": "ok",
    "a": "Cited pages: DC 158-194 (in range) · Key terms on those pages: 3 of 4 · Not on the cited pages: MAC address → DC 342, FRZ 462 · Outcome words found: 5 of 5"
  }, {
    "k": "C:D-07",
    "c": "C",
    "s": "D",
    "t": "D-07 · Physical-layer interfaces",
    "st": "ok",
    "a": "Cited pages: DC 195-234 (in range) · Key terms on those pages: 1 of 2 · Not on the cited pages: Asynchronous transmission → DC 80, TOM 579, FRZ 395 · Outcome words found: 3 of 5"
  }, {
    "k": "C:D-08",
    "c": "C",
    "s": "D",
    "t": "D-08 · Modems and access technologies",
    "st": "ok",
    "a": "Cited pages: DC 235-264 (in range) · Key terms on those pages: 1 of 1 · Outcome words found: 4 of 4"
  }, {
    "k": "C:D-09",
    "c": "C",
    "s": "D",
    "t": "D-09 · Multiplexing and carrier systems",
    "st": "ok",
    "a": "Cited pages: DC 265-296 (in range) · Key terms on those pages: 4 of 4 · Outcome words found: 4 of 4"
  }, {
    "k": "C:D-10",
    "c": "C",
    "s": "D",
    "t": "D-10 · LAN technologies",
    "st": "ok",
    "a": "Cited pages: DC 297-327 (in range) · Key terms on those pages: 3 of 4 · Not on the cited pages: CSMA/CD → TOM 638, FRZ 471 · Outcome words found: 6 of 6"
  }, {
    "k": "C:D-11",
    "c": "C",
    "s": "D",
    "t": "D-11 · Data link layer",
    "st": "ok",
    "a": "Cited pages: DC 328-353 (in range) · Key terms on those pages: 5 of 5 · Outcome words found: 4 of 4"
  }, {
    "k": "C:D-12",
    "c": "C",
    "s": "D",
    "t": "D-12 · Network segmentation and VLANs",
    "st": "ok",
    "a": "Cited pages: DC 354-388 (in range) · Key terms on those pages: 3 of 3 · Outcome words found: 5 of 6"
  }, {
    "k": "C:D-13",
    "c": "C",
    "s": "D",
    "t": "D-13 · Network layer and IPv4",
    "st": "ok",
    "a": "Cited pages: DC 389-417 (in range) · Key terms on those pages: 4 of 5 · Not on the cited pages: Default gateway → not found · Outcome words found: 5 of 5"
  }, {
    "k": "C:D-14",
    "c": "C",
    "s": "D",
    "t": "D-14 · Subnetting and IPv6",
    "st": "ok",
    "a": "Cited pages: DC 418-438 (in range) · Key terms on those pages: 3 of 3 · Outcome words found: 3 of 3"
  }, {
    "k": "C:D-15",
    "c": "C",
    "s": "D",
    "t": "D-15 · Transport layer",
    "st": "ok",
    "a": "Cited pages: DC 439-476 (in range) · Key terms on those pages: 7 of 7 · Outcome words found: 4 of 5"
  }, {
    "k": "C:D-16",
    "c": "C",
    "s": "D",
    "t": "D-16 · Application layer and WAN services",
    "st": "ok",
    "a": "Cited pages: DC 477-513 (in range) · Key terms on those pages: 3 of 3 · Outcome words found: 4 of 4"
  }, {
    "k": "C:D-17",
    "c": "C",
    "s": "D",
    "t": "D-17 · Network security and cryptography",
    "st": "ok",
    "a": "Cited pages: DC 514-558 (in range) · Key terms on those pages: 2 of 2 · Outcome words found: 10 of 10"
  }, {
    "k": "C:T-01",
    "c": "C",
    "s": "T",
    "t": "T-01 · Metallic transmission lines",
    "st": "ok",
    "a": "Cited pages: TMB 2-81; TMA 6-40 (in range) · Key terms on those pages: 3 of 3 · Outcome words found: 8 of 8"
  }, {
    "k": "C:T-02",
    "c": "C",
    "s": "T",
    "t": "T-02 · Reflections and standing waves",
    "st": "ok",
    "a": "Cited pages: TMB 82-96; TMA 41-49 (in range) · Key terms on those pages: 4 of 5 · Not on the cited pages: Return loss → FRZ 498 · Outcome words found: 6 of 6"
  }, {
    "k": "C:T-03",
    "c": "C",
    "s": "T",
    "t": "T-03 · Impedance matching",
    "st": "ok",
    "a": "Cited pages: TMB 97-118; TMA 50-56 (in range) · Key terms on those pages: 3 of 3 (Quarter-wave transformer under different wording) · Outcome words found: 3 of 3"
  }, {
    "k": "C:T-04",
    "c": "C",
    "s": "T",
    "t": "T-04 · TDR, microstrip and stripline",
    "st": "ok",
    "a": "Cited pages: TMB 119-129; TMA 57-60 (in range) · Key terms on those pages: 4 of 4 · Outcome words found: 5 of 6"
  }, {
    "k": "C:T-05",
    "c": "C",
    "s": "T",
    "t": "T-05 · Electromagnetic waves",
    "st": "ok",
    "a": "Cited pages: TMA 182-222 (in range) · Key terms on those pages: 3 of 3 · Outcome words found: 8 of 8"
  }, {
    "k": "C:T-06",
    "c": "C",
    "s": "T",
    "t": "T-06 · Optical properties of radio waves",
    "st": "ok",
    "a": "Cited pages: TMB 261-271; TMA 223-248 (in range) · Key terms on those pages: 3 of 4 · Not on the cited pages: Multipath → POC 387, TMA 102, TMB 300 · Outcome words found: 4 of 4"
  }, {
    "k": "C:T-07",
    "c": "C",
    "s": "T",
    "t": "T-07 · Terrestrial propagation",
    "st": "ok",
    "a": "Cited pages: TMB 272-293; TMA 249-283 (in range) · Key terms on those pages: 8 of 8 (Skywave under different wording) · Outcome words found: 5 of 5"
  }, {
    "k": "C:T-08",
    "c": "C",
    "s": "T",
    "t": "T-08 · Path loss and link reliability",
    "st": "ok",
    "a": "Cited pages: TMB 294-310; TMA 284-292 (in range) · Key terms on those pages: 4 of 5 · Not on the cited pages: Effective isotropic radiated power (EIRP) → TMA 160, TOM 789, FRZ 835 · Outcome words found: 4 of 5"
  }, {
    "k": "C:T-09",
    "c": "C",
    "s": "T",
    "t": "T-09 · Antenna fundamentals",
    "st": "ok",
    "a": "Cited pages: TMB 131-159; TMA 114-153 (in range) · Key terms on those pages: 3 of 4 · Not on the cited pages: Isotropic radiator → POC 382, TMA 97, TMB 187 · Outcome words found: 9 of 9"
  }, {
    "k": "C:T-10",
    "c": "C",
    "s": "T",
    "t": "T-10 · Antenna gain and directivity",
    "st": "ok",
    "a": "Cited pages: TMB 216-222; TMA 155-181 (in range) · Key terms on those pages: 5 of 5 · Outcome words found: 8 of 8"
  }, {
    "k": "C:T-11",
    "c": "C",
    "s": "T",
    "t": "T-11 · Antenna types and arrays",
    "st": "ok",
    "a": "Cited pages: TMB 160-258 (in range) · Key terms on those pages: 5 of 6 (Yagi-Uda antenna under different wording) · Not on the cited pages: Parabolic reflector antenna → FRZ 648 · Outcome words found: 8 of 9"
  }, {
    "k": "L:P1",
    "c": "L",
    "s": "P",
    "t": "P1 · Block diagram of a communication system",
    "st": "ok",
    "a": "5 notes plus a worked reading · Figures found in the course deck or textbooks: 2 of 2 · Supports P-01"
  }, {
    "k": "L:P2",
    "c": "L",
    "s": "P",
    "t": "P2 · AM: modulation index, sidebands, power",
    "st": "ok",
    "a": "6 notes plus a worked reading · Figures found in the course deck or textbooks: 4 of 4 · Supports P-06"
  }, {
    "k": "L:P3",
    "c": "L",
    "s": "P",
    "t": "P3 · FM: deviation, Carson's rule, Bessel sidebands",
    "st": "ok",
    "a": "5 notes plus a worked reading · Figures found in the course deck or textbooks: 3 of 3 · Supports P-09"
  }, {
    "k": "L:P4",
    "c": "L",
    "s": "P",
    "t": "P4 · Superheterodyne receivers: IF, image frequency, IRR",
    "st": "ok",
    "a": "5 notes plus a worked reading · Figures found in the course deck or textbooks: 2 of 2 · Supports P-11"
  }, {
    "k": "L:P5",
    "c": "L",
    "s": "P",
    "t": "P5 · Noise: kTB, noise figure, Friis",
    "st": "ok",
    "a": "5 notes plus a worked reading · Figures found in the course deck or textbooks: 1 of 1 · Supports P-04, P-05"
  }, {
    "k": "L:M1",
    "c": "L",
    "s": "M",
    "t": "M1 · Sampling and Nyquist",
    "st": "ok",
    "a": "4 notes plus a worked reading · Figures found in the course deck or textbooks: 4 of 4 · Supports M-02, M-03"
  }, {
    "k": "L:M2",
    "c": "L",
    "s": "M",
    "t": "M2 · PSK and QAM constellations",
    "st": "ok",
    "a": "4 notes plus a worked reading · Figures found in the course deck or textbooks: 1 of 1 · Supports M-06, M-07"
  }, {
    "k": "L:M3",
    "c": "L",
    "s": "M",
    "t": "M3 · Bit error rate and Eb/N0",
    "st": "ok",
    "a": "4 notes plus a worked reading · Figures found in the course deck or textbooks: 1 of 1 · Supports M-08"
  }, {
    "k": "L:M4",
    "c": "L",
    "s": "M",
    "t": "M4 · Shannon capacity",
    "st": "ok",
    "a": "4 notes plus a worked reading · Figures found in the course deck or textbooks: 2 of 2 · Supports M-10"
  }, {
    "k": "L:M5",
    "c": "L",
    "s": "M",
    "t": "M5 · Error-control coding: Hamming and FEC",
    "st": "ok",
    "a": "4 notes plus a worked reading · Figures found in the course deck or textbooks: 0 of 0 · Supports M-13"
  }, {
    "k": "L:M6",
    "c": "L",
    "s": "M",
    "t": "M6 · Multiplexing: FDM, TDM, T1 and E1",
    "st": "ok",
    "a": "4 notes plus a worked reading · Figures found in the course deck or textbooks: 6 of 6 · Supports M-14, D-09"
  }, {
    "k": "L:D1",
    "c": "L",
    "s": "D",
    "t": "D1 · The OSI model",
    "st": "ok",
    "a": "4 notes plus a worked reading · Figures found in the course deck or textbooks: 0 of 0 · Supports D-02"
  }, {
    "k": "L:D2",
    "c": "L",
    "s": "D",
    "t": "D2 · Transport layer: flow control and error recovery",
    "st": "ok",
    "a": "4 notes plus a worked reading · Figures found in the course deck or textbooks: 0 of 0 · Supports D-15"
  }, {
    "k": "L:D3",
    "c": "L",
    "s": "D",
    "t": "D3 · Error detection: parity, LRC and CRC",
    "st": "ok",
    "a": "4 notes plus a worked reading · Figures found in the course deck or textbooks: 0 of 0 · Supports M-12, D-11"
  }, {
    "k": "L:D4",
    "c": "L",
    "s": "D",
    "t": "D4 · LANs and Ethernet",
    "st": "ok",
    "a": "4 notes plus a worked reading · Figures found in the course deck or textbooks: 0 of 0 · Supports D-06, D-10, D-11"
  }, {
    "k": "L:D5",
    "c": "L",
    "s": "D",
    "t": "D5 · IP addressing and routing",
    "st": "ok",
    "a": "4 notes plus a worked reading · Figures found in the course deck or textbooks: 2 of 2 · Supports D-13, D-14"
  }, {
    "k": "L:T1",
    "c": "L",
    "s": "T",
    "t": "T1 · Transmission lines, Z0 and VSWR",
    "st": "ok",
    "a": "5 notes plus a worked reading · Figures found in the course deck or textbooks: 2 of 2 · Supports T-02, T-03"
  }, {
    "k": "L:T2",
    "c": "L",
    "s": "T",
    "t": "T2 · Radio wave propagation",
    "st": "ok",
    "a": "4 notes plus a worked reading · Figures found in the course deck or textbooks: 0 of 1 (not found: 4.12) · Supports T-07",
    "nt": "The one figure not found, 4.12, is √17; TOM 434 prints the rounded 4 for the same radio-horizon relation."
  }, {
    "k": "L:T3",
    "c": "L",
    "s": "T",
    "t": "T3 · Antenna fundamentals",
    "st": "ok",
    "a": "4 notes plus a worked reading · Figures found in the course deck or textbooks: 3 of 3 · Supports T-09, T-10, T-11"
  }, {
    "k": "L:T4",
    "c": "L",
    "s": "T",
    "t": "T4 · Microwave links and the link budget",
    "st": "ok",
    "a": "4 notes plus a worked reading · Figures found in the course deck or textbooks: 1 of 2 (not found: 32.44) · Supports T-08",
    "nt": "The one figure not found, 32.44, is the exact value of the path-loss constant; TOM 760 prints 32.4."
  }, {
    "k": "F:F1",
    "c": "F",
    "s": "P",
    "t": "F1 · AM bandwidth",
    "st": "ok",
    "a": "Formula-sheet page 13, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F2",
    "c": "F",
    "s": "P",
    "t": "F2 · Carrier and modulating signals",
    "st": "ok",
    "a": "Formula-sheet page 13, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F3",
    "c": "F",
    "s": "P",
    "t": "F3 · AM wave",
    "st": "ok",
    "a": "Formula-sheet page 13, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up",
    "fx": "The sheet prints A = E_c + e_c. The envelope is the carrier amplitude plus the modulating signal, e_m, as the sheet's own next line shows. The app uses e_m."
  }, {
    "k": "F:F4",
    "c": "F",
    "s": "P",
    "t": "F4 · Modulation index",
    "st": "ok",
    "a": "Formula-sheet page 13, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F5",
    "c": "F",
    "s": "P",
    "t": "F5 · Percent and effective modulation",
    "st": "ok",
    "a": "Formula-sheet page 13, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · Constants found in the decks or textbooks: 1 of 1"
  }, {
    "k": "F:F6",
    "c": "F",
    "s": "P",
    "t": "F6 · Carrier power",
    "st": "ok",
    "a": "Formula-sheet page 15, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F7",
    "c": "F",
    "s": "P",
    "t": "F7 · Sideband powers",
    "st": "ok",
    "a": "Formula-sheet page 15, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F8",
    "c": "F",
    "s": "P",
    "t": "F8 · Total transmitted power",
    "st": "ok",
    "a": "Formula-sheet page 15, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F9",
    "c": "F",
    "s": "P",
    "t": "F9 · Transmitted current and voltage",
    "st": "ok",
    "a": "Formula-sheet page 15, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F10",
    "c": "F",
    "s": "P",
    "t": "F10 · Power savings",
    "st": "ok",
    "a": "Formula-sheet page 15, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F11",
    "c": "F",
    "s": "P",
    "t": "F11 · DSBSC current and voltage",
    "st": "ok",
    "a": "Formula-sheet page 14, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F12",
    "c": "F",
    "s": "P",
    "t": "F12 · DSBSC power",
    "st": "ok",
    "a": "Formula-sheet page 14, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F13",
    "c": "F",
    "s": "P",
    "t": "F13 · SSBSC current and voltage",
    "st": "ok",
    "a": "Formula-sheet page 14, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F14",
    "c": "F",
    "s": "P",
    "t": "F14 · SSBSC power",
    "st": "ok",
    "a": "Formula-sheet page 14, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F15",
    "c": "F",
    "s": "P",
    "t": "F15 · Quality factor, resonance and bandwidth",
    "st": "ok",
    "a": "Formula-sheet page 14, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F16",
    "c": "F",
    "s": "P",
    "t": "F16 · Shape factor",
    "st": "ok",
    "a": "Formula-sheet page 14, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F17",
    "c": "F",
    "s": "P",
    "t": "F17 · Image frequency",
    "st": "ok",
    "a": "Formula-sheet page 14, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F18",
    "c": "F",
    "s": "P",
    "t": "F18 · Image-frequency rejection ratio",
    "st": "ok",
    "a": "Formula-sheet page 14, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F19",
    "c": "F",
    "s": "P",
    "t": "F19 · FM wave and signal angle",
    "st": "ok",
    "a": "Formula-sheet page 16, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F20",
    "c": "F",
    "s": "P",
    "t": "F20 · FM modulation index and deviation",
    "st": "ok",
    "a": "Formula-sheet page 16, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F21",
    "c": "F",
    "s": "P",
    "t": "F21 · FM percent modulation",
    "st": "ok",
    "a": "Formula-sheet page 16, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · Constants found in the decks or textbooks: 1 of 1"
  }, {
    "k": "F:F22",
    "c": "F",
    "s": "P",
    "t": "F22 · FM bandwidth",
    "st": "ok",
    "a": "Formula-sheet page 16, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F23",
    "c": "F",
    "s": "P",
    "t": "F23 · PM deviation and modulation index",
    "st": "ok",
    "a": "Formula-sheet page 16, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F24",
    "c": "F",
    "s": "P",
    "t": "F24 · Direct-conversion receiver",
    "st": "ok",
    "a": "Formula-sheet page 17, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F25",
    "c": "F",
    "s": "P",
    "t": "F25 · Receiver dynamic range",
    "st": "ok",
    "a": "Formula-sheet page 17, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F26",
    "c": "F",
    "s": "P",
    "t": "F26 · Thermal noise power",
    "st": "ok",
    "a": "Formula-sheet page 17, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · Constants found in the decks or textbooks: 1 of 1"
  }, {
    "k": "F:F27",
    "c": "F",
    "s": "P",
    "t": "F27 · Thermal noise voltage",
    "st": "ok",
    "a": "Formula-sheet page 17, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F28",
    "c": "F",
    "s": "P",
    "t": "F28 · Noise voltage of several sources",
    "st": "ok",
    "a": "Formula-sheet page 17, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F29",
    "c": "F",
    "s": "P",
    "t": "F29 · Shot noise current",
    "st": "ok",
    "a": "Formula-sheet page 17, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F30",
    "c": "F",
    "s": "P",
    "t": "F30 · Signal-to-noise ratio",
    "st": "ok",
    "a": "Formula-sheet page 17, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F31",
    "c": "F",
    "s": "P",
    "t": "F31 · Harmonic distortion",
    "st": "ok",
    "a": "Formula-sheet page 17, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F32",
    "c": "F",
    "s": "P",
    "t": "F32 · Noise factor and noise figure",
    "st": "ok",
    "a": "Formula-sheet page 18, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F33",
    "c": "F",
    "s": "P",
    "t": "F33 · Equivalent noise temperature",
    "st": "ok",
    "a": "Formula-sheet page 18, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up",
    "nt": "Also matches the ECE Handbook (EST) page 60, which writes it with the 290 K reference temperature."
  }, {
    "k": "F:F34",
    "c": "F",
    "s": "P",
    "t": "F34 · SINAD",
    "st": "ok",
    "a": "Formula-sheet page 18, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F35",
    "c": "F",
    "s": "P",
    "t": "F35 · Total gain",
    "st": "ok",
    "a": "Formula-sheet page 18, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F36",
    "c": "F",
    "s": "P",
    "t": "F36 · Friis noise factor",
    "st": "ok",
    "a": "Formula-sheet page 18, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up",
    "nt": "Also matches the ECE Handbook (EST) page 61 (Friis' formula for the overall noise factor)."
  }, {
    "k": "F:F37",
    "c": "F",
    "s": "P",
    "t": "F37 · Equivalent noise temperature of a cascade",
    "st": "ok",
    "a": "Formula-sheet page 18, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F38",
    "c": "F",
    "s": "P",
    "t": "F38 · Equivalent noise resistance of a cascade",
    "st": "ok",
    "a": "Formula-sheet page 18, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F39",
    "c": "F",
    "s": "P",
    "t": "F39 · Noise level relationships",
    "st": "ok",
    "a": "Formula-sheet page 18, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F40",
    "c": "F",
    "s": "M",
    "t": "F40 · Hartley's law",
    "st": "ok",
    "a": "Formula-sheet page 19, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up",
    "nt": "Also matches the ECE Handbook (EST) page 52 (Hartley's law, C = 2B log2 n)."
  }, {
    "k": "F:F41",
    "c": "F",
    "s": "M",
    "t": "F41 · Shannon limit for information capacity",
    "st": "ok",
    "a": "Formula-sheet page 19, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up",
    "nt": "Also matches the ECE Handbook (EST) page 53 (Shannon-Hartley)."
  }, {
    "k": "F:F42",
    "c": "F",
    "s": "M",
    "t": "F42 · M-ary encoding and multilevel capacity",
    "st": "ok",
    "a": "Formula-sheet page 19, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F43",
    "c": "F",
    "s": "M",
    "t": "F43 · Baud rate",
    "st": "ok",
    "a": "Formula-sheet page 19, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F44",
    "c": "F",
    "s": "M",
    "t": "F44 · ASK",
    "st": "ok",
    "a": "Formula-sheet page 19, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F45",
    "c": "F",
    "s": "M",
    "t": "F45 · FSK",
    "st": "ok",
    "a": "Formula-sheet page 19, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F46",
    "c": "F",
    "s": "M",
    "t": "F46 · BPSK",
    "st": "ok",
    "a": "Formula-sheet page 19, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F47",
    "c": "F",
    "s": "M",
    "t": "F47 · QPSK",
    "st": "ok",
    "a": "Formula-sheet page 19, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F48",
    "c": "F",
    "s": "M",
    "t": "F48 · 2^{N} PSK and 2^{N}-QAM",
    "st": "ok",
    "a": "Formula-sheet page 20, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F49",
    "c": "F",
    "s": "M",
    "t": "F49 · Nyquist sampling theorem",
    "st": "ok",
    "a": "Formula-sheet page 20, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F50",
    "c": "F",
    "s": "M",
    "t": "F50 · PCM dynamic range",
    "st": "ok",
    "a": "Formula-sheet page 20, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F51",
    "c": "F",
    "s": "M",
    "t": "F51 · Number of PCM bits",
    "st": "ok",
    "a": "Formula-sheet page 20, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F52",
    "c": "F",
    "s": "M",
    "t": "F52 · Coding efficiency",
    "st": "ok",
    "a": "Formula-sheet page 20, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · Constants found in the decks or textbooks: 1 of 1"
  }, {
    "k": "F:F53",
    "c": "F",
    "s": "M",
    "t": "F53 · Parity bit",
    "st": "ok",
    "a": "Formula-sheet page 21, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F54",
    "c": "F",
    "s": "M",
    "t": "F54 · Checksum",
    "st": "ok",
    "a": "Formula-sheet page 21, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F55",
    "c": "F",
    "s": "M",
    "t": "F55 · Cyclic redundancy check",
    "st": "ok",
    "a": "Formula-sheet page 21, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up",
    "fx": "The sheet prints G(x)/P(x) = Q(x) + R(x). Strictly the remainder is also divided by P(x), so the app writes R(x)/P(x)."
  }, {
    "k": "F:F56",
    "c": "F",
    "s": "M",
    "t": "F56 · Hamming code",
    "st": "ok",
    "a": "Formula-sheet page 22, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F57",
    "c": "F",
    "s": "M",
    "t": "F57 · FDM group carrier frequency",
    "st": "ok",
    "a": "Formula-sheet page 22, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · Constants found in the decks or textbooks: 1 of 1"
  }, {
    "k": "F:F58",
    "c": "F",
    "s": "M",
    "t": "F58 · DS-0 and T1 line rate",
    "st": "ok",
    "a": "Formula-sheet page 22, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · Constants found in the decks or textbooks: 2 of 2"
  }, {
    "k": "F:F59",
    "c": "F",
    "s": "D",
    "t": "F59 · Added-digit framing: sync time",
    "st": "ok",
    "a": "Formula-sheet page 30, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F60",
    "c": "F",
    "s": "D",
    "t": "F60 · Added-channel framing",
    "st": "ok",
    "a": "Formula-sheet page 30, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F61",
    "c": "F",
    "s": "D",
    "t": "F61 · Basic rate interface (BRI)",
    "st": "ok",
    "a": "Formula-sheet page 31, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F62",
    "c": "F",
    "s": "D",
    "t": "F62 · Primary rate interface (PRI)",
    "st": "ok",
    "a": "Formula-sheet page 32, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · Constants found in the decks or textbooks: 2 of 2"
  }, {
    "k": "F:F63",
    "c": "F",
    "s": "D",
    "t": "F63 · Full-mesh links",
    "st": "ok",
    "a": "Formula-sheet page 28, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F64",
    "c": "F",
    "s": "D",
    "t": "F64 · IP address space",
    "st": "ok",
    "a": "Formula-sheet page 33, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · Constants found in the decks or textbooks: 3 of 3"
  }, {
    "k": "F:F65",
    "c": "F",
    "s": "D",
    "t": "F65 · RSA",
    "st": "ok",
    "a": "Formula-sheet page 35, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F66",
    "c": "F",
    "s": "D",
    "t": "F66 · SHA-1 and DES sizes",
    "st": "ok",
    "a": "Formula-sheet page 35, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · Constants found in the decks or textbooks: 2 of 2"
  }, {
    "k": "F:F67",
    "c": "F",
    "s": "D",
    "t": "F67 · ATM cell",
    "st": "ok",
    "a": "Formula-sheet page 32, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F68",
    "c": "F",
    "s": "T",
    "t": "F68 · Balanced line impedance",
    "st": "ok",
    "a": "Formula-sheet page 1, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · Constants found in the decks or textbooks: 1 of 1"
  }, {
    "k": "F:F69",
    "c": "F",
    "s": "T",
    "t": "F69 · Unbalanced (coaxial) line impedance",
    "st": "ok",
    "a": "Formula-sheet page 1, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · Constants found in the decks or textbooks: 1 of 1"
  }, {
    "k": "F:F70",
    "c": "F",
    "s": "T",
    "t": "F70 · Characteristic impedance from primary constants",
    "st": "ok",
    "a": "Formula-sheet page 1, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F71",
    "c": "F",
    "s": "T",
    "t": "F71 · Propagation constant",
    "st": "ok",
    "a": "Formula-sheet page 1, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · Constants found in the decks or textbooks: 1 of 1"
  }, {
    "k": "F:F72",
    "c": "F",
    "s": "T",
    "t": "F72 · Velocity factor",
    "st": "ok",
    "a": "Formula-sheet page 2, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F73",
    "c": "F",
    "s": "T",
    "t": "F73 · Reflection coefficient",
    "st": "ok",
    "a": "Formula-sheet page 2, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F74",
    "c": "F",
    "s": "T",
    "t": "F74 · Standing wave ratio",
    "st": "ok",
    "a": "Formula-sheet page 2, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F75",
    "c": "F",
    "s": "T",
    "t": "F75 · |Γ| from measured standing waves",
    "st": "ok",
    "a": "Formula-sheet page 2, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F76",
    "c": "F",
    "s": "T",
    "t": "F76 · Return loss",
    "st": "ok",
    "a": "Formula-sheet page 2, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F77",
    "c": "F",
    "s": "T",
    "t": "F77 · Mismatch loss",
    "st": "ok",
    "a": "Formula-sheet page 2, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F78",
    "c": "F",
    "s": "T",
    "t": "F78 · Input impedance of a line",
    "st": "ok",
    "a": "Formula-sheet page 2, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F79",
    "c": "F",
    "s": "T",
    "t": "F79 · Line behavior with length",
    "st": "ok",
    "a": "Formula-sheet page 2, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F80",
    "c": "F",
    "s": "T",
    "t": "F80 · Quarter-wave transformer",
    "st": "ok",
    "a": "Formula-sheet page 3, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F81",
    "c": "F",
    "s": "T",
    "t": "F81 · Complex load: where to place the transformer",
    "st": "ok",
    "a": "Formula-sheet page 3, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F82",
    "c": "F",
    "s": "T",
    "t": "F82 · Series short-circuit stub",
    "st": "ok",
    "a": "Formula-sheet page 3, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F83",
    "c": "F",
    "s": "T",
    "t": "F83 · Series open-circuit stub",
    "st": "ok",
    "a": "Formula-sheet page 3, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F84",
    "c": "F",
    "s": "T",
    "t": "F84 · Shunt short-circuit stub",
    "st": "ok",
    "a": "Formula-sheet page 3, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F85",
    "c": "F",
    "s": "T",
    "t": "F85 · Shunt open-circuit stub",
    "st": "ok",
    "a": "Formula-sheet page 3, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F86",
    "c": "F",
    "s": "T",
    "t": "F86 · Microstrip impedance",
    "st": "ok",
    "a": "Formula-sheet page 4, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · Constants found in the decks or textbooks: 1 of 1"
  }, {
    "k": "F:F87",
    "c": "F",
    "s": "T",
    "t": "F87 · Stripline impedance",
    "st": "part",
    "a": "Formula-sheet page 4, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up",
    "nt": "FRZ 504 prints the same denominator as the sheet, 0.67πw(0.8 + t/h). The app uses the IPC-2141 form 0.67π(0.8w + t), as the formula's own note says. The two differ, so a reviewer should decide which form the course follows."
  }, {
    "k": "F:F88",
    "c": "F",
    "s": "T",
    "t": "F88 · Smith chart reading",
    "st": "ok",
    "a": "Formula-sheet page 4, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F89",
    "c": "F",
    "s": "T",
    "t": "F89 · Free-space characteristic impedance",
    "st": "ok",
    "a": "Formula-sheet page 5, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · Constants found in the decks or textbooks: 1 of 1"
  }, {
    "k": "F:F90",
    "c": "F",
    "s": "T",
    "t": "F90 · Power density",
    "st": "ok",
    "a": "Formula-sheet page 5, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · Constants found in the decks or textbooks: 1 of 1"
  }, {
    "k": "F:F91",
    "c": "F",
    "s": "T",
    "t": "F91 · Electric field intensity",
    "st": "ok",
    "a": "Formula-sheet page 5, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F92",
    "c": "F",
    "s": "T",
    "t": "F92 · Free-space path loss",
    "st": "ok",
    "a": "Formula-sheet page 6, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · Constants found in the decks or textbooks: 1 of 1"
  }, {
    "k": "F:F93",
    "c": "F",
    "s": "T",
    "t": "F93 · Fade margin",
    "st": "ok",
    "a": "Formula-sheet page 6, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F94",
    "c": "F",
    "s": "T",
    "t": "F94 · Critical frequency",
    "st": "ok",
    "a": "Formula-sheet page 6, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F95",
    "c": "F",
    "s": "T",
    "t": "F95 · Maximum usable and optimum working frequency",
    "st": "ok",
    "a": "Formula-sheet page 6, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · Constants found in the decks or textbooks: 1 of 1"
  }, {
    "k": "F:F96",
    "c": "F",
    "s": "T",
    "t": "F96 · Virtual height",
    "st": "ok",
    "a": "Formula-sheet page 6, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F97",
    "c": "F",
    "s": "T",
    "t": "F97 · Radio horizon",
    "st": "ok",
    "a": "Formula-sheet page 6, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F98",
    "c": "F",
    "s": "T",
    "t": "F98 · Earth bulge",
    "st": "ok",
    "a": "Formula-sheet page 9, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F99",
    "c": "F",
    "s": "T",
    "t": "F99 · Fresnel zone radius",
    "st": "ok",
    "a": "Formula-sheet page 9, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · Constants found in the decks or textbooks: 0 of 2 (not found: 17.3, 72.1)",
    "nt": "Compared with the formula-sheet image (page 9) and with the ECE Handbook (EST) pages 136 to 137: both print 17.3 (km) and 72.1 (mi), as the app does. Neither is printed in the supplied textbooks (the 17.333 on FRZ 529 is an antenna length). The two agree with each other: 17.3 is √300 rounded, and √300 × √1.609 × 3.281 = 72.1."
  }, {
    "k": "F:F100",
    "c": "F",
    "s": "T",
    "t": "F100 · K factor and effective earth radius",
    "st": "ok",
    "a": "Formula-sheet page 8, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · Constants found in the decks or textbooks: 0 of 2 (not found: 0.04665, 0.1057)",
    "nt": "Compared with the formula-sheet image (page 8) and with the ECE Handbook (EST) page 122: the constants 0.04665, 0.005577 and 0.1057 are printed in both exactly as in the app. They are not printed in the supplied textbooks."
  }, {
    "k": "F:F101",
    "c": "F",
    "s": "T",
    "t": "F101 · Antenna impedance and radiation resistance",
    "st": "ok",
    "a": "Formula-sheet page 6, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F102",
    "c": "F",
    "s": "T",
    "t": "F102 · Antenna efficiency",
    "st": "ok",
    "a": "Formula-sheet page 6, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · Constants found in the decks or textbooks: 1 of 1"
  }, {
    "k": "F:F103",
    "c": "F",
    "s": "T",
    "t": "F103 · Directive and power gain",
    "st": "ok",
    "a": "Formula-sheet page 7, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F104",
    "c": "F",
    "s": "T",
    "t": "F104 · EIRP",
    "st": "ok",
    "a": "Formula-sheet page 7, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F105",
    "c": "F",
    "s": "T",
    "t": "F105 · Capture area and capture power",
    "st": "ok",
    "a": "Formula-sheet page 7, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up",
    "fx": "The sheet's capture-area formula shows the symbol A_r in the numerator, but its symbol list defines G_r (receive antenna power gain). The app uses G_r."
  }, {
    "k": "F:F106",
    "c": "F",
    "s": "T",
    "t": "F106 · Half-wave dipole",
    "st": "ok",
    "a": "Formula-sheet page 7, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · Constants found in the decks or textbooks: 3 of 3"
  }, {
    "k": "F:F107",
    "c": "F",
    "s": "T",
    "t": "F107 · Quarter-wave monopole",
    "st": "ok",
    "a": "Formula-sheet page 7, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · Constants found in the decks or textbooks: 5 of 5"
  }, {
    "k": "F:F108",
    "c": "F",
    "s": "T",
    "t": "F108 · Yagi-Uda element lengths",
    "st": "ok",
    "a": "Formula-sheet page 7, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F109",
    "c": "F",
    "s": "T",
    "t": "F109 · Helical antenna",
    "st": "ok",
    "a": "Formula-sheet page 8, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F110",
    "c": "F",
    "s": "T",
    "t": "F110 · Parabolic reflector",
    "st": "ok",
    "a": "Formula-sheet page 8, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · Constants found in the decks or textbooks: 1 of 1"
  }, {
    "k": "F:F111",
    "c": "F",
    "s": "T",
    "t": "F111 · Horn antenna",
    "st": "ok",
    "a": "Formula-sheet page 8, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · Constants found in the decks or textbooks: 1 of 1"
  }, {
    "k": "F:F112",
    "c": "F",
    "s": "T",
    "t": "F112 · Patch antenna",
    "st": "ok",
    "a": "Formula-sheet page 8, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · Constants found in the decks or textbooks: 1 of 1"
  }, {
    "k": "F:F113",
    "c": "F",
    "s": "T",
    "t": "F113 · Cutoff wavelength (TE and TM modes)",
    "st": "ok",
    "a": "Formula-sheet page 10, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up",
    "nt": "Also matches the ECE Handbook (EST) pages 258 to 259, where the cutoff wavelength is written 2a/m and the cutoff frequency as 1.5 x 10^8 times the same square root."
  }, {
    "k": "F:F114",
    "c": "F",
    "s": "T",
    "t": "F114 · Guide wavelength",
    "st": "ok",
    "a": "Formula-sheet page 10, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F115",
    "c": "F",
    "s": "T",
    "t": "F115 · Group and phase velocity",
    "st": "ok",
    "a": "Formula-sheet page 10, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F116",
    "c": "F",
    "s": "T",
    "t": "F116 · Waveguide wave impedance",
    "st": "ok",
    "a": "Formula-sheet page 10, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up",
    "nt": "Also matches the ECE Handbook (EST) page 259 (the TE and TM wave impedances, 377 ohms over or times the square root)."
  }, {
    "k": "F:F117",
    "c": "F",
    "s": "T",
    "t": "F117 · Varactor diode capacitance",
    "st": "ok",
    "a": "Formula-sheet page 11, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F118",
    "c": "F",
    "s": "T",
    "t": "F118 · Snell's law and critical angle",
    "st": "ok",
    "a": "Formula-sheet page 12, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F119",
    "c": "F",
    "s": "T",
    "t": "F119 · Numerical aperture and acceptance angle",
    "st": "ok",
    "a": "Formula-sheet page 12, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }, {
    "k": "F:F120",
    "c": "F",
    "s": "T",
    "t": "F120 · Fiber link budget",
    "st": "ok",
    "a": "Formula-sheet page 12, compared with the page image by eye (the PDF is image-only, so it cannot be searched by machine) · No numeric constants to look up"
  }]
};
(_AUD$items = AUD.items).push.apply(_AUD$items, [{
  "k": "G:Waveguide cutoff frequency",
  "c": "G",
  "s": "T",
  "t": "Waveguide cutoff frequency",
  "st": "part",
  "a": "Not found in the course decks · Textbook: FRZ 622, FRZ 623, FRZ 603 · Figures printed in the sources: 1 of 1",
  "nt": "Frenzel gives fco = 300/(2a) MHz with a in metres (FRZ 622). The app also shows the same relation as 15/a GHz with a in centimetres."
}, {
  "k": "G:Dominant mode (TE10)",
  "c": "G",
  "s": "T",
  "t": "Dominant mode (TE10)",
  "st": "part",
  "a": "Not found in the course decks · Textbook: FRZ 625, FRZ 623",
  "nt": "Frenzel writes the dominant mode as TE0,1 (FRZ 625), numbering the sides the other way round. Most texts write TE10 with a as the wider side. The app uses TE10 and says so in the definition."
}, {
  "k": "G:Guide wavelength",
  "c": "G",
  "s": "T",
  "t": "Guide wavelength",
  "st": "gap",
  "a": "Not found in the course decks or the textbooks by the search patterns used.",
  "nt": "Not found in the supplied decks or textbooks. The formula is in the Formula Library (from the PADAYON ENGINEER sheet) and is a standard waveguide result. The ECE 322 deck 1 outline (TMA 115) lists waveguides, but its slides do not cover them."
}, {
  "k": "G:Phase velocity",
  "c": "G",
  "s": "T",
  "t": "Phase velocity",
  "st": "gap",
  "a": "Not found in the course decks or the textbooks by the search patterns used.",
  "nt": "Not found in the supplied decks or textbooks. The formula is in the Formula Library (from the PADAYON ENGINEER sheet) and is a standard waveguide result."
}, {
  "k": "G:Group velocity",
  "c": "G",
  "s": "T",
  "t": "Group velocity",
  "st": "gap",
  "a": "Not found in the course decks or the textbooks by the search patterns used.",
  "nt": "Not found in the supplied decks or textbooks. The formula is in the Formula Library (from the PADAYON ENGINEER sheet) and is a standard waveguide result."
}, {
  "k": "G:Probe and loop coupling",
  "c": "G",
  "s": "T",
  "t": "Probe and loop coupling",
  "st": "part",
  "a": "Not found in the course decks · Textbook: FRZ 621, FRZ 865, FRZ 630"
}, {
  "k": "G:Magic tee",
  "c": "G",
  "s": "T",
  "t": "Magic tee",
  "st": "part",
  "a": "Not found in the course decks · Textbook: FRZ 627, FRZ 939, FRZ 667"
}, {
  "k": "G:Directional coupler",
  "c": "G",
  "s": "T",
  "t": "Directional coupler",
  "st": "part",
  "a": "Not found in the course decks · Textbook: FRZ 629, FRZ 628, FRZ 287 · Figures printed in the sources: 1 of 1"
}, {
  "k": "G:Cavity resonator",
  "c": "G",
  "s": "T",
  "t": "Cavity resonator",
  "st": "part",
  "a": "Not found in the course decks · Textbook: FRZ 630, FRZ 608, FRZ 633 · Figures printed in the sources: 1 of 1"
}, {
  "k": "G:Antenna loading",
  "c": "G",
  "s": "T",
  "t": "Antenna loading",
  "st": "ok",
  "a": "Course deck: TMB 210, TMB 211, TMB 212 · Textbook: TOM 458, TOM 459, TOM 468, FRZ 539, FRZ 540, FRZ 714"
}, {
  "k": "G:Loop antenna",
  "c": "G",
  "s": "T",
  "t": "Loop antenna",
  "st": "part",
  "a": "Not found in the course decks · Textbook: TOM 466, TOM 467, TOM 485, FRZ 352, FRZ 654, FRZ 939 · Figures printed in the sources: 3 of 3"
}, {
  "k": "G:Helical antenna",
  "c": "G",
  "s": "T",
  "t": "Helical antenna",
  "st": "part",
  "a": "Not found in the course decks · Textbook: FRZ 648, FRZ 639, FRZ 640"
}, {
  "k": "G:Corner reflector antenna",
  "c": "G",
  "s": "T",
  "t": "Corner reflector antenna",
  "st": "part",
  "a": "Not found in the course decks · Textbook: FRZ 641, FRZ 640, FRZ 935 · Figures printed in the sources: 2 of 2"
}, {
  "k": "G:Horn antenna",
  "c": "G",
  "s": "T",
  "t": "Horn antenna",
  "st": "part",
  "a": "Not found in the course decks · Textbook: FRZ 641, FRZ 644, FRZ 643 · Figures printed in the sources: 3 of 3"
}, {
  "k": "G:Patch antenna",
  "c": "G",
  "s": "T",
  "t": "Patch antenna",
  "st": "part",
  "a": "Not found in the course decks · Textbook: FRZ 652, FRZ 653, FRZ 665 · Figures printed in the sources: 2 of 2",
  "nt": "Frenzel gives the bandwidth (about 5 % for circular patches and up to 10 % for rectangular ones, FRZ 653). A rectangular patch being about half a wavelength wide is from the Formula Library, not from Frenzel."
}, {
  "k": "G:Public switched telephone network (PSTN)",
  "c": "G",
  "s": "T",
  "t": "Public switched telephone network (PSTN)",
  "st": "part",
  "a": "Not found in the deck for this subject; mentioned in another course deck: MCT 19, DC 167 · Textbook: TOM 374, FRZ 941, FRZ 739, FRZ 723"
}, {
  "k": "G:Local loop",
  "c": "G",
  "s": "T",
  "t": "Local loop",
  "st": "part",
  "a": "Not found in the course decks · Textbook: TOM 595, TOM 592, TOM 600, FRZ 714, FRZ 711, FRZ 725 · Figures printed in the sources: 3 of 3"
}, {
  "k": "G:Central office (CO)",
  "c": "G",
  "s": "T",
  "t": "Central office (CO)",
  "st": "part",
  "a": "Not found in the deck for this subject; mentioned in another course deck: DC 291 · Textbook: TOM 683, FRZ 714, FRZ 726, FRZ 711 · Figures printed in the sources: 1 of 1"
}, {
  "k": "G:Hybrid (2-wire to 4-wire)",
  "c": "G",
  "s": "T",
  "t": "Hybrid (2-wire to 4-wire)",
  "st": "part",
  "a": "Not found in the deck for this subject; mentioned in another course deck: DC 251 · Textbook: TOM 732, TOM 904, TOM 12, FRZ 713, FRZ 725, FRZ 627"
}, {
  "k": "G:DTMF",
  "c": "G",
  "s": "T",
  "t": "DTMF",
  "st": "part",
  "a": "Not found in the course decks · Textbook: TOM 205, FRZ 716, FRZ 936, FRZ 713 · Figures printed in the sources: 8 of 8"
}, {
  "k": "G:Signaling System 7 (SS7)",
  "c": "G",
  "s": "T",
  "t": "Signaling System 7 (SS7)",
  "st": "part",
  "a": "Not found in the course decks · Textbook: FRZ 727, FRZ 740 · Figures printed in the sources: 1 of 1"
}, {
  "k": "G:PBX",
  "c": "G",
  "s": "T",
  "t": "PBX",
  "st": "part",
  "a": "Not found in the deck for this subject; mentioned in another course deck: DC 185, DC 186 · Textbook: TOM 908, TOM 683, FRZ 728, FRZ 941, FRZ 729",
  "nt": "The ECE 321 deck defines a PBX (DC 185) and shows the three types, traditional, IP-PBX and cloud PBX, only as a picture on DC 186. The descriptions of the types are the app’s."
}, {
  "k": "G:Voice codec (G.711, G.729)",
  "c": "G",
  "s": "T",
  "t": "Voice codec (G.711, G.729)",
  "st": "part",
  "a": "Not found in the course decks · Textbook: FRZ 737, FRZ 740, FRZ 738 · Figures printed in the sources: 6 of 6",
  "nt": "The bit rates are those printed in Frenzel (FRZ 735 to 738). The lecturer should confirm which codecs are taught."
}, {
  "k": "G:Numerical aperture",
  "c": "G",
  "s": "T",
  "t": "Numerical aperture",
  "st": "part",
  "a": "Not found in the course decks · Textbook: TOM 848, TOM 849, TOM 866, FRZ 752, FRZ 753, FRZ 924"
}, {
  "k": "G:Acceptance angle",
  "c": "G",
  "s": "T",
  "t": "Acceptance angle",
  "st": "part",
  "a": "Not found in the course decks · Textbook: TOM 843, TOM 846, TOM 848, FRZ 752"
}, {
  "k": "G:Single-mode and multimode fiber",
  "c": "G",
  "s": "T",
  "t": "Single-mode and multimode fiber",
  "st": "part",
  "a": "Not found in the course decks · Textbook: TOM 841, TOM 845, TOM 846, FRZ 754, FRZ 757, FRZ 468 · Figures printed in the sources: 2 of 2"
}, {
  "k": "G:Step-index and graded-index fiber",
  "c": "G",
  "s": "T",
  "t": "Step-index and graded-index fiber",
  "st": "part",
  "a": "Not found in the course decks · Textbook: TOM 846, TOM 841, TOM 845, FRZ 754, FRZ 757, FRZ 755"
}, {
  "k": "G:Modal dispersion",
  "c": "G",
  "s": "T",
  "t": "Modal dispersion",
  "st": "part",
  "a": "Not found in the course decks · Textbook: TOM 852, TOM 853, TOM 849, FRZ 756, FRZ 757, FRZ 787"
}, {
  "k": "G:Chromatic dispersion",
  "c": "G",
  "s": "T",
  "t": "Chromatic dispersion",
  "st": "part",
  "a": "Not found in the course decks · Textbook: TOM 900, TOM 903, FRZ 756, FRZ 787, FRZ 915"
}, {
  "k": "G:Optical window",
  "c": "G",
  "s": "T",
  "t": "Optical window",
  "st": "part",
  "a": "Not found in the deck for this subject; mentioned in another course deck: MCT 276, MCT 300, MCT 355, DC 63, DC 457, DC 28 · Textbook: TOM 863, TOM 859, FRZ 778, FRZ 781, FRZ 785 · Figures printed in the sources: 4 of 4",
  "nt": "Frenzel gives the lowest attenuation, about 0.2 dB/km, near 1310 nm and 1550 nm (FRZ 778). Many texts quote 1550 nm as the lower of the two."
}, {
  "k": "G:Optical source (LED and laser diode)",
  "c": "G",
  "s": "T",
  "t": "Optical source (LED and laser diode)",
  "st": "part",
  "a": "Not found in the course decks · Textbook: TOM 832, TOM 856, TOM 857, FRZ 763, FRZ 765, FRZ 764"
}, {
  "k": "G:Photodiode (PIN and APD)",
  "c": "G",
  "s": "T",
  "t": "Photodiode (PIN and APD)",
  "st": "part",
  "a": "Not found in the course decks · Textbook: TOM 863, TOM 864, TOM 832, FRZ 770, FRZ 635, FRZ 934"
}, {
  "k": "G:Wavelength-division multiplexing (WDM)",
  "c": "G",
  "s": "T",
  "t": "Wavelength-division multiplexing (WDM)",
  "st": "part",
  "a": "Not found in the deck for this subject; mentioned in another course deck: MCT 383, MCT 381, MCT 382, DC 280, DC 276, DC 277 · Textbook: FRZ 778, FRZ 777, FRZ 936 · Figures printed in the sources: 3 of 3",
  "nt": "The channel spacings 50, 25 and 12.5 GHz are as printed in FRZ 779. The CWDM and DWDM wavelength grids (ITU-T G.694) are not described in the sources."
}, {
  "k": "G:Erbium-doped fiber amplifier (EDFA)",
  "c": "G",
  "s": "T",
  "t": "Erbium-doped fiber amplifier (EDFA)",
  "st": "part",
  "a": "Not found in the course decks · Textbook: FRZ 777, FRZ 937, FRZ 918 · Figures printed in the sources: 1 of 1",
  "nt": "Frenzel says regeneration is needed about every 40 km without optical amplifiers (FRZ 777)."
}, {
  "k": "G:Passive optical network (PON)",
  "c": "G",
  "s": "T",
  "t": "Passive optical network (PON)",
  "st": "part",
  "a": "Not found in the course decks · Textbook: FRZ 780, FRZ 470, FRZ 7"
}, {
  "k": "G:Structured cabling",
  "c": "G",
  "s": "T",
  "t": "Structured cabling",
  "st": "part",
  "a": "Course deck: TMB 30 · Textbook: FRZ 457 · Figures printed in the sources: 1 of 1",
  "nt": "The subsystem names (entrance facility, equipment room, backbone, telecommunications room, horizontal, work area) follow TIA-568. They are not in the uploaded decks or in Frenzel; DC 16 only names TIA 568 as the commercial-building cabling standard, and FRZ 457 names TIA 568A/568B for the cable categories. A reviewer should confirm."
}, {
  "k": "G:Unshielded twisted pair (UTP)",
  "c": "G",
  "s": "T",
  "t": "Unshielded twisted pair (UTP)",
  "st": "ok",
  "a": "Course deck: TMA 16, TMA 17, TMA 14, TMB 29, TMB 30, TMB 35 · Textbook: FRZ 457, FRZ 467, FRZ 470 · Figures printed in the sources: 4 of 4",
  "nt": "The sources disagree on the categories. The deck gives Cat 5E up to 250 Mb/s and Cat 6 up to 550 Mb/s (TMB 35 and 36); Frenzel’s table (FRZ 458) rates them by bandwidth and lists Cat 5e as 155 MHz and Cat 6a as 500 Mbps, which do not agree with the TIA values (100 MHz and 500 MHz). The app quotes only Cat 5 (100 Mb/s, 100 MHz) as a common value and shows the deck’s and Frenzel’s figures separately. A lecturer should confirm."
}, {
  "k": "G:Crosstalk (NEXT)",
  "c": "G",
  "s": "T",
  "t": "Crosstalk (NEXT)",
  "st": "ok",
  "a": "Course deck: TMA 14, TMA 19, TMA 16, TMB 39, TMB 24, TMB 27 · Textbook: TOM 615, TOM 576, TOM 585, FRZ 458, FRZ 228, FRZ 436"
}, {
  "k": "G:ISDN",
  "c": "G",
  "s": "D",
  "t": "ISDN",
  "st": "ok",
  "a": "Course deck: DC 14, DC 185, DC 244 · Textbook: FRZ 914, FRZ 921, FRZ 926 · Figures printed in the sources: 4 of 4"
}, {
  "k": "G:Asynchronous transfer mode (ATM)",
  "c": "G",
  "s": "D",
  "t": "Asynchronous transfer mode (ATM)",
  "st": "part",
  "a": "Course deck: DC 502, MCT 353 · Textbook: TOM 899, FRZ 576, FRZ 577, FRZ 582 · Figures printed in the sources: 1 of 2 (not found: 9.4 %)"
}, {
  "k": "G:SONET",
  "c": "G",
  "s": "D",
  "t": "SONET",
  "st": "ok",
  "a": "Course deck: DC 475, DC 492, DC 511 · Textbook: FRZ 579, FRZ 577, FRZ 578 · Figures printed in the sources: 4 of 4",
  "nt": "DC 511 and 512 are pictures; the 51.84 Mb/s rate and the frame size are the standard SONET values."
}, {
  "k": "G:Optical carrier (OC-n)",
  "c": "G",
  "s": "D",
  "t": "Optical carrier (OC-n)",
  "st": "part",
  "a": "Not found in the course decks · Textbook: FRZ 577, FRZ 579, FRZ 578 · Figures printed in the sources: 4 of 6 (not found: 2488.32, 9953.28)",
  "nt": "DC 512 is a picture; the exact rates 2488.32 and 9953.28 Mb/s are the standard values and are not printed as text in the sources."
}, {
  "k": "G:Add-drop multiplexer (ADM)",
  "c": "G",
  "s": "D",
  "t": "Add-drop multiplexer (ADM)",
  "st": "part",
  "a": "Not found in the course decks · Textbook: FRZ 578, FRZ 452, FRZ 934"
}, {
  "k": "G:Systems Network Architecture (SNA)",
  "c": "G",
  "s": "D",
  "t": "Systems Network Architecture (SNA)",
  "st": "ok",
  "a": "Course deck: DC 63, DC 31, DC 36 · Figures printed in the sources: 1 of 1",
  "nt": "DC 62 to 64 shows the SNA layers beside the OSI layers. The app follows that slide. The mapping is approximate, because the functions of the layers do not match exactly."
}, {
  "k": "G:Local area network (LAN)",
  "c": "G",
  "s": "D",
  "t": "Local area network (LAN)",
  "st": "ok",
  "a": "Course deck: DC 115, DC 249, DC 297, MCT 153 · Textbook: TOM 638, TOM 635, TOM 636, FRZ 832, FRZ 463, FRZ 476 · Figures printed in the sources: 2 of 2",
  "nt": "The ranges and data rates are the deck’s classification (DC 115 to 118). Today a LAN runs at many gigabits, so the rates are a guide only."
}, {
  "k": "G:Metropolitan area network (MAN)",
  "c": "G",
  "s": "D",
  "t": "Metropolitan area network (MAN)",
  "st": "ok",
  "a": "Course deck: DC 116 · Textbook: TOM 40, TOM 39, TOM 320, FRZ 452, FRZ 451, FRZ 844 · Figures printed in the sources: 3 of 3",
  "nt": "The range and rate are the deck’s classification (DC 115 to 118)."
}, {
  "k": "G:Wide area network (WAN)",
  "c": "G",
  "s": "D",
  "t": "Wide area network (WAN)",
  "st": "ok",
  "a": "Course deck: DC 492, DC 117, DC 48 · Textbook: FRZ 452, FRZ 451, FRZ 945 · Figures printed in the sources: 4 of 4",
  "nt": "The range and rate are the deck’s classification (DC 115 to 118)."
}, {
  "k": "G:Global area network (GAN)",
  "c": "G",
  "s": "D",
  "t": "Global area network (GAN)",
  "st": "ok",
  "a": "Course deck: DC 118 · Textbook: FRZ 666, FRZ 286, FRZ 938 · Figures printed in the sources: 1 of 1",
  "nt": "The range and rate are the deck’s classification (DC 115 to 118)."
}, {
  "k": "C:T-12",
  "c": "C",
  "s": "T",
  "t": "T-12 · Waveguides",
  "st": "part",
  "a": "Cited pages: FRZ 621-625 (in range) · Key terms on those pages: 3 of 6 · Not on the cited pages: Guide wavelength → not found; Phase velocity → not found; Group velocity → not found · Outcome words found: 11 of 13",
  "nt": "The cutoff relation is on FRZ 622. The guide wavelength and the phase and group velocities are not on the cited Frenzel pages or in the other sources; they come from the Formula Library (the PADAYON ENGINEER sheet). The TE10 label differs from Frenzel’s TE0,1 (FRZ 625). The ECE 322 deck 1 outline (TMA 115) lists waveguides but its slides do not cover them."
}, {
  "k": "C:T-13",
  "c": "C",
  "s": "T",
  "t": "T-13 · Waveguides",
  "st": "ok",
  "a": "Cited pages: FRZ 621-630 (in range) · Key terms on those pages: 5 of 5 · Outcome words found: 18 of 18"
}, {
  "k": "C:T-14",
  "c": "C",
  "s": "T",
  "t": "T-14 · Antenna loading and special antennas",
  "st": "ok",
  "a": "Cited pages: TMB 210-212; FRZ 539-540; FRZ 641-642; FRZ 648-649; FRZ 654 (in range) · Key terms on those pages: 5 of 5 · Outcome words found: 12 of 13",
  "nt": "Antenna loading and the top hat are on the ECE 322 deck 2 slides TMB 210 to 212. The loop, helical, bicone and corner-reflector antennas are from Frenzel only; the TMA 115 outline lists special-purpose antennas but its slides do not cover them."
}, {
  "k": "C:T-15",
  "c": "C",
  "s": "T",
  "t": "T-15 · UHF and microwave antennas",
  "st": "ok",
  "a": "Cited pages: FRZ 643-648; FRZ 653-654 (in range) · Key terms on those pages: 5 of 5 · Outcome words found: 6 of 7",
  "nt": "Horn and dish formulas are from Frenzel. The Formula Library gives slightly different constants (horn gain 7.5 dE dH/λ², beamwidth 70λ/d). The TMA 115 outline lists UHF and microwave antennas but its slides do not cover them."
}, {
  "k": "C:T-16",
  "c": "C",
  "s": "T",
  "t": "T-16 · Public telephone network",
  "st": "ok",
  "a": "Cited pages: FRZ 711-718; FRZ 723-727 (in range) · Key terms on those pages: 7 of 7 · Outcome words found: 12 of 14",
  "nt": "Written from Frenzel chapter 18. The ECE 322 decks do not cover telephony, so a lecturer should confirm that the figures (300 to 3400 Hz, −48 V, 90 Vrms at 20 Hz) are the ones taught."
}, {
  "k": "C:T-17",
  "c": "C",
  "s": "T",
  "t": "T-17 · PBX and internet telephony",
  "st": "ok",
  "a": "Cited pages: FRZ 728-729; FRZ 735-740; DC 185-186 (in range) · Key terms on those pages: 4 of 4 · Outcome words found: 7 of 9",
  "nt": "The ECE 321 deck defines a PBX and shows the three types as a picture (DC 185 to 186); the codec rates are from Frenzel. A lecturer should confirm that VoIP codecs are part of the course."
}, {
  "k": "C:T-18",
  "c": "C",
  "s": "T",
  "t": "T-18 · Fiber-optic principles",
  "st": "ok",
  "a": "Cited pages: FRZ 745-761 (in range) · Key terms on those pages: 9 of 9 · Outcome words found: 11 of 13",
  "nt": "Written from Frenzel chapter 19. The ECE 322 decks do not cover fiber optics. FRZ 760 prints the 3.75 dB/km example as a 5 km cable but multiplies by 15 (56.25 dB); the app uses 15 km for that figure."
}, {
  "k": "C:T-19",
  "c": "C",
  "s": "T",
  "t": "T-19 · Fiber-optic devices and WDM",
  "st": "ok",
  "a": "Cited pages: FRZ 763-771; FRZ 777-781 (in range) · Key terms on those pages: 5 of 5 · Outcome words found: 14 of 14"
}, {
  "k": "C:T-20",
  "c": "C",
  "s": "T",
  "t": "T-20 · Structured cabling",
  "st": "part",
  "a": "Cited pages: TMA 16-19; TMB 29-39; FRZ 456-458; FRZ 468-469; DC 16 (in range) · Key terms on those pages: 5 of 5 · Outcome words found: 8 of 13",
  "nt": "The subsystem names and the 90 m permanent link are from TIA-568 and are not in the uploaded decks or in Frenzel. Frenzel gives the UTP categories (FRZ 457 to 458) and a 100 m cable length. A reviewer should confirm."
}, {
  "k": "C:D-18",
  "c": "C",
  "s": "D",
  "t": "D-18 · ISDN and B-ISDN",
  "st": "part",
  "a": "Cited pages: DC 499-502; DC 14 (in range) · Key terms on those pages: 2 of 4 · Not on the cited pages: T1 carrier → POC 126, DC 292, TOM 708; E1 carrier → DC 294 · Outcome words found: 1 of 6",
  "nt": "DC 499 to 502 are mostly pictures and short headings. The BRI and PRI structures and the 53-byte cell are as in the deck; the B-channel and D-channel rates are standard values to confirm."
}, {
  "k": "C:D-19",
  "c": "C",
  "s": "D",
  "t": "D-19 · SONET and SDH",
  "st": "ok",
  "a": "Cited pages: DC 511-512; FRZ 577-579 (in range) · Key terms on those pages: 5 of 5 · Outcome words found: 5 of 6",
  "nt": "The deck gives the OC and STM levels and the capacity in DS1 and E1 channels (DC 511 to 512). The frame size and the 125 µs frame time are standard SONET values and Frenzel (FRZ 577 to 579) describes SONET only briefly."
}, {
  "k": "C:D-20",
  "c": "C",
  "s": "D",
  "t": "D-20 · SNA and network classes",
  "st": "ok",
  "a": "Cited pages: DC 28-36; DC 62-64; DC 115-118 (in range) · Key terms on those pages: 6 of 6 · Outcome words found: 7 of 10"
}, {
  "k": "L:T5",
  "c": "L",
  "s": "T",
  "t": "T5 · Waveguides: cutoff, modes and components",
  "st": "part",
  "a": "6 notes plus a worked reading · Figures found in the course deck or textbooks: 10 of 13 (not found: 6.56, 3.98, 2.26) · Supports T-12, T-13",
  "nt": "The guide wavelength and the phase and group velocities come from the Formula Library, not from Frenzel’s waveguide pages. The worked values 6.56 GHz, 3.98 cm, 3.98 and 2.26 × 10⁸ m/s are calculated in the app from those formulas. The ECE 322 deck 1 outline (TMA 115) lists waveguides but its slides do not cover them."
}, {
  "k": "L:T6",
  "c": "L",
  "s": "T",
  "t": "T6 · Antenna loading and microwave antennas",
  "st": "part",
  "a": "5 notes plus a worked reading · Figures found in the course deck or textbooks: 17 of 20 (not found: 166.7, 166700, 83.8) · Supports T-14, T-15",
  "nt": "The worked values 166.7, 166,700 and 83.8 are calculated in the app from the Frenzel formulas (Frenzel prints 166,673 and 83.7 because it rounds λ and π). The top-hat remark is from TMB 212."
}, {
  "k": "L:T7",
  "c": "L",
  "s": "T",
  "t": "T7 · The telephone network and the PBX",
  "st": "ok",
  "a": "5 notes plus a worked reading · Figures found in the course deck or textbooks: 17 of 17 · Supports T-16, T-17",
  "nt": "Written from Frenzel chapter 18 and the ECE 321 deck (PBX). The ECE 322 decks do not cover telephony; a lecturer should confirm the figures."
}, {
  "k": "L:T8",
  "c": "L",
  "s": "T",
  "t": "T8 · Fiber optics: principles, devices and WDM",
  "st": "part",
  "a": "6 notes plus a worked reading · Figures found in the course deck or textbooks: 15 of 16 (not found: 14.0) · Supports T-18, T-19",
  "nt": "FRZ 760 prints the 3.75 dB/km example as a 5 km cable but multiplies by 15 (56.25 dB). The lesson uses 15 km for that figure and says so. The acceptance angle 14.0° and NA 0.242 are calculated in the app from n1 = 1.48 and n2 = 1.46."
}, {
  "k": "L:T9",
  "c": "L",
  "s": "T",
  "t": "T9 · Structured cabling and UTP categories",
  "st": "part",
  "a": "5 notes plus a worked reading · Figures found in the course deck or textbooks: 6 of 6 · Supports T-20",
  "nt": "The subsystem names and the 90 m permanent link are from TIA-568 and are not in the uploaded decks or in Frenzel. A reviewer should confirm."
}, {
  "k": "L:D6",
  "c": "L",
  "s": "D",
  "t": "D6 · ISDN, ATM and SONET",
  "st": "part",
  "a": "5 notes plus a worked reading · Figures found in the course deck or textbooks: 14 of 17 (not found: 9.4 %, 2488.32, 9953.28) · Supports D-18, D-19",
  "nt": "DC 511 and 512 are pictures with only the headings SONET and SONET and SDH Hierarchy. The figures were read from the picture on DC 512 and the OC and STM rates are the standard values (the 9.4 % header share is calculated)."
}, {
  "k": "L:D7",
  "c": "L",
  "s": "D",
  "t": "D7 · SNA and network classes",
  "st": "ok",
  "a": "5 notes plus a worked reading · Figures found in the course deck or textbooks: 9 of 9 · Supports D-20"
}]);
export { _AUD$items };
