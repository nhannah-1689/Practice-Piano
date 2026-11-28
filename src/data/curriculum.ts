export interface LessonItemTemplate {
  id: string;
  title: string;
  description: string;
}

export interface SubcategoryTemplate {
  id: string;
  name: string;
  items: LessonItemTemplate[];
}

export type CategoryId = 'Tech' | 'Rep' | 'Improv';

export type CurriculumData = Record<CategoryId, SubcategoryTemplate[]>;

export const CATEGORIES: CategoryId[] = ['Tech', 'Rep', 'Improv'];

export const DEFAULT_CURRICULUM: CurriculumData = {
  Tech: [
    {
      id: 'tech-scale-patterns',
      name: 'Scale Patterns',
      items: [
        {
          id: 'sp-1',
          title: 'Linear',
          description:
            'Playing scale notes sequentially in a straightforward, step-by-step ascending or descending order.',
        },
        {
          id: 'sp-2',
          title: 'Contrary Motion',
          description:
            'Playing scale simultaneously with both hands moving outward in opposite directions from Middle C.',
        },
        {
          id: 'sp-3',
          title: 'Accelerating Scales',
          description:
            'Playing the scale through progressively faster rhythmic subdivisions.',
        },
        {
          id: 'sp-4',
          title: 'Start/Stop',
          description:
            'Sustaining starting target note for a quarter note duration before continuing through scale in eighth notes.',
        },
        {
          id: 'sp-5',
          title: 'Expanding Scales',
          description:
            'Gradually expanding the range of the scale stepwise degree-by-degree before completing full scale.',
        },
        {
          id: 'sp-6',
          title: 'Pivots',
          description:
            'Alternating scale degrees while pivoting around a recurring central anchor note.',
        },
        {
          id: 'sp-7',
          title: 'Circular Scales',
          description:
            'Changing directions at specific interval spans around a central anchor note to train smooth thumb-under transitions.',
        },
        {
          id: 'sp-8',
          title: 'Thirds',
          description:
            'Playing diatonic thirds consecutively up the scale in unbroken scalar motion.',
        },
        {
          id: 'sp-9',
          title: 'Broken Thirds',
          description:
            'Traversing the scale by moving sequentially in intervals of thirds.',
        },
        {
          id: 'sp-10',
          title: 'Sixths',
          description:
            'Playing diatonic sixths consecutively up the scale in unbroken scalar motion.',
        },
        {
          id: 'sp-11',
          title: 'Broken Sixths',
          description:
            'Traversing the scale by moving sequentially in broken sixths across scale degrees.',
        },
        {
          id: 'sp-12',
          title: 'Chords',
          description:
            'Playing diatonic triads or seventh chords consecutively up the scale.',
        },
        {
          id: 'sp-13',
          title: 'Harmonized Chords',
          description:
            'Playing diatonic block triads sequentially up every degree of the scale with both hands.',
        },
      ],
    },
    {
      id: 'tech-arpeggios',
      name: 'Arpeggios',
      items: [
        {
          id: 'arp-1',
          title: 'Standard Arpeggios',
          description:
            'Outlining 1-3-5-8 chord tones sequentially ascending and descending across continuous multi-octaves.',
        },
        {
          id: 'arp-2',
          title: 'Diatonic Arpeggiated Triads',
          description:
            'Running individual 3-note triad arpeggios up every degree of the scale.',
        },
        {
          id: 'arp-3',
          title: 'Triad Inversion Arpeggios',
          description:
            'Arpeggiating through all three triad inversions (Root, 1st inv, 2nd inv) sequentially across octaves.',
        },
        {
          id: 'arp-4',
          title: 'Triad Quality Chain',
          description:
            'Cycling arpeggiated and block forms through all 7 triad qualities on a single root pitch.',
        },
        {
          id: 'arp-5',
          title: 'Arpeggiated Cadences',
          description:
            'Arpeggiating standard cadential progressions (I-IV-V-I) alternating between root and inverted positions.',
        },
        {
          id: 'arp-6',
          title: 'Four-Note 7th Arpeggios',
          description:
            'Arpeggiating four-note 7th chord shapes through all inversions across the keyboard.',
        },
        {
          id: 'arp-7',
          title: 'Four-Note Alternate Arpeggios',
          description:
            'Alternating arpeggiated note orders for four-note inverted 7th chords in continuous motion.',
        },
        {
          id: 'arp-8',
          title: 'Arpeggiated Spread',
          description:
            'Sweeping an open-voiced triad from low bass to high treble in one continuous rolling gesture.',
        },
      ],
    },
    {
      id: 'tech-advanced-patterns',
      name: 'Advanced Patterns',
      items: [
        {
          id: 'adv-1',
          title: 'Approach & Pivot (3rds)',
          description:
            'Playing a half-step chromatic approach note prior to the first note of each diatonic third.',
        },
        {
          id: 'adv-2',
          title: 'Approach & Pivot (Triads)',
          description:
            'Playing a half-step chromatic approach note prior to the root of each diatonic triad.',
        },
        {
          id: 'adv-3',
          title: 'Approach & Pivot (Chords)',
          description:
            'Playing a half-step chromatic approach note prior to the root of each diatonic 7th chord.',
        },
        {
          id: 'adv-4',
          title: 'Broken Triads',
          description:
            'Outlining diatonic triads up the scale by arpeggiating root, 3rd, 5th, and returning to 3rd.',
        },
        {
          id: 'adv-5',
          title: 'Broken 7th Chords',
          description:
            'Outlining diatonic 7th chords by playing root, 3rd, 5th, and 7th sequentially up the scale.',
        },
        {
          id: 'adv-6',
          title: 'Chord Rows',
          description:
            'Shifting one note at a time through triad shapes from augmented to major, Minor, and diminished while stepping down whole-tone intervals in the bass.',
        },
        {
          id: 'adv-7',
          title: 'Double Thirds',
          description:
            'Playing the scale using harmonized parallel thirds in single-note lines or two-note blocks.',
        },
        {
          id: 'adv-8',
          title: 'Double Sixths',
          description:
            'Playing the scale harmonized in double sixths moving stepwise.',
        },
        {
          id: 'adv-9',
          title: 'Repeated Sixths',
          description:
            'Alternating between blocked and broken sixths over a 2-to-1 repeated note pattern across scale degrees.',
        },
        {
          id: 'adv-10',
          title: 'Octaves',
          description:
            'Playing the scale line in parallel octaves across both hands or within a single hand.',
        },
        {
          id: 'adv-11',
          title: 'Chromatic Octaves',
          description:
            'Playing continuous solid octave intervals ascending chromatically by half-steps.',
        },
        {
          id: 'adv-12',
          title: 'Trills (Slowed-Down Pairs)',
          description:
            'Practicing controlled, slowed-down lower and upper neighbor-note pairs over 7th chords, cycling through fourths and fifths.',
        },
        {
          id: 'adv-13',
          title: 'Turnaround Chains',
          description:
            'Chaining neighbor-note loops around a target pitch before stepping down into the next target tone across keys.',
        },
        {
          id: 'adv-14',
          title: 'Broken Intervals / Zigzag Seventh Chords',
          description:
            'Playing 7th chords in a broken, zigzag pattern across intervals while cycling through the circle of fifths.',
        },
        {
          id: 'adv-15',
          title: 'Triads 3-over-4',
          description:
            'Playing triad patterns grouped across a 3-over-4 rhythmic feel or cross-rhythm.',
        },
        {
          id: 'adv-16',
          title: '2-5-1 Mirrored Pairs (Outward Contrary Motion)',
          description:
            'Repeating pairs of notes moving outward in contrary motion between both hands over a 2-5-1 progression.',
        },
        {
          id: 'adv-17',
          title: 'Harp Arpeggios',
          description:
            'Breaking up 7th chords across both hands with pedal, descending whole steps to create a fluid harp-like texture.',
        },
        {
          id: 'adv-18',
          title: 'Bitonal Arpeggios',
          description:
            'Breaking chords across octaves while shifting through major, Minor, and whole-step key changes with long thumb slides.',
        },
      ],
    },
  ],
  Rep: [
    {
      id: 'rep-tune-learning-steps',
      name: 'Tune Learning Steps',
      items: [
        {
          id: 'tls-1',
          title: 'Melody',
          description:
            'Playing just the single-note melody cleanly in the right hand with correct phrasing and rhythm, without left-hand accompaniment.',
        },
        {
          id: 'tls-2',
          title: 'Bass',
          description:
            'Internalizing the harmonic foundation and root movement by playing single root notes in the left hand across the form without the melody.',
        },
        {
          id: 'tls-3',
          title: 'Bass + Melody',
          description:
            'Combining basic two-hand coordination: root bass notes on downbeats in the left hand with the single-note melody in the right hand.',
        },
        {
          id: 'tls-4',
          title: 'Chord + Melody',
          description:
            'Adding 3-note triads or shell voicings directly underneath the right-hand melody using the smoothest possible voice leading.',
        },
        {
          id: 'tls-5',
          title: 'Bass + Chord + Melody',
          description:
            'Core three-part solo piano foundation combining a left-hand root bass note on beat 1 with right-hand chord accompaniment and melody.',
        },
        {
          id: 'tls-6',
          title: 'Octave Chord + Melody',
          description:
            'Left-hand stride/oom-pah rhythmic drive: octave bass on beat 1, mid-range chord on beat 2, octave bass on beat 3, and chord on beat 4 under the melody.',
        },
        {
          id: 'tls-7',
          title: 'Arpeggiated Spread Voicing + Melody',
          description:
            'Sweeping an open, wide-interval arpeggio across the chord in the left hand while the right hand carries the melody smoothly above.',
        },
        {
          id: 'tls-8',
          title: 'Bass in Two + Melody',
          description:
            "Stepping up rhythmic momentum with a half-note 'in-two' bass feel (root on beat 1, 5th or approach tone on beat 3) beneath the melody.",
        },
        {
          id: 'tls-9',
          title: 'Walking Bass + Melody',
          description:
            'Developing full four-beat rhythmic independence by playing a continuous quarter-note walking bass line in the left hand beneath the melody.',
        },
        {
          id: 'tls-10',
          title: 'Rootless Comping + Melody',
          description:
            'Mid-register left-hand harmonic comping using syncopated 3- or 4-note rootless voicings (3rd, 5th, 7th, 9th) while the right hand plays the melody freely.',
        },
        {
          id: 'tls-11',
          title: 'Full Arrangement',
          description:
            'Unified solo piano arrangement blending melody, inner chord harmony, and active bass motion into a complete performance.',
        },
      ],
    },
    {
      id: 'rep-scale-practice',
      name: 'Scale Practice',
      items: [
        {
          id: 'rsp-1',
          title: 'Ascending Scale from Root',
          description:
            'Playing an 8th-note scale run ascending from the root starting on beat 1 over tune form in strict time. (Source: Jeremy Siskind)',
        },
        {
          id: 'rsp-2',
          title: 'Descending Scale from Root',
          description:
            'Playing an 8th-note scale run descending from the 8th degree starting on beat 1 over tune form in strict time. (Source: Jeremy Siskind)',
        },
        {
          id: 'rsp-3',
          title: 'Scale Starting on the Third',
          description:
            'Practicing ascending and descending scales starting on the 3rd of each chord through tune form to target chord tones. (Source: Jeremy Siskind)',
        },
        {
          id: 'rsp-4',
          title: 'Continuous Scale Exercise',
          description:
            'Stepping through continuous eighth notes within set pitch boundaries (e.g. C4 to C5), changing scales seamlessly over chord changes in time. (Source: Jeremy Siskind)',
        },
        {
          id: 'rsp-5',
          title: 'Ascending 3–5–7–9 Arpeggios',
          description:
            'Arpeggiating 3rd, 5th, 7th, and 9th of each chord in eighth notes through tune form (substituting root for 9th on half-diminished). (Source: Jeremy Siskind)',
        },
        {
          id: 'rsp-6',
          title: 'Descending 9–7–5–3 Arpeggios',
          description:
            'Arpeggiating downward 9th, 7th, 5th, 3rd through tune form in time (substituting root for 9th on half-diminished). (Source: Jeremy Siskind)',
        },
        {
          id: 'rsp-7',
          title: 'Arpeggios Above Guide Tone Line',
          description:
            'Establishing a voice-led bass line using alternating 3rds and 7ths on bottom with arpeggios played above through the form. (Source: Jeremy Siskind)',
        },
      ],
    },
    {
      id: 'rep-accompaniment-patterns',
      name: 'Accompaniment Patterns',
      items: [
        {
          id: 'acc-1',
          title: 'Straight Bass (4/4)',
          description:
            'Steady root bass note on every quarter-note beat in the left hand (1-2-3-4) paired with right-hand chord stabs.',
        },
        {
          id: 'acc-2',
          title: '8va to 7th Bass',
          description:
            'Low octave root jump dropping to the dominant 7th tone on beat 4 to lead smoothly into target chord.',
        },
        {
          id: 'acc-3',
          title: 'Broken 10th Bass',
          description:
            'Wide-interval left-hand stretch rolling from root to the tenth interval.',
        },
        {
          id: 'acc-4',
          title: 'Kick-back Bass',
          description:
            'Syncopated off-beat bass push anticipating the upcoming measure.',
        },
        {
          id: 'acc-5',
          title: 'Reverse Bass',
          description:
            'Descending bass pattern moving downward from octave/fifth back to root.',
        },
        {
          id: 'acc-6',
          title: 'Rocking Bass',
          description:
            'Alternating back and forth between low root and upper octave/fifth.',
        },
        {
          id: 'acc-7',
          title: 'Ballad Bass',
          description:
            'Lush, smooth quarter-note bass motion with gentle scalar step-wise connects.',
        },
        {
          id: 'acc-8',
          title: 'Boogie Bass',
          description:
            'Driving eight-to-the-bar boogie-woogie bassline pattern.',
        },
        {
          id: 'acc-9',
          title: 'Straight Bass (3/4)',
          description:
            'Standard 3/4 time root bass on beat 1 followed by chords/fifths on 2 and 3.',
        },
        {
          id: 'acc-10',
          title: 'Omitted Downbeat Bass (3/4)',
          description:
            'Waltz pattern resting or omitting the downbeat for syncopated lift.',
        },
        {
          id: 'acc-11',
          title: 'Inverted Bass (3/4)',
          description:
            '3/4 time bassline starting on the chord 3rd or 5th inversion.',
        },
        {
          id: 'acc-12',
          title: 'Arpeggio Bass (3/4)',
          description:
            'Rolling 3/4 triple-meter arpeggio ascending smoothly across beats.',
        },
        {
          id: 'acc-13',
          title: 'Broken Chord Bass (3/4)',
          description:
            'Alternating low root on beat 1 with broken upper chord tones on beats 2 and 3 in waltz feel.',
        },
      ],
    },
    {
      id: 'rep-break-patterns',
      name: 'Break Patterns',
      items: [
        {
          id: 'brk-1',
          title: 'Scalar Pickup Break',
          description:
            'Stepping cleanly through a diatonic scale pickup into the downbeat of the next phrase or section.',
        },
        {
          id: 'brk-2',
          title: 'Arpeggio Fill Break',
          description:
            'Outlining chord tones across one or two octaves during held melody notes or phrase endings.',
        },
        {
          id: 'brk-3',
          title: 'Chromatic Turnaround Break',
          description:
            'Inserting chromatic passing tones or enclosures to connect the end of a chorus back to the top.',
        },
        {
          id: 'brk-4',
          title: 'Pentatonic / Blues Fill',
          description:
            'Adding a rhythmic pentatonic or blues-scale motif in open space between vocal or melodic phrases.',
        },
      ],
    },
  ],
  Improv: [],
};
