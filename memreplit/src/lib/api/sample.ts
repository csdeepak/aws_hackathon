/**
 * Sample data for the labelled demo mode: the team's samples/recipe.sample.json and
 * samples/segments.sample.json (branch features-and-reports), plus MemReplit's proposed
 * fields (why, important, a reviewed Wait/Now checkpoint on c5, expect on c2). Checkpoint
 * seconds are illustrative: the family picks real, distinguishable moments in Review. Not produced by a model.
 */
export const SAMPLE_RECIPE_JSON = {
  "id": "dadis-avakaya",
  "title": "Dadi's Avakaya",
  "status": "ready",
  "revision": 1,
  "createdAt": "2026-12-19T18:30:00Z",
  "source": {
    "videoKey": "recipes/dadis-avakaya/source.mp4",
    "fileName": "andaaz-input-v1.mp4",
    "durationSec": 25.0,
    "transcribeJob": "andaaz-dadis-avakaya-1734612345",
    "languagesDetected": [
      "en-IN",
      "te-IN"
    ]
  },
  "cards": [
    {
      "id": "c1",
      "order": 1,
      "type": "ingredient",
      "title": "Raw mango",
      "said": "That's one kilo of mango.",
      "meaning": "One kilo of mango.",
      "quantity": {
        "asSaid": "one kilo",
        "display": "1 kg",
        "source": "spoken",
        "confirmed": false
      },
      "segmentIds": [
        "s1"
      ],
      "clip": {
        "start": 0.1,
        "end": 3.6
      }
    },
    {
      "id": "c2",
      "order": 2,
      "type": "term",
      "title": "Aavapindi = mustard powder",
      "said": "Idi aavapindi. Mustard powder.",
      "meaning": "This is aavapindi. Mustard powder.",
      "terms": [
        {
          "term": "aavapindi",
          "meaning": "mustard powder",
          "source": "spoken"
        }
      ],
      "segmentIds": [
        "s2"
      ],
      "clip": {
        "start": 3.7,
        "end": 7.2
      },
      "expect": {
        "mustSee": [
          "pale mustard powder"
        ]
      }
    },
    {
      "id": "c3",
      "order": 3,
      "type": "condition",
      "title": "Chilli powder: adjust to its heat",
      "said": "Okko kampenidi okkolaa untundi. Ghaatu ekkuvaite takkuva veyyi.",
      "meaning": "Every brand is different. If yours is hotter, use less.",
      "condition": {
        "if": "your chilli powder is hotter",
        "then": "use less"
      },
      "segmentIds": [
        "s3",
        "s4"
      ],
      "clip": {
        "start": 7.0,
        "end": 15.0
      },
      "why": "Grams from one brand would be wrong for another, so she goes by heat.",
      "important": true
    },
    {
      "id": "c4",
      "order": 4,
      "type": "secret",
      "title": "Grated taati bellam, right after the chilli",
      "said": "Ippudu taati bellam. Kaaram vesina ventane, turimi veyyaali.",
      "meaning": "Now, taati bellam: palm jaggery. Grated, right after the chilli.",
      "terms": [
        {
          "term": "taati bellam",
          "meaning": "palm jaggery",
          "source": "spoken"
        }
      ],
      "segmentIds": [
        "s5"
      ],
      "clip": {
        "start": 16.7,
        "end": 22.2
      },
      "important": true
    },
    {
      "id": "c5",
      "order": 5,
      "type": "step",
      "title": "Mix until every piece is coated",
      "said": "Mukka mukkakee baagaa pattaali.",
      "meaning": "Every piece should be coated.",
      "segmentIds": [
        "s6"
      ],
      "clip": {
        "start": 21.7,
        "end": 25.0
      },
      "important": true,
      "checkpoint": {
        "version": 1,
        "mode": "decision",
        "reviewed": true,
        "requires": ["c3", "c4"],
        "mustSee": ["mango"],
        "facts": {
          "mango": "Mango pieces visible in the bowl",
          "bare": "Exposed uncoated mango flesh",
          "coated": "Every visible piece covered in spice mixture"
        },
        "wait": { "atSec": 22.5, "expected": { "bare": "present", "coated": "absent" } },
        "now": { "atSec": 24.4, "expected": { "bare": "absent", "coated": "present" } },
        "waitAdvice": "Turn the pieces over and keep mixing.",
        "nowAdvice": "The visible pieces look evenly coated."
      }
    }
  ],
  "gaps": [],
  "cookName": "Dadi",
  "dish": "Andhra mango pickle"
} as const

export const SAMPLE_SEGMENTS_JSON = {
  "jobName": "andaaz-dadis-avakaya-1734612345",
  "languagesDetected": [
    "en-IN",
    "te-IN"
  ],
  "durationSec": 25.0,
  "segments": [
    {
      "id": "s1",
      "start": 0.6,
      "end": 3.1,
      "lang": "en-IN",
      "text": "That's one kilo of mango."
    },
    {
      "id": "s2",
      "start": 4.2,
      "end": 6.7,
      "lang": "te-IN",
      "text": "Idi aavapindi. Mustard powder."
    },
    {
      "id": "s3",
      "start": 7.5,
      "end": 9.5,
      "lang": "en-IN",
      "text": "What if mine's hotter?"
    },
    {
      "id": "s4",
      "start": 10.0,
      "end": 14.5,
      "lang": "te-IN",
      "text": "Okko kampenidi okkolaa untundi. Ghaatu ekkuvaite takkuva veyyi."
    },
    {
      "id": "s5",
      "start": 17.2,
      "end": 21.7,
      "lang": "te-IN",
      "text": "Ippudu taati bellam. Kaaram vesina ventane, turimi veyyaali."
    },
    {
      "id": "s6",
      "start": 22.2,
      "end": 24.7,
      "lang": "te-IN",
      "text": "Mukka mukkakee baagaa pattaali."
    }
  ]
} as const
