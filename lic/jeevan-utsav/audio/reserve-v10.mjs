// Final 1.2x speech; playback rate stays 1. Cues are measured PCM joins.
export const summaryAudio = {
  "hi": {
    "clips": {
      "build": {
        "language": "hi",
        "key": "summary-build",
        "filename": "direct-v7-hi-summary-build.mp3",
        "jobId": "vo_6867545ec47fe73a41baf7e578a10ce6316cdf10194fd7c32a17ea7ec10aedf3",
        "sha256": "9777cd00a48b9f8e8cd68ba3f42b827d6d7b19280354c3898f0d6568b297ceaa",
        "bytes": 124364,
        "durationSeconds": 6.1226666666666665,
        "decodedSamples": 293888,
        "decodedDuration": 6.1226666666666665
      },
      "take": {
        "language": "hi",
        "key": "take",
        "filename": "lifetime-v8-hi-take.mp3",
        "jobId": "vo_1df0fa31740da1292517dfc0297131771ef3f36a54934a5948895885e2bdf6f5",
        "mimeType": "audio/mpeg",
        "durationSeconds": 4.378708333333333,
        "finalSpeed": 1.2,
        "speedApplied": true,
        "playbackRate": 1,
        "sha256": "92f3c286829c1f797a0bafe94fccfeb75a336cad54a435ffbdc2abdc8e5513ad",
        "bytes": 89324,
        "decodedSamples": 210178,
        "decodedDuration": 4.378708333333333,
        "path": "audio/lifetime-v8-hi-take.mp3"
      },
      "remain": {
        "language": "hi",
        "key": "purpose",
        "filename": "reserve-v10-hi-purpose.mp3",
        "jobId": "vo_068f59c40bd723370828f75e10c9b036c89b5249deb2c4942a88fdfdcc86d3b0",
        "mimeType": "audio/mpeg",
        "durationSeconds": 8.473958333333334,
        "finalSpeed": 1.2,
        "speedApplied": true,
        "playbackRate": 1,
        "sha256": "572472c31ce9e1937399cd86401ffb8439d6f254d6b2f67f4972d211bd0ce83c",
        "bytes": 171404
      },
      "lifetime": {
        "language": "hi",
        "key": "lifetime",
        "filename": "lifetime-v8-hi-lifetime.mp3",
        "jobId": "vo_aa500e662ca728f4e025cf66636e4d7fe2d2068770db6aecd18d7c850a323234",
        "mimeType": "audio/mpeg",
        "durationSeconds": 13.793375,
        "finalSpeed": 1.2,
        "speedApplied": true,
        "playbackRate": 1,
        "sha256": "7ff0cceacd15b1ef4923027b284179d0bbdb99b4f284d443b17468e656bd0091",
        "bytes": 277484,
        "decodedSamples": 662082,
        "decodedDuration": 13.793375,
        "path": "audio/lifetime-v8-hi-lifetime.mp3"
      }
    },
    "variants": {
      "build-take-remain": {
        "filename": "reserve-v10-hi-journey-build-take-remain.mp3",
        "bytes": 570284,
        "sha256": "e17625a7cd47727c1083583569fccf3540b56f4c445683284226d19614a5e9f3",
        "path": "audio/reserve-v10-hi-journey-build-take-remain.mp3",
        "duration": 28.464,
        "decodedDuration": 28.464,
        "reservePurposeAfterWithdrawals": true,
        "cues": [
          {
            "key": "take",
            "start": 0,
            "duration": 5.178708333333334,
            "speechDuration": 4.378708333333333
          },
          {
            "key": "remain",
            "start": 5.178708333333334,
            "duration": 8.823958333333334,
            "speechDuration": 8.473958333333334
          },
          {
            "key": "lifetime",
            "start": 14.002666666666666,
            "duration": 14.461333333333332,
            "speechDuration": 13.793375
          }
        ]
      },
      "take-remain": {
        "filename": "reserve-v10-hi-journey-take-remain.mp3",
        "bytes": 570284,
        "sha256": "e17625a7cd47727c1083583569fccf3540b56f4c445683284226d19614a5e9f3",
        "path": "audio/reserve-v10-hi-journey-take-remain.mp3",
        "duration": 28.464,
        "decodedDuration": 28.464,
        "reservePurposeAfterWithdrawals": true,
        "cues": [
          {
            "key": "take",
            "start": 0,
            "duration": 5.178708333333334,
            "speechDuration": 4.378708333333333
          },
          {
            "key": "remain",
            "start": 5.178708333333334,
            "duration": 8.823958333333334,
            "speechDuration": 8.473958333333334
          },
          {
            "key": "lifetime",
            "start": 14.002666666666666,
            "duration": 14.461333333333332,
            "speechDuration": 13.793375
          }
        ]
      },
      "build-remain": {
        "filename": "reserve-v10-hi-journey-build-remain.mp3",
        "bytes": 385484,
        "sha256": "1d5c4841f54c082a8d21e59dd008ec02086d63ff9546072ce40efe174f061952",
        "path": "audio/reserve-v10-hi-journey-build-remain.mp3",
        "duration": 19.224,
        "decodedDuration": 19.224,
        "reservePurposeAfterWithdrawals": false,
        "cues": [
          {
            "key": "remain",
            "start": 0,
            "duration": 4.771083333333333,
            "speechDuration": 4.421083333333334
          },
          {
            "key": "lifetime",
            "start": 4.771083333333333,
            "duration": 14.452916666666667,
            "speechDuration": 13.793375
          }
        ]
      },
      "remain": {
        "filename": "reserve-v10-hi-journey-remain.mp3",
        "bytes": 385484,
        "sha256": "1d5c4841f54c082a8d21e59dd008ec02086d63ff9546072ce40efe174f061952",
        "path": "audio/reserve-v10-hi-journey-remain.mp3",
        "duration": 19.224,
        "decodedDuration": 19.224,
        "reservePurposeAfterWithdrawals": false,
        "cues": [
          {
            "key": "remain",
            "start": 0,
            "duration": 4.771083333333333,
            "speechDuration": 4.421083333333334
          },
          {
            "key": "lifetime",
            "start": 4.771083333333333,
            "duration": 14.452916666666667,
            "speechDuration": 13.793375
          }
        ]
      }
    }
  },
  "gu": {
    "clips": {
      "build": {
        "language": "gu",
        "key": "summary-build",
        "filename": "direct-v7-gu-summary-build.mp3",
        "jobId": "vo_482520b54cc16937f2ac24a9ce2fbf4237a7a2bef263c4ec176753e732150175",
        "sha256": "9dc18ca1e70b8b63d87ec21bbcf8fe8d8ad13deccfc0bb1385cffce705240fbe",
        "bytes": 138284,
        "durationSeconds": 6.824291666666666,
        "decodedSamples": 327566,
        "decodedDuration": 6.824291666666666
      },
      "take": {
        "language": "gu",
        "key": "take",
        "filename": "lifetime-v8-gu-take.mp3",
        "jobId": "vo_95d1ab619b41ff955376fb7a26719c7c60b89effbf20d42187d7bd6cda445048",
        "mimeType": "audio/mpeg",
        "durationSeconds": 4.606333333333334,
        "finalSpeed": 1.2,
        "speedApplied": true,
        "playbackRate": 1,
        "sha256": "01a01e0c2bd13adde4120e5ef1b79525cceb3470a0c3af7d685f74f49d7d0843",
        "bytes": 93644,
        "decodedSamples": 221104,
        "decodedDuration": 4.606333333333334,
        "path": "audio/lifetime-v8-gu-take.mp3"
      },
      "remain": {
        "language": "gu",
        "key": "purpose",
        "filename": "reserve-v10-gu-purpose.mp3",
        "jobId": "vo_2730822c4a643b9778b3d3e0c6ac6f7a7f93d49ac317b557a0be60eef1a34071",
        "mimeType": "audio/mpeg",
        "durationSeconds": 8.818541666666667,
        "finalSpeed": 1.2,
        "speedApplied": true,
        "playbackRate": 1,
        "sha256": "d89a1ba9947088dd4688a29418441d5b8e92529e608a1baa25dcc3caad789a5a",
        "bytes": 178124
      },
      "lifetime": {
        "language": "gu",
        "key": "lifetime",
        "filename": "lifetime-v8-gu-lifetime.mp3",
        "jobId": "vo_3ee8ea349170758a738eafe50dc469b83343e39ca59cb19a80dd4421b6dd71a3",
        "mimeType": "audio/mpeg",
        "durationSeconds": 14.55975,
        "finalSpeed": 1.2,
        "speedApplied": true,
        "playbackRate": 1,
        "sha256": "134ba7da5da2f6fadaa9756ae12146e658acba0a13450792161acfff84f8c979",
        "bytes": 292844,
        "decodedSamples": 698868,
        "decodedDuration": 14.55975,
        "path": "audio/lifetime-v8-gu-lifetime.mp3"
      }
    },
    "variants": {
      "build-take-remain": {
        "filename": "reserve-v10-gu-journey-build-take-remain.mp3",
        "bytes": 597164,
        "sha256": "3532b9459146791aca8c4ba117c6b5992c28f4f6d4de91eb5932063826489626",
        "path": "audio/reserve-v10-gu-journey-build-take-remain.mp3",
        "duration": 29.808,
        "decodedDuration": 29.808,
        "reservePurposeAfterWithdrawals": true,
        "cues": [
          {
            "key": "take",
            "start": 0,
            "duration": 5.406333333333333,
            "speechDuration": 4.606333333333334
          },
          {
            "key": "remain",
            "start": 5.406333333333333,
            "duration": 9.168541666666666,
            "speechDuration": 8.818541666666667
          },
          {
            "key": "lifetime",
            "start": 14.574874999999999,
            "duration": 15.233125,
            "speechDuration": 14.55975
          }
        ]
      },
      "take-remain": {
        "filename": "reserve-v10-gu-journey-take-remain.mp3",
        "bytes": 597164,
        "sha256": "3532b9459146791aca8c4ba117c6b5992c28f4f6d4de91eb5932063826489626",
        "path": "audio/reserve-v10-gu-journey-take-remain.mp3",
        "duration": 29.808,
        "decodedDuration": 29.808,
        "reservePurposeAfterWithdrawals": true,
        "cues": [
          {
            "key": "take",
            "start": 0,
            "duration": 5.406333333333333,
            "speechDuration": 4.606333333333334
          },
          {
            "key": "remain",
            "start": 5.406333333333333,
            "duration": 9.168541666666666,
            "speechDuration": 8.818541666666667
          },
          {
            "key": "lifetime",
            "start": 14.574874999999999,
            "duration": 15.233125,
            "speechDuration": 14.55975
          }
        ]
      },
      "build-remain": {
        "filename": "reserve-v10-gu-journey-build-remain.mp3",
        "bytes": 399884,
        "sha256": "956676c776b7dd0d34b2b170b0ffc7152b9698797df55abe480ed68bb0d8c5e0",
        "path": "audio/reserve-v10-gu-journey-build-remain.mp3",
        "duration": 19.944,
        "decodedDuration": 19.944,
        "reservePurposeAfterWithdrawals": false,
        "cues": [
          {
            "key": "remain",
            "start": 0,
            "duration": 4.7283333333333335,
            "speechDuration": 4.378333333333333
          },
          {
            "key": "lifetime",
            "start": 4.7283333333333335,
            "duration": 15.215666666666666,
            "speechDuration": 14.55975
          }
        ]
      },
      "remain": {
        "filename": "reserve-v10-gu-journey-remain.mp3",
        "bytes": 399884,
        "sha256": "956676c776b7dd0d34b2b170b0ffc7152b9698797df55abe480ed68bb0d8c5e0",
        "path": "audio/reserve-v10-gu-journey-remain.mp3",
        "duration": 19.944,
        "decodedDuration": 19.944,
        "reservePurposeAfterWithdrawals": false,
        "cues": [
          {
            "key": "remain",
            "start": 0,
            "duration": 4.7283333333333335,
            "speechDuration": 4.378333333333333
          },
          {
            "key": "lifetime",
            "start": 4.7283333333333335,
            "duration": 15.215666666666666,
            "speechDuration": 14.55975
          }
        ]
      }
    }
  }
};
